-- ============================================================
-- AgriLink — Initial Schema, RLS, Triggers & Seed Data
-- ============================================================

-- 1. PROFILES -------------------------------------------------
create table profiles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references auth.users(id) on delete cascade not null unique,
  full_name  text not null,
  phone      text,
  role       text not null default 'customer' check (role in ('customer','farmer','driver')),
  address    text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = user_id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = user_id);

-- 2. MERCHANTS ------------------------------------------------
create table merchants (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  address         text,
  commission_rate numeric(5,2) default 5.00,
  is_active       boolean default true,
  owner_user_id   uuid references auth.users(id) on delete set null,
  created_at      timestamptz default now()
);

alter table merchants enable row level security;

create policy "Public can read active merchants"
  on merchants for select
  using (is_active = true);

create policy "Merchants can update own record"
  on merchants for update
  using (auth.uid() = owner_user_id);

-- 3. PRODUCTS -------------------------------------------------
create table products (
  id             uuid primary key default gen_random_uuid(),
  merchant_id    uuid references merchants(id) on delete cascade not null,
  title          text not null,
  description    text,
  price          numeric(12,2) not null,
  unit           text default 'kg',
  stock_quantity integer default 0,
  category       text default 'General',
  image_url      text,
  is_available   boolean default true,
  is_seasonal    boolean default false,
  created_at     timestamptz default now()
);

alter table products enable row level security;

create policy "Public can read available products"
  on products for select
  using (is_available = true);

create policy "Merchants can manage own products"
  on products for all
  using (
    merchant_id in (
      select id from merchants where owner_user_id = auth.uid()
    )
  );

-- 4. ORDERS ---------------------------------------------------
create table orders (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references auth.users(id) on delete cascade not null,
  merchant_id       uuid references merchants(id) on delete cascade not null,
  total_amount      numeric(12,2) not null,
  delivery_fee      numeric(12,2) default 0,
  platform_fee      numeric(12,2) default 0,
  status            text default 'PENDING'
                    check (status in ('PENDING','PAID','PREPARING','READY','IN_TRANSIT','DELIVERED','CANCELLED')),
  monnify_reference text,
  delivery_address  text,
  notes             text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

alter table orders enable row level security;

create policy "Users can read own orders"
  on orders for select
  using (auth.uid() = user_id);

create policy "Users can insert own orders"
  on orders for insert
  with check (auth.uid() = user_id);

create policy "Users can update own orders"
  on orders for update
  using (auth.uid() = user_id);

create policy "Merchants can read orders for their products"
  on orders for select
  using (
    merchant_id in (
      select id from merchants where owner_user_id = auth.uid()
    )
  );

create policy "Merchants can update orders for their products"
  on orders for update
  using (
    merchant_id in (
      select id from merchants where owner_user_id = auth.uid()
    )
  );

-- 5. ORDER ITEMS ----------------------------------------------
create table order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid references orders(id) on delete cascade not null,
  product_id  uuid references products(id) on delete cascade not null,
  quantity    integer not null check (quantity > 0),
  unit_price  numeric(12,2) not null
);

alter table order_items enable row level security;

create policy "Users can read own order items"
  on order_items for select
  using (
    order_id in (
      select id from orders where user_id = auth.uid()
    )
  );

create policy "Users can insert own order items"
  on order_items for insert
  with check (
    order_id in (
      select id from orders where user_id = auth.uid()
    )
  );

create policy "Merchants can read order items for their products"
  on order_items for select
  using (
    order_id in (
      select o.id from orders o
      join merchants m on o.merchant_id = m.id
      where m.owner_user_id = auth.uid()
    )
  );

-- 6. PROMOTIONS -----------------------------------------------
create table promotions (
  id               uuid primary key default gen_random_uuid(),
  code             text not null unique,
  discount_type    text not null check (discount_type in ('percentage','fixed','free_delivery')),
  discount_value   numeric(12,2) default 0,
  min_basket_value numeric(12,2) default 0,
  is_active        boolean default true,
  expires_at       timestamptz,
  created_at       timestamptz default now()
);

alter table promotions enable row level security;

create policy "Public can read active promotions"
  on promotions for select
  using (is_active = true and (expires_at is null or expires_at > now()));

-- 7. PLATFORM SETTINGS ----------------------------------------
create table platform_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz default now()
);

alter table platform_settings enable row level security;

create policy "Public can read platform settings"
  on platform_settings for select
  using (true);

-- Seed default settings
insert into platform_settings (key, value) values
  ('delivery_fees', '{"base": 500, "per_km": 50, "free_threshold": null}'::jsonb),
  ('platform_fees', '{"percentage": 5}'::jsonb);

