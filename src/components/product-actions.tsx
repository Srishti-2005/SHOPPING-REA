"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductCard } from "@/lib/types";
import { AddButton } from "./product";
import { rupees, useCart } from "./providers";

export function ProductDetailActions({ variants, supplier }: { variants: ProductCard[]; supplier: string }) {
  const [selectedId, setSelectedId] = useState(variants[0]?.variantId ?? 0);
  const [resellMargin, setResellMargin] = useState(0);
  const { setQty } = useCart();
  const router = useRouter();

  const current = variants.find((v) => v.variantId === selectedId) ?? variants[0];
  if (!current) return <p className="mt-6 rounded-lg bg-zinc-100 p-3 text-sm">Currently unavailable at this hub.</p>;

  const off = current.mrp > current.price ? Math.round(((current.mrp - current.price) / current.mrp) * 100) : 0;

  function buyNow() {
    if (current.stock <= 0) return;
    setQty(current, 1);
    router.push("/checkout");
  }

  return (
    <div className="mt-5 space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-3xl font-extrabold text-zinc-900">{rupees(current.price)}</span>
          {off > 0 && <span className="text-base text-zinc-400 line-through">{rupees(current.mrp)}</span>}
          {off > 0 && <span className="rounded-md bg-accent/10 px-2 py-0.5 text-sm font-bold text-accent">{off}% off</span>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-bold text-white">{(current.rating ?? 4.2).toFixed(1)} ★</span>
          <span className="text-zinc-500">{current.reviewCount ?? 320} Ratings &amp; Reviews</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">🚚 Free Delivery</span>
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">💵 COD Available</span>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-zinc-800">Select Size / Variant</p>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => {
            const active = v.variantId === current.variantId;
            return (
              <button
                key={v.variantId}
                onClick={() => setSelectedId(v.variantId)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  active
                    ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand"
                    : "border-zinc-300 bg-white text-zinc-700 hover:border-brand"
                } ${v.stock <= 0 ? "opacity-50" : ""}`}
              >
                {v.unit} {v.stock <= 0 ? "(Sold out)" : ""}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AddButton card={current} size="lg" />
        <button
          disabled={current.stock <= 0}
          onClick={buyNow}
          className="h-11 flex-1 rounded-lg bg-accent px-6 font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          Buy Now →
        </button>
      </div>

      <div className="rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="font-bold text-brand-700">💼 Resell &amp; Earn Margin</span>
          <span className="text-xs font-semibold text-zinc-600">
            Customer Price: <b className="text-zinc-900">{rupees(current.price + resellMargin)}</b>
          </span>
        </div>
        <p className="mt-1 text-xs text-zinc-600">Sharing with a customer? Preview your profit margin on top of Shopying&apos;s wholesale price:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[0, 50, 100, 150].map((m) => (
            <button
              key={m}
              onClick={() => setResellMargin(m)}
              className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                resellMargin === m ? "border-brand bg-brand text-white" : "border-brand-100 bg-white text-brand-700"
              }`}
            >
              {m === 0 ? "Self Buy (₹0)" : `+₹${m} Earn`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-center text-xs">
        <div>
          <p className="font-bold text-zinc-800">💵 Cash on Delivery</p>
          <p className="text-zinc-500">Pay at doorstep</p>
        </div>
        <div>
          <p className="font-bold text-zinc-800">↩️ 7-Day Returns</p>
          <p className="text-zinc-500">Instant pickup</p>
        </div>
        <div>
          <p className="font-bold text-zinc-800">🏪 {supplier}</p>
          <p className="text-zinc-500">Verified Supplier</p>
        </div>
      </div>
    </div>
  );
}
