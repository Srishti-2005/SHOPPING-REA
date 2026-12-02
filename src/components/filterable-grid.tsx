"use client";
import { useMemo, useState } from "react";
import type { ProductCard } from "@/lib/types";
import { ProductGrid } from "./product";

type SortKey = "relevance" | "price_asc" | "price_desc" | "rating" | "discount";
type PriceBand = "all" | "under_299" | "under_499" | "500_999" | "1000_plus";

export function FilterableProductGrid({ products }: { products: ProductCard[] }) {
  const [sort, setSort] = useState<SortKey>("relevance");
  const [band, setBand] = useState<PriceBand>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (inStockOnly && p.stock <= 0) return false;
      if (minRating > 0 && (p.rating ?? 4.2) < minRating) return false;
      if (band === "under_299" && p.price > 299) return false;
      if (band === "under_499" && p.price > 499) return false;
      if (band === "500_999" && (p.price < 500 || p.price > 999)) return false;
      if (band === "1000_plus" && p.price < 1000) return false;
      return true;
    });

    if (sort === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sort === "rating") list = [...list].sort((a, b) => (b.rating ?? 4.2) - (a.rating ?? 4.2));
    else if (sort === "discount") {
      const disc = (p: ProductCard) => (p.mrp > p.price ? (p.mrp - p.price) / p.mrp : 0);
      list = [...list].sort((a, b) => disc(b) - disc(a));
    }
    return list;
  }, [products, sort, band, minRating, inStockOnly]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-white p-3 text-xs">
        <span className="font-bold text-zinc-700">Filters:</span>
        {(
          [
            ["all", "All Prices"],
            ["under_299", "Under ₹299"],
            ["under_499", "Under ₹499"],
            ["500_999", "₹500 – ₹999"],
            ["1000_plus", "₹1000+"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setBand(k)}
            className={`rounded-full border px-3 py-1 font-medium transition ${
              band === k ? "border-brand bg-brand-50 text-brand-700" : "border-zinc-200 text-zinc-700 hover:border-brand/50"
            }`}
          >
            {label}
          </button>
        ))}

        <button
          onClick={() => setMinRating(minRating === 4 ? 0 : 4)}
          className={`rounded-full border px-3 py-1 font-medium transition ${
            minRating === 4 ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-zinc-200 text-zinc-700 hover:border-emerald-500"
          }`}
        >
          4.0★ &amp; above
        </button>

        <button
          onClick={() => setInStockOnly((v) => !v)}
          className={`rounded-full border px-3 py-1 font-medium transition ${
            inStockOnly ? "border-brand bg-brand-50 text-brand-700" : "border-zinc-200 text-zinc-700"
          }`}
        >
          In Stock
        </button>

        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="shopying-sort" className="font-semibold text-zinc-600">
            Sort:
          </label>
          <select
            id="shopying-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 outline-none focus:border-brand"
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <ProductGrid products={filtered} />
    </div>
  );
}
