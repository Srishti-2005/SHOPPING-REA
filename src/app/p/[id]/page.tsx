import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductRail } from "@/components/product";
import { ProductDetailActions } from "@/components/product-actions";
import { getCategories, getLocation, getProduct, similarProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const loc = await getLocation();
  const data = await getProduct(loc?.storeId ?? null, id);
  if (!data) notFound();
  const { product, variants, category } = data;
  const { top } = await getCategories();
  const parent = top.find((t) => t.id === category?.parent_id);
  const similar = loc?.storeId ? await similarProducts(loc.storeId, product.category_id, product.id) : [];
  const attrs = Object.entries((product.attributes ?? {}) as Record<string, string>);

  return (
    <div className="space-y-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-zinc-200 bg-gradient-to-br from-brand-50 to-white text-[9rem]">
          {product.emoji}
        </div>
        <div>
          <nav className="mb-3 text-sm text-zinc-500">
            <Link href="/" className="hover:text-brand">Home</Link> / {parent && <Link href={`/cn/${parent.slug}/${category?.id}`} className="hover:text-brand">{category?.name}</Link>} / {product.name}
          </nav>
          <p className="text-xs font-bold uppercase tracking-wide text-brand">{product.brand}</p>
          <h1 className="mt-1 text-2xl font-bold text-zinc-900">{product.name}</h1>

          {!loc?.storeId ? (
            <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm">Set your delivery location to see price and availability.</p>
          ) : (
            <ProductDetailActions variants={variants} supplier={product.brand} />
          )}

          <div className="mt-8 space-y-3 rounded-xl border border-zinc-200 bg-white p-4 text-sm">
            <h2 className="font-bold text-zinc-900">Product Details</h2>
            <p className="text-zinc-700">{product.description}</p>
            {attrs.length > 0 && (
              <dl className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3">
                {attrs.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs capitalize text-zinc-500">{k.replace(/_/g, " ")}</dt>
                    <dd className="font-medium text-zinc-800">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
      {similar.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">People also viewed</h2>
          <ProductRail products={similar} />
        </section>
      )}
    </div>
  );
}
