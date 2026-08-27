"use server";

import { createClient } from "@/lib/supabase/server";

// ─── MANAGER ACTIONS ────────────────────────────────────────

/**
 * Manager: overview stats — total merchants, products, orders, revenue.
 */
export async function getManagerOverview() {
  const supabase = await createClient();

  const [merchants, products, orders] = await Promise.all([
    supabase.from("merchants").select("id, is_active"),
    supabase.from("products").select("id, is_available"),
    supabase.from("orders").select("id, total_amount, status, created_at"),
  ]);

  const totalMerchants = merchants.data?.length || 0;
  const activeMerchants = merchants.data?.filter((m) => m.is_active).length || 0;
  const totalProducts = products.data?.length || 0;
  const activeProducts = products.data?.filter((p) => p.is_available).length || 0;
  const totalOrders = orders.data?.length || 0;
  const totalRevenue = orders.data?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;

  return {
    totalMerchants,
    activeMerchants,
    totalProducts,
    activeProducts,
    totalOrders,
    totalRevenue,
  };
}

/**
 * Manager: all merchants with owner info.
 */
export async function getManagerMerchants() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("merchants")
    .select(`
      *,
      profiles!merchants_owner_user_id_fkey ( full_name, email )
    `)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

/**
 * Manager: all products across all merchants.
 */
export async function getManagerProducts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      merchants ( id, name )
    `)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []).map((p) => ({
    ...p,
    merchantName: p.merchants?.name || "Unknown",
  }));
}

/**
 * Manager: all orders with items.
 */
export async function getManagerOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items ( *, products ( id, title ) ),
      merchants ( id, name ),
      profiles!orders_user_id_fkey ( full_name, email )
    `)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

/**
 * Manager: toggle merchant active status.
 */
export async function toggleMerchantActive(merchantId, isActive) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("merchants")
    .update({ is_active: isActive })
    .eq("id", merchantId);
  return { error: error?.message || null };
}

// ─── SUPERADMIN ACTIONS ─────────────────────────────────────

/**
 * Superadmin: system-wide stats.
 */
export async function getAdminOverview() {
  const supabase = await createClient();

  const [users, merchants, products, orders, promotions, settings] = await Promise.all([
    supabase.from("profiles").select("id, role"),
    supabase.from("merchants").select("id, is_active"),
    supabase.from("products").select("id, is_available"),
    supabase.from("orders").select("id, total_amount, status, created_at"),
    supabase.from("promotions").select("id, is_active"),
    supabase.from("platform_settings").select("key, value"),
  ]);

  const roleCounts = {};
  (users.data || []).forEach((u) => {
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
  });

  const totalOrders = orders.data?.length || 0;
  const totalRevenue = orders.data?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0;
  const deliveredOrders = orders.data?.filter((o) => o.status === "DELIVERED").length || 0;
  const pendingOrders = orders.data?.filter((o) => o.status === "PENDING" || o.status === "PAID").length || 0;

  return {
    totalUsers: users.data?.length || 0,
    roleCounts,
    totalMerchants: merchants.data?.length || 0,
    activeMerchants: merchants.data?.filter((m) => m.is_active).length || 0,
    totalProducts: products.data?.length || 0,
    totalOrders,
    deliveredOrders,
    pendingOrders,
    totalRevenue,
    activePromotions: promotions.data?.filter((p) => p.is_active).length || 0,
    settings: settings.data || [],
  };
}

/**
 * Superadmin: all users with profiles.
 */
export async function getAdminUsers() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

/**
 * Superadmin: update a user's role.
 */
export async function updateUserRole(userId, newRole) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role: newRole })
    .eq("id", userId);
  return { error: error?.message || null };
}

/**
 * Superadmin: toggle merchant active/inactive.
 */
export async function adminToggleMerchant(merchantId, isActive) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("merchants")
    .update({ is_active: isActive })
    .eq("id", merchantId);
  return { error: error?.message || null };
}

/**
 * Superadmin: update platform settings.
 */
export async function updatePlatformSetting(key, value) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("platform_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() });
  return { error: error?.message || null };
}

/**
 * Superadmin: create a promotion.
 */
export async function createPromotion({ code, discount_type, discount_value, min_basket_value, expires_at }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("promotions")
    .insert({
      code: code.toUpperCase(),
      discount_type,
      discount_value,
      min_basket_value: min_basket_value || 0,
      expires_at: expires_at || null,
      is_active: true,
    })
    .select()
    .single();
  return { data, error: error?.message || null };
}

/**
 * Superadmin: toggle promotion active/inactive.
 */
export async function togglePromotionActive(promoId, isActive) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("promotions")
    .update({ is_active: isActive })
    .eq("id", promoId);
  return { error: error?.message || null };
}

/**
 * Superadmin: all merchants (for management).
 */
export async function getAdminMerchants() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("merchants")
    .select(`
      *,
      profiles!merchants_owner_user_id_fkey ( full_name, email )
    `)
    .order("created_at", { ascending: false });
  if (error) return [];
  return data || [];
}
