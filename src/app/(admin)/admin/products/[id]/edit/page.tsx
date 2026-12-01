import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getProductById } from "@/lib/services/product.service";
import { ProductForm } from "@/components/admin/product-form";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Modifier le Produit | Administration",
};

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const [product, categories] = await Promise.all([
    getProductById(id),
    db.category.findMany({ orderBy: { name: "asc" } }).catch(() => []),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Retour aux produits
        </Link>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Modifier le produit
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              ID: {product.id} — /{product.slug}
            </p>
          </div>
          {product.isPublished ? (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              Produit Actif
            </span>
          ) : (
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
              Produit Archivé
            </span>
          )}
        </div>
      </div>

      <ProductForm categories={categories} initialProduct={product} />
    </div>
  );
}
