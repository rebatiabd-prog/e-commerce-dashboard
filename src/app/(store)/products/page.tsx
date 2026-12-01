import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedProducts } from "@/lib/services/product.service";
import { getAllCategories } from "@/lib/services/category.service";
import { ProductCard } from "@/components/store/product-card";
import { ProductFilters } from "@/components/store/product-filters";
import { PackageX } from "lucide-react";

export const metadata: Metadata = {
  title: "Boutique | Matériel Informatique & PC",
  description: "Découvrez tous nos PC portables, PC gamer, composants et périphériques en stock.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: "price_asc" | "price_desc" | "newest";
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const resolvedParams = await searchParams;

  const minPriceInCents = resolvedParams.minPrice
    ? Math.round(parseFloat(resolvedParams.minPrice) * 100)
    : undefined;
  const maxPriceInCents = resolvedParams.maxPrice
    ? Math.round(parseFloat(resolvedParams.maxPrice) * 100)
    : undefined;

  const [categories, products] = await Promise.all([
    getAllCategories().catch(() => []),
    getPublishedProducts({
      categorySlug: resolvedParams.category,
      search: resolvedParams.search,
      minPriceInCents: isNaN(minPriceInCents ?? NaN) ? undefined : minPriceInCents,
      maxPriceInCents: isNaN(maxPriceInCents ?? NaN) ? undefined : maxPriceInCents,
      sortBy: resolvedParams.sort,
    }).catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête de page */}
      <div className="mb-6">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
          Boutique Informatique & Gaming
        </h1>
        <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
          Découvrez tous nos PC Portables, tours gamer montées, composants certifiés et périphériques avec livraison dans les 58 Wilayas.
        </p>
      </div>

      {/* Disposition 2 colonnes : Filtres à gauche, Produits à droite */}
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <Suspense fallback={null}>
            <ProductFilters categories={categories} totalResults={products.length} />
          </Suspense>
        </aside>

        <div className="lg:col-span-9">
          {/* Grille de Produits */}
          {products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* État vide si aucun résultat */
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#3f3d4b] bg-[#2c2a35] p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#222128] text-zinc-400">
                <PackageX className="h-7 w-7 stroke-[1.5]" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">
                Aucun article ne correspond à votre recherche
              </h3>
              <p className="mt-1 max-w-md text-xs text-zinc-400">
                Essayez d&apos;élargir vos filtres de prix, de modifier votre recherche ou de sélectionner une autre catégorie.
              </p>
              <div className="mt-6">
                <Link
                  href="/products"
                  className="inline-flex items-center rounded-xl border border-emerald-500 border-b-[3px] border-b-emerald-800 bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-500 active:translate-y-[1px] active:border-b transition-all"
                >
                  Réinitialiser les filtres
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
