import "server-only";
import type { Block, Layout } from "./blocks";
import { getCategories, railProducts } from "./catalog";

export function categoryHref(topSlug: string, subId: number) {
  return `/cn/${topSlug}/${subId}`;
}

export async function homeLayout(storeId: number, etaMinutes: number | null): Promise<Layout> {
  const { top, children } = await getCategories();
  const firstTop = top[0];
  const firstSubId = firstTop ? (children.get(firstTop.id)?.[0]?.id ?? 0) : 0;

  const blocks: Block[] = [
    {
      type: "hero_banner",
      id: "hero",
      data: {
        title: "Lowest Prices, Best Quality Shopping",
        subtitle: etaMinutes
          ? `Free Delivery on every order · Cash on Delivery available · 7-Day Easy Returns · Dispatch from your hub in ~${etaMinutes} mins`
          : "Free Delivery on every order · Cash on Delivery available · 7-Day Easy Returns.",
        cta: firstTop ? { label: `Explore ${firstTop.name}`, href: categoryHref(firstTop.slug, firstSubId) } : undefined,
        tone: "green",
      },
    },
    {
      type: "ai_promo",
      id: "ai",
      data: {
        title: "Shopying AI Stylist & Deal Finder",
        examples: ["Festive kurti under ₹500", "TWS earbuds under ₹600", "Cotton double bedsheet"],
      },
    },
    {
      type: "category_grid",
      id: "cats",
      data: {
        title: "Top Categories to Choose From",
        items: top.map((c) => ({ name: c.name, emoji: c.emoji, href: categoryHref(c.slug, children.get(c.id)?.[0]?.id ?? 0) })),
      },
    },
  ];

  const shelves = await Promise.all(
    top.map(async (c) => {
      const subIds = (children.get(c.id) ?? []).map((s) => s.id);
      const products = await railProducts(storeId, subIds, 12);
      return { c, products, firstSub: subIds[0] };
    }),
  );
  for (const { c, products, firstSub } of shelves) {
    if (products.length === 0) continue;
    blocks.push({ type: "product_rail", id: `rail-${c.id}`, data: { title: `${c.emoji} ${c.name}`, seeAllHref: categoryHref(c.slug, firstSub), products } });
  }
  return { page: "home", blocks };
}
