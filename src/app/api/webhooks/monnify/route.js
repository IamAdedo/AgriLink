import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const MONNIFY_SECRET_KEY = process.env.MONNIFY_SECRET_KEY;
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function verifySignature(payload, signatureHeader) {
  if (!signatureHeader || !MONNIFY_SECRET_KEY) return false;

  const computed = crypto
    .createHash("sha512")
    .update(MONNIFY_SECRET_KEY + "|" + JSON.stringify(payload))
    .digest("hex");

  return computed === signatureHeader;
}

export async function POST(request) {
  try {
    const body = await request.json();

    // Verify SHA-512 signature
    const signature = request.headers.get("monnify-signature");
    if (!verifySignature(body, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const { paymentReference, amountPaid, transactionStatus } = body;

    if (!paymentReference) {
      return NextResponse.json({ error: "Missing payment reference" }, { status: 400 });
    }

    // Use service-role client to bypass RLS for webhook processing
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    // --- Idempotency check: find existing order ---
    const { data: existingOrder } = await supabase
      .from("orders")
      .select("id, status, total_amount")
      .eq("monnify_reference", paymentReference)
      .single();

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Already processed — skip
    if (existingOrder.status !== "PENDING") {
      return NextResponse.json({ status: "already_processed" }, { status: 200 });
    }

    // --- Verify amount matches ---
    if (Number(amountPaid) !== Number(existingOrder.total_amount)) {
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    }

    // --- Update order status ---
    if (transactionStatus === "SUCCESS") {
      const { error } = await supabase
        .from("orders")
        .update({ status: "PAID" })
        .eq("id", existingOrder.id);

      if (error) {
        return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
      }

      // Reduce stock
      const { data: orderItems } = await supabase
        .from("order_items")
        .select("product_id, quantity")
        .eq("order_id", existingOrder.id);

      if (orderItems) {
        for (const item of orderItems) {
          await supabase.rpc("decrement_stock", {
            pid: item.product_id,
            qty: item.quantity,
          }).then(() => {}).catch(() => {
            // Fallback: direct update if RPC not created
            supabase
              .from("products")
              .select("stock_quantity")
              .eq("id", item.product_id)
              .single()
              .then(({ data }) => {
                if (data) {
                  supabase
                    .from("products")
                    .update({ stock_quantity: Math.max(0, data.stock_quantity - item.quantity) })
                    .eq("id", item.product_id);
                }
              });
          });
        }
      }
    } else {
      // Payment failed — cancel order
      await supabase
        .from("orders")
        .update({ status: "CANCELLED" })
        .eq("id", existingOrder.id);
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