-- 8. UPDATED_AT TRIGGER ---------------------------------------
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on orders
  for each row
  execute function update_updated_at();

-- 9. PROFILE CREATION TRIGGER ---------------------------------
-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, full_name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'role', 'customer')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function handle_new_user();

-- 10. SEED DATA -----------------------------------------------
-- Merchants
insert into merchants (id, name, address, commission_rate, is_active, owner_user_id) values
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Abdullahi Farms', 'Kuje Road, Abuja', 5.00, true, null),
  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Mama Sheila Poultry', 'Garki Market, Abuja', 7.50, true, null),
  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'Green Valley Dairy', 'Nyanya, Abuja', 6.00, true, null),
  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'Sunrise Grains Co-op', 'Kubwa, Abuja', 4.50, true, null),
  ('e5f6a7b8-c9d0-1234-efab-345678901234', 'Jos Highland Ranch', 'Vom, Plateau', 8.00, true, null);

-- Products
insert into products (id, merchant_id, title, description, price, unit, stock_quantity, category, image_url, is_available, is_seasonal) values
  ('p001', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Fresh Tomatoes', 'Farm-picked ripe tomatoes', 1200.00, 'kg', 150, 'Vegetables', 'https://images.unsplash.com/photo-1546470427-0d4db154ceb8?w=400', true, true),
  ('p002', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Sweet Potatoes', 'Organic orange-flesh sweet potatoes', 900.00, 'kg', 200, 'Vegetables', 'https://images.unsplash.com/photo-1596097635121-14b63a7e0d75?w=400', true, false),
  ('p003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Cassava Tubers', 'Freshly harvested cassava', 600.00, 'kg', 300, 'Grains', 'https://images.unsplash.com/photo-1518977676601-b53f82ber40?w=400', true, false),
  ('p004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Habanero Pepper', 'Fiery red habanero peppers', 1500.00, 'kg', 80, 'Vegetables', 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400', true, true),
  ('p005', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Watermelon', 'Sweet seedless watermelon', 800.00, 'piece', 60, 'Fruits', 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400', true, true),

  ('p006', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Whole Chicken', 'Free-range broiler chicken', 4500.00, 'piece', 40, 'Dairy', 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=400', true, false),
  ('p007', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Fresh Eggs', 'Farm-fresh crate of eggs', 2800.00, 'crate', 100, 'Dairy', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400', true, false),
  ('p008', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Turkey', 'Fully grown turkey', 15000.00, 'piece', 15, 'Dairy', 'https://images.unsplash.com/photo-1574570647410-4b9d8e2d9b86?w=400', true, true),

  ('p009', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'Fresh Milk', 'Pasteurized whole milk', 1800.00, 'litre', 120, 'Dairy', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400', true, false),
  ('p010', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'Yogurt', 'Natural plain yogurt', 1200.00, 'cup', 80, 'Dairy', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', true, false),
  ('p011', 'c3d4e5f6-a7b8-9012-cdef-123456789012', 'Cheese Wedge', 'Aged cheddar cheese', 3500.00, 'piece', 30, 'Dairy', 'https://images.unsplash.com/photo-1486297678162-eb2c1ad58562?w=400', true, false),

  ('p012', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'White Rice', 'Premium long-grain rice', 1100.00, 'kg', 500, 'Grains', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', true, false),
  ('p013', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'Maize Flour', 'Stone-ground maize flour', 750.00, 'kg', 400, 'Grains', 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400', true, false),
  ('p014', 'd4e5f6a7-b8c9-0123-defa-234567890123', 'Millet', 'Whole grain millet', 650.00, 'kg', 350, 'Grains', 'https://images.unsplash.com/photo-1534483509719-801fb2922269?w=400', true, false),

  ('p015', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'Grass-fed Beef', 'Premium grass-fed beef cuts', 7500.00, 'kg', 50, 'Dairy', 'https://images.unsplash.com/photo-1603048297172-c92544798d5a?w=400', true, false),
  ('p016', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'Goat Meat', 'Fresh goat meat', 6000.00, 'kg', 35, 'Dairy', 'https://images.unsplash.com/photo-1607167988840-1320ae3e4ec0?w=400', true, true),
  ('p017', 'e5f6a7b8-c9d0-1234-efab-345678901234', 'Fresh Goat Milk', 'Raw nutrient-rich goat milk', 2200.00, 'litre', 40, 'Dairy', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400', true, false);

-- Promotions
insert into promotions (code, discount_type, discount_value, min_basket_value, is_active) values
  ('WELCOME10', 'percentage', 10.00, 5000.00, true),
  ('FARMFRESH', 'fixed', 500.00, 3000.00, true),
  ('FREESHIP', 'free_delivery', 0.00, 10000.00, true);
