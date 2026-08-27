"use server";

import { createClient } from "@/lib/supabase/server";

const MONNIFY_BASE_URL = process.env.MONNIFY_BASE_URL || "https://sandbox.monnify.com";
const MONNIFY_API_KEY = process.env.MONNIFY_API_KEY;
const MONNIFY_SECRET_KEY = process.env.MONNIFY_SECRET_KEY;
const MONNIFY_CONTRACT_CODE = process.env.MONNIFY_CONTRACT_CODE;

async function getMonnifyToken() {
  const credentials = Buffer.from(`${MONNIFY_API_KEY}:${MONNIFY_SECRET_KEY}`).toString("base64");

  const res = await fetch(`${MONNIFY_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error("Failed to authenticate with Monnify");
  }

  const data = await res.json();
  return data.responseBody.accessToken;
}

/**
 * Initiates a Monnify inline payment.
 * Validates the cart server-side first, creates the order in DB,
 * then requests a payment reference from Monnify.
 */
export async function initiatePayment({ cartItems, promoCode, deliveryAddress, customerEmail, customerName, customerPhone }) {
  const supabase = await createClient();

  // --- 1. Auth check ---
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "You must be logged in to pay" };
  }

  // --- 2. Validate cart server-side ---
  const { validateCart } = await import("./cart");
  const validated = await validateCart(cartItems, promoCode, deliveryAddress);
  if (validated.error) {
    return { error: validated.error };
  }

  // --- 3. Get the merchant from the first product ---
  const firstProduct = cartItems[0]?.product_id;
  const { data: product } = await supabase
    .from("products")
    .select("merchant_id")
    .eq("id", firstProduct)
    .single();

  if (!product) {
    return { error: "Invalid product" };
  }

  // --- 4. Create order in DB (status: PENDING) ---
  const paymentRef = `AL-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      merchant_id: product.merchant_id,
      total_amount: validated.total,
      delivery_fee: validated.delivery_fee,
      platform_fee: validated.platform_fee,
      status: "PENDING",
      monnify_reference: paymentRef,
      delivery_address: deliveryAddress,
    })
    .select()
    .single();

  if (orderError) {
    return { error: "Failed to create order" };
  }

  // --- 5. Insert order items ---
  const orderItems = validated.items.map((item) => ({
    order_id: order.id,
    product_id: item.product_id,
    quantity: item.quantity,
    unit_price: item.unit_price,
  }));

  const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
  if (itemsError) {
    return { error: "Failed to save order items" };
  }

  // --- 6. Initiate Monnify payment ---
  try {
    const token = await getMonnifyToken();

    const monnifyPayload = {
      amount: validated.total,
      customerName: customerName || user.email,
      customerEmail: customerEmail || user.email,
      paymentReference: paymentRef,
      contractCode: MONNIFY_CONTRACT_CODE,
      paymentDescription: `AgriLink Order #${order.id.slice(0, 8)}`,
      redirectUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/orders?payment=success`,
      currency: "NGN",
    };

    const res = await fetch(`${MONNIFY_BASE_URL}/api/v1/merchant/transactions/init-transaction`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(monnifyPayload),
    });

    const monnifyData = await res.json();

    if (!res.ok || !monnifyData.responseBody?.checkoutUrl) {
      return { error: "Failed to initialize payment" };
    }

    return {
      checkoutUrl: monnifyData.responseBody.checkoutUrl,
      paymentReference: paymentRef,
      orderId: order.id,
    };
  } catch (err) {
    return { error: "Payment gateway error. Please try again." };
  }
}
