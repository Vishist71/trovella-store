import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

interface QuoteItemInput {
  id: number | string;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const items: QuoteItemInput[] = Array.isArray(body?.items) ? body.items : [];
    const couponCodeRaw: string | null =
      typeof body?.couponCode === "string" && body.couponCode.trim()
        ? body.couponCode.trim().toUpperCase()
        : null;

    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const normalizedQuantities = new Map<string, number>();
    for (const item of items) {
      const idKey = String(item?.id ?? "").trim();
      const qty = Math.floor(Number(item?.quantity) || 0);
      if (!idKey || qty <= 0) {
        return NextResponse.json(
          { error: "Invalid cart item quantity." },
          { status: 400 }
        );
      }
      normalizedQuantities.set(
        idKey,
        (normalizedQuantities.get(idKey) || 0) + qty
      );
    }

    const { data: dbProducts, error: prodError } = await supabase
      .from("products")
      .select("*");

    if (prodError || !dbProducts) {
      return NextResponse.json(
        { error: "Unable to verify product prices from database." },
        { status: 500 }
      );
    }

    const productMap = new Map<string, any>();
    for (const p of dbProducts) {
      productMap.set(String(p.id), p);
    }

    let serverSubtotal = 0;
    const verifiedItems: {
      id: any;
      title: string;
      price: number;
      quantity: number;
      image_url: string;
    }[] = [];

    for (const [idKey, qty] of normalizedQuantities.entries()) {
      const prod = productMap.get(idKey);
      if (!prod) {
        return NextResponse.json(
          { error: `Product not found in catalog (ID: ${idKey}).` },
          { status: 400 }
        );
      }

      const stock = Number(prod.stock ?? (prod.is_in_stock !== false ? 10 : 0));
      const inStock = prod.is_in_stock !== false && stock > 0;

      if (!inStock || qty > stock) {
        return NextResponse.json(
          {
            error: `"${prod.title || prod.name || "Item"}" has only ${
              inStock ? stock : 0
            } left in stock.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(prod.price) || 0;
      serverSubtotal += unitPrice * qty;

      const imgUrl = prod.image_url || prod.image || "";
      verifiedItems.push({
        id: prod.id,
        title: prod.title || prod.name || "Jewellery Item",
        price: unitPrice,
        quantity: qty,
        image_url: String(imgUrl).startsWith("data:") ? "" : String(imgUrl),
      });
    }

    let discountAmount = 0;
    let appliedCouponCode: string | null = null;

    if (couponCodeRaw) {
      const { data: coupon } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", couponCodeRaw)
        .eq("is_active", true)
        .maybeSingle();

      if (!coupon) {
        return NextResponse.json(
          { error: "Coupon is invalid or no longer active." },
          { status: 400 }
        );
      }

      const minOrder = Number(
        coupon.min_order_amount ??
          coupon.min_order_value ??
          coupon.min_order ??
          coupon.min_value ??
          0
      );

      if (serverSubtotal < minOrder) {
        return NextResponse.json(
          {
            error: `Coupon ${coupon.code} requires a minimum order of ₹${minOrder}.`,
          },
          { status: 400 }
        );
      }

      const isPercent =
        coupon.discount_type === "percentage" ||
        coupon.discount_type === "percent" ||
        Boolean(coupon.discount_percent);

      const discVal = Number(
        coupon.discount_value ??
          coupon.discount_percent ??
          coupon.discount_amount ??
          coupon.discount ??
          0
      );

      if (isPercent) {
        discountAmount = Math.round((serverSubtotal * discVal) / 100);
      } else {
        discountAmount = Math.min(Math.max(0, discVal), serverSubtotal);
      }

      appliedCouponCode = coupon.code;
    }

    const finalPayableAmount = Math.max(0, serverSubtotal - discountAmount);

    return NextResponse.json(
      {
        subtotal: serverSubtotal,
        discount_amount: discountAmount,
        coupon_applied: appliedCouponCode,
        total_amount: finalPayableAmount,
        items: verifiedItems,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("Order quote error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to calculate order quote." },
      { status: 500 }
    );
  }
}
