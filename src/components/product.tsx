"use client";
import Link from "next/link";
import type { ProductCard as Card } from "@/lib/types";
import { rupees, useCart } from "./providers";

export function AddButton({ card, size = "md" }: { card: Card; size?: "md" | "lg" }) {
  const { qtyOf, setQty } = useCart();
  const qty = qtyOf(card.variantId);
  const limit = Math.min(card.stock, card.maxPerOrder);
  const base = size === "lg" ? "h-11 min-w-28 text-base" : "h-8 min-w-18 text-xs";

  if (card.stock <= 0)
    return <span className={`${base} inline-flex items-center justify-center rounded-lg bg-zinc-100 px-2 text-xs font-medium text-zinc-500`}>Sold out</span>;
  if (qty === 0)
    return (
      <button
        onClick={(e) => {
          e.preventDefault();
          setQty(card, 1);
        }}
        className={`${base} rounded-lg border border-brand bg-brand-50 px-3 font-bold text-brand transition hover:bg-brand hover:text-white`}
      >
        ADD
      </button>
    );
  return (
    <div className={`${base} inline-flex items-center justify-between rounded-lg bg-brand px-1 font-semibold text-white`} onClick={(e) => e.preventDefault()}>
      <button aria-label="Remove one" className="h-full px-2 text-base leading-none" onClick={() => setQty(card, qty - 1)}>
        −
      </button>
      <span aria-live="polite">{qty}</span>
      <button aria-label="Add one" className="h-full px-2 text-base leading-none disabled:opacity-40" disabled={qty >= limit} onClick={() => setQty(card, qty + 1)}>
        +
      </button>
    </div>
  );
}

export function ProductTile({ card }: { card: Card }) {
  const off = card.mrp > card.price ? Math.round(((card.mrp - card.price) / card.mrp) * 100) : 0;
  const rating = card.rating ?? 4.2;
  const reviews = card.reviewCount ?? 240;

  return (
    <Link href={`/p/${card.productId}`} className="group relative flex flex-col rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-brand/40 hover:shadow-md">
      {off > 0 && <span className="absolute left-2 top-2 z-10 rounded-md bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">{off}% OFF</span>}
      {card.trusted && (
        <span className="absolute right-2 top-2 z-10 rounded-md bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">✓ Trusted</span>
      )}
      <div className={`mb-2.5 flex aspect-square items-center justify-center rounded-lg bg-gradient-to-br from-brand-50 to-zinc-50 text-5xl transition group-hover:scale-[1.02] ${card.stock <= 0 ? "opacity-40 grayscale" : ""}`}>
        {card.emoji}
      </div>
      <p className="truncate text-[11px] font-medium text-zinc-500">{card.supplier ?? card.brand}</p>
      <p className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-zinc-900">{card.name}</p>
      <div className="mt-1 flex items-center gap-1.5">
        <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{rating.toFixed(1)} ★</span>
        <span className="text-[11px] text-zinc-400">({reviews})</span>
        <span className="ml-auto text-[11px] text-zinc-500">{card.unit}</span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-2 pt-1">
        <div>
          <p className="text-base font-extrabold text-zinc-900">
            {rupees(card.price)}{" "}
            {off > 0 && <span className="text-xs font-normal text-zinc-400 line-through">{rupees(card.mrp)}</span>}
          </p>
          <p className="text-[11px] font-semibold text-emerald-700">Free Delivery</p>
        </div>
        <AddButton card={card} />
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Card[] }) {
  if (products.length === 0) return <p className="py-10 text-center text-zinc-500">No products match your filters.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {products.map((p) => (
        <ProductTile key={p.variantId} card={p} />
      ))}
    </div>
  );
}

export function ProductRail({ products }: { products: Card[] }) {
  return (
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
      {products.map((p) => (
        <div key={p.variantId} className="w-44 shrink-0 snap-start sm:w-48">
          <ProductTile card={p} />
        </div>
      ))}
    </div>
  );
}
