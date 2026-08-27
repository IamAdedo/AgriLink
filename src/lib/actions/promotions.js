"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Fetch active promotions for display in the UI.
 */
export async function getActivePromotions() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .select("id, code, discount_type, discount_value, min_basket_value, expires_at")
    .eq("is_active", true)
    .or("expires_at.is.null,expires_at.gt.now()")
    .order("min_basket_value", { ascending: true });

  if (error) return [];
  return data || [];
}

/**
 * Fetch platform delivery fee settings.
 */
export async function getDeliverySettings() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "delivery_fees")
    .single();

  return data?.value || { base: 500, per_km: 50, free_threshold: null };
}
