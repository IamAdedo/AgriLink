export type UserRole = "customer" | "farmer" | "driver";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PREPARING"
  | "READY"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

export type DiscountType = "percentage" | "fixed" | "free_delivery";

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  address: string | null;
  created_at: string;
}

export interface Merchant {
  id: string;
  name: string;
  address: string | null;
  commission_rate: number;
  is_active: boolean;
  owner_user_id: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  merchant_id: string;
  title: string;
  description: string | null;
  price: number;
  unit: string;
  stock_quantity: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
  is_seasonal: boolean;
  created_at: string;
  // Joined
  merchant?: Merchant;
}

export interface Order {
  id: string;
  user_id: string;
  merchant_id: string;
  total_amount: number;
  delivery_fee: number;
  platform_fee: number;
  status: OrderStatus;
  monnify_reference: string | null;
  delivery_address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Joined
  items?: OrderItem[];
  merchant?: Merchant;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  // Joined
  product?: Product;
}

export interface Promotion {
  id: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  min_basket_value: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface PlatformSetting {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

// Cart item (client-side only)
export interface CartItem {
  product: Product;
  quantity: number;
}

// Price validation response
export interface ValidatedCart {
  items: Array<{
    product_id: string;
    title: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
  subtotal: number;
  delivery_fee: number;
  platform_fee: number;
  promotion_discount: number;
  total: number;
  promotion_applied: Promotion | null;
}
