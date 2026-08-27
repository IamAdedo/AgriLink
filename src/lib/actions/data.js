"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Fetch all available products with merchant info (for customer-facing pages).
 */
export async function getProducts() {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      title,
      description,
      price,
      unit,
      stock_quantity,
      category,
      image_url,
      is_available,
      is_seasonal,
      merchant_id,
      merchants ( id, name, address )
    `)
    .eq("is_available", true)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []).map((p) => ({
    ...p,
    vendorName: p.merchants?.name || "Unknown Farm",
    vendorId: p.merchant_id,
  }));
}

/**
 * Fetch a single product by ID.
 */
export async function getProductById(id) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      merchants ( id, name, address, owner_user_id )
    `)
    .eq("id", id)
    .single();

  if (error) return null;
  return {
    ...data,
    vendorName: data.merchants?.name || "Unknown Farm",
  };
}

/**
 * Fetch orders for the current user.
 */
export async function getUserOrders() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        *,
        products ( id, title, image_url, unit )
      ),
      merchants ( id, name )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

/**
 * Fetch orders + products for a merchant (farmer dashboard).
 */
export async function getMerchantData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { merchant: null, orders: [], products: [] };

  // Find the merchant owned by this user
  const { data: merchant } = await supabase
    .from("merchants")
    .select("*")
    .eq("owner_user_id", user.id)
    .single();

  if (!merchant) return { merchant: null, orders: [], products: [] };

  const [ordersResult, productsResult] = await Promise.all([
    supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          products ( id, title, image_url, unit )
        )
      `)
      .eq("merchant_id", merchant.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("*")
      .eq("merchant_id", merchant.id)
      .order("created_at", { ascending: false }),
  ]);

  return {
    merchant,
    orders: ordersResult.data || [],
    products: productsResult.data || [],
  };
}

/**
 * Fetch delivery pool for driver (orders with status READY or IN_TRANSIT).
 */
export async function getDeliveryPool() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        *,
        products ( id, title, image_url )
      ),
      merchants ( id, name, address )
    `)
    .in("status", ["READY", "IN_TRANSIT", "DELIVERED"])
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}

/**
 * Update order status (farmer: accept/prepare, driver: deliver).
 */
export async function updateOrderStatus(orderId, status) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  return { error: error?.message || null };
}

/**
 * Update product stock.
 */
export async function updateProductStock(productId, newStock) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ stock_quantity: newStock })
    .eq("id", productId);

  return { error: error?.message || null };
}

/**
 * Create a new product (farmer inventory).
 */
export async function createProduct({
  merchant_id,
  title,
  description,
  price,
  unit,
  stock_quantity,
  category,
  image_url,
  is_seasonal,
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      merchant_id,
      title,
      description,
      price,
      unit,
      stock_quantity,
      category,
      image_url,
      is_seasonal,
      is_available: true,
    })
    .select()
    .single();

  return { data, error: error?.message || null };
}
