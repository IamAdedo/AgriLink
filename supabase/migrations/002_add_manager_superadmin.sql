-- ============================================================
-- AgriLink — Add Manager & Superadmin Roles
-- ============================================================

-- 1. Update role check constraint on profiles
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('customer','farmer','driver','manager','superadmin'));

-- 2. Platform-wide RLS policies for superadmin
-- Superadmins can read/update everything
CREATE POLICY "Superadmins can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can update all profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage all merchants"
  ON merchants FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage all products"
  ON products FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage all orders"
  ON orders FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage all order items"
  ON order_items FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage all promotions"
  ON promotions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

CREATE POLICY "Superadmins can manage platform settings"
  ON platform_settings FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'superadmin')
  );

-- 3. Manager RLS — managers can read all data but limited write
CREATE POLICY "Managers can read all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can read all merchants"
  ON merchants FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can update merchants"
  ON merchants FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can read all products"
  ON products FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can update products"
  ON products FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can read all orders"
  ON orders FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can read all order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can manage promotions"
  ON promotions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );

CREATE POLICY "Managers can read platform settings"
  ON platform_settings FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'manager')
  );
