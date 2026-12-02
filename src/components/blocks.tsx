"use client";
import Link from "next/link";
import type { Block } from "@/lib/blocks";
import { ProductGrid, ProductRail } from "./product";
import { useApp } from "./providers";

const tones = {
  green: "from-brand-700 via-brand to-accent",
  yellow: "from-amber-500 to-amber-400",
  blue: "from-sky-700 to-sky-500",
} as const;

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-8">
      {blocks.map((b) => {
        switch (b.type) {
          case "hero_banner":
            return (
              <section key={b.id} className={`rounded-2xl bg-gradient-to-r ${tones[b.data.tone]} p-6 text-white shadow-sm sm:p-10`}>
                <div className="max-w-2xl">
                  <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    Meesho-style Value Marketplace
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold sm:text-4xl">{b.data.title}</h1>
                  <p className="mt-2 text-sm text-white/95 sm:text-base">{b.data.subtitle}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-lg bg-white/15 px-3 py-1.5">🚚 Free Delivery</span>
                    <span className="rounded-lg bg-white/15 px-3 py-1.5">💵 Cash on Delivery</span>
                    <span className="rounded-lg bg-white/15 px-3 py-1.5">↩️ 7-Day Easy Returns</span>
                    <span className="rounded-lg bg-white/15 px-3 py-1.5">🏷️ Lowest Prices</span>
                  </div>
                  {b.data.cta && (
                    <Link href={b.data.cta.href} className="mt-5 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow hover:bg-brand-50">
                      {b.data.cta.label} →
                    </Link>
                  )}
                </div>
              </section>
            );
          case "ai_promo":
            return <AiPromo key={b.id} title={b.data.title} examples={b.data.examples} />;
          case "category_grid":
            return (
              <section key={b.id}>
                <h2 className="mb-3 text-lg font-bold">{b.data.title}</h2>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-9">
                  {b.data.items.map((c) => (
                    <Link key={c.href} href={c.href} className="flex flex-col items-center gap-1.5 rounded-xl border border-brand-100 bg-brand-50 p-3 text-center transition hover:border-brand hover:bg-brand-100">
                      <span className="text-3xl">{c.emoji}</span>
                      <span className="text-xs font-semibold leading-tight text-zinc-800">{c.name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          case "product_rail":
            return (
              <section key={b.id}>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold">{b.data.title}</h2>
                  {b.data.seeAllHref && (
                    <Link href={b.data.seeAllHref} className="text-sm font-semibold text-brand hover:underline">
                      View all →
                    </Link>
                  )}
                </div>
                <ProductRail products={b.data.products} />
              </section>
            );
          case "product_grid":
            return (
              <section key={b.id}>
                {b.data.title && <h2 className="mb-3 text-lg font-bold">{b.data.title}</h2>}
                <ProductGrid products={b.data.products} />
              </section>
            );
          case "notice":
            return (
              <p key={b.id} className={`rounded-lg p-3 text-sm ${b.data.tone === "warning" ? "bg-amber-50 text-amber-900" : "bg-sky-50 text-sky-900"}`}>
                {b.data.text}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

function AiPromo({ title, examples }: { title: string; examples: string[] }) {
  const { openPanel } = useApp();
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-brand">✨ Shopying AI Stylist</p>
        <h2 className="text-lg font-bold text-zinc-900">{title}</h2>
        <p className="mt-1 text-sm text-zinc-600">Try asking: {examples.map((e) => `“${e}”`).join(" · ")}</p>
      </div>
      <button onClick={() => openPanel("chat")} className="shrink-0 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
        Ask Shopying AI
      </button>
    </section>
  );
}
