import Link from "next/link";
import { notFound } from "next/navigation";
import { FilterableProductGrid } from "@/components/filterable-grid";
import { LocationGate } from "@/components/location-gate";
import { categoryProducts, getCategories, getLocation } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string; subId: string }> }) {
  const { slug, subId } = await params;
  const loc = await getLocation();
  if (!loc?.storeId) return <LocationGate />;

  const { top, children } = await getCategories();
  const parent = top.find((c) => c.slug === slug);
  if (!parent) notFound();
  const subs = children.get(parent.id) ?? [];
  const current = subs.find((s) => s.id === Number(subId)) ?? subs[0];
  if (!current) notFound();
  const products = await categoryProducts(loc.storeId, current.id);

  return (
    <div>
      <nav className="mb-4 text-sm text-zinc-500">
        <Link href="/" className="hover:text-brand">Home</Link> / <span>{parent.name}</span> / <span className="font-medium text-zinc-800">{current.name}</span>
      </nav>
      <div className="flex gap-4">
        <aside className="w-24 shrink-0 sm:w-52">
          <ul className="sticky top-28 space-y-1 rounded-xl border border-zinc-200 bg-white p-2">
            {subs.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/cn/${parent.slug}/${s.id}`}
                  className={`flex flex-col items-center gap-1.5 rounded-lg p-2 text-center text-xs sm:flex-row sm:text-left sm:text-sm ${
                    s.id === current.id ? "bg-brand-50 font-bold text-brand-700" : "text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <span>{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <section className="min-w-0 flex-1">
          <h1 className="mb-4 text-xl font-bold">
            {current.emoji} {current.name} <span className="text-sm font-normal text-zinc-500">({products.length} products)</span>
          </h1>
          <FilterableProductGrid products={products} />
        </section>
      </div>
    </div>
  );
}
