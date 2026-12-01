import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductBySlug, getPublishedProducts } from "@/lib/services/product.service";
import { ProductDetailView } from "@/components/store/product-detail-view";
import { ProductCard } from "@/components/store/product-card";
import { ChevronRight } from "lucide-react";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isPublished) {
    return { title: "Produit non trouvé | TechZone PC Gaming" };
  }

  return {
    title: `${product.name} | TechZone PC Gaming`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images.length > 0 ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isPublished) {
    notFound();
  }

  // Articles similaires dans la même catégorie
  const relatedProducts = await getPublishedProducts({
    categoryId: product.categoryId,
  }).then((prods) => prods.filter((p) => p.id !== product.id).slice(0, 3));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Fil d'ariane / Breadcrumbs */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-emerald-600 transition-colors">
          Accueil
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-emerald-600 transition-colors">
          Boutique
        </Link>
        {product.category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link
              href={`/products?category=${product.category.slug}`}
              className="hover:text-emerald-600 transition-colors"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-white line-clamp-1">
          {product.name}
        </span>
      </nav>

      {/* Vue Détail Réactive (Variantes, Prix, Stock, Panier) */}
      <ProductDetailView product={product} />

      {/* Produits recommandés */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-slate-200/90 pt-12">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">
                Configurations & Produits recommandés
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                D&apos;autres articles sélectionnés pour compléter votre setup
              </p>
            </div>
            <Link
              href={`/products?category=${product.category?.slug}`}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              Voir la catégorie &rarr;
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
