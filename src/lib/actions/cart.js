"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Server-validated cart: accepts raw cart items from the client,
 * fetches live prices from the DB, calculates fees & discounts,
 * and returns the verified total. Never trust client-sent prices.
 */
export async function validateCart(items, promoCode, deliveryAddress) {
  // items: Array<{ product_id: string, quantity: number }>

  if (!items || items.length === 0) {
    return { error: "Cart is empty" };
  }

  const supabase = await createClient();

  // --- 1. Fetch live prices from DB ---
  const productIds = items.map((i) => i.product_id);
  const { data: products, error: prodError } = await supabase
    .from("products")
    .select("id, title, price, unit, stock_quantity, is_available, merchant_id, merchants!inner(id, name, commission_rate)")
    .in("id", productIds);

  if (prodError || !products) {
    return { error: "Failed to fetch products" };
  }

  // Build lookup map
  const productMap = new Map(products.map((p) => [p.id, p]));

  // --- 2. Validate & calculate line totals ---
  const validatedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.product_id);

    if (!product) {
      return { error: `Product ${item.product_id} not found` };
    }
    if (!product.is_available) {
      return { error: `"${product.title}" is no longer available` };
    }
    if (item.quantity > product.stock_quantity) {
      return { error: `Only ${product.stock_quantity} of "${product.title}" in stock` };
    }

    const lineTotal = Number(product.price) * item.quantity;
    subtotal += lineTotal;

    validatedItems.push({
      product_id: product.id,
      title: product.title,
      quantity: item.quantity,
      unit_price: Number(product.price),
      line_total: lineTotal,
    });
  }

  // --- 3. Fetch platform settings ---
  const { data: settings } = await supabase
    .from("platform_settings")
    .select("key, value");

  const settingsMap = {};
  if (settings) {
    for (const s of settings) settingsMap[s.key] = s.value;
  }

  const deliveryFeeConfig = settingsMap.delivery_fees || { base: 500, per_km: 50, free_threshold: null };
  const platformFeeConfig = settingsMap.platform_fees || { percentage: 5 };

  // Delivery fee: base rate (dynamic threshold from DB, not hardcoded)
  let deliveryFee = deliveryFeeConfig.base ?? 500;
  if (
    deliveryFeeConfig.free_threshold &&
    subtotal >= deliveryFeeConfig.free_threshold
  ) {
    deliveryFee = 0;
  }

  // Platform fee: percentage of subtotal
  const platformFee = Math.round(subtotal * ((platformFeeConfig.percentage ?? 5) / 100));

  // --- 4. Apply promotion if code provided ---
  let promotionDiscount = 0;
  let promotionApplied = null;

  if (promoCode) {
    const { data: promo } = await supabase
      .from("promotions")
      .select("*")
      .eq("code", promoCode.toUpperCase())
      .eq("is_active", true)
      .or("expires_at.is.null,expires_at.gt.now()")
      .single();

    if (promo) {
      if (subtotal >= promo.min_basket_value) {
        switch (promo.discount_type) {
          case "percentage":
            promotionDiscount = Math.round(subtotal * (promo.discount_value / 100));
            break;
          case "fixed":
            promotionDiscount = promo.discount_value;
            break;
          case "free_delivery":
            promotionDiscount = deliveryFee;
            deliveryFee = 0;
            break;
        }
        promotionApplied = {
          code: promo.code,
          discount_type: promo.discount_type,
          discount_value: promo.discount_value,
        };
      }
    }
  }

  // --- 5. Final total ---
  const total = subtotal + deliveryFee + platformFee - promotionDiscount;

  return {
    items: validatedItems,
    subtotal,
    delivery_fee: deliveryFee,
    platform_fee: platformFee,
    promotion_discount: promotionDiscount,
    total: Math.max(total, 0),
    promotion_applied: promotionApplied,
  };
}
