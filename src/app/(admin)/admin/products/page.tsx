import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import { ProductFiltersBar } from "@/components/admin/product-filters-bar";
import { Plus, Package, AlertTriangle } from "lucide-react";
import { Prisma } from "@prisma/client";

export const metadata: Metadata = {
  title: "Gestion des Produits | Administration",
};

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    status?: "all" | "active" | "archived";
  }>;
}

export default async function AdminProductsPage({ searchParams }: ProductsPageProps) {
  const { search, categoryId, status = "all" } = await searchParams;

  const whereClause: Prisma.ProductWhereInput = {};

  if (status === "active") {
    whereClause.isPublished = true;
  } else if (status === "archived") {
    whereClause.isPublished = false;
  }

  if (categoryId) {
    whereClause.categoryId = categoryId;
  }

  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const [products, categories, counts] = await Promise.all([
    db.product.findMany({
      where: whereClause,
      include: {
        category: true,
        variants: {
          orderBy: { priceInCents: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    }).catch(() => []),
    db.category.findMany({ orderBy: { name: "asc" } }).catch(() => []),
    Promise.all([
      db.product.count({ where: { isPublished: true } }).catch(() => 0),
      db.product.count({ where: { isPublished: false } }).catch(() => 0),
    ]),
  ]);

  const [activeCount, archivedCount] = counts;
  const totalCount = activeCount + archivedCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Gestion des Produits
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            {totalCount} référence(s) au catalogue — {activeCount} active(s), {archivedCount} archivée(s)
          </p>
        </div>
        <Link
          href="/admin/products/new"
          prefetch={true}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all active:scale-95 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          <Plus className="h-4 w-4" />
          Ajouter un produit
        </Link>
      </div>

      {/* Barre de Filtres & Statuts */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between">
        {/* Onglets Statut */}
        <div className="flex items-center gap-1 rounded-xl bg-zinc-100/80 p-1 dark:bg-zinc-800/60">
          <Link
            href={`/admin/products?status=all${categoryId ? `&categoryId=${categoryId}` : ""}${search ? `&search=${search}` : ""}`}
            prefetch={true}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
              status === "all"
                ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-700 dark:text-white"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            Tous ({totalCount})
          </Link>
          <Link
            href={`/admin/products?status=active${categoryId ? `&categoryId=${categoryId}` : ""}${search ? `&search=${search}` : ""}`}
            prefetch={true}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
              status === "active"
                ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-700 dark:text-white"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            Actifs ({activeCount})
          </Link>
          <Link
            href={`/admin/products?status=archived${categoryId ? `&categoryId=${categoryId}` : ""}${search ? `&search=${search}` : ""}`}
            prefetch={true}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
              status === "archived"
                ? "bg-white text-zinc-900 shadow-2xs dark:bg-zinc-700 dark:text-white"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            Archivés ({archivedCount})
          </Link>
        </div>

        {/* Barre de Recherche & Filtres instantanés (0ms de latence) */}
        <ProductFiltersBar
          categories={categories}
          initialSearch={search}
          initialCategoryId={categoryId}
          status={status}
        />
      </div>

      {/* Table des Produits */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-200 bg-zinc-50/75 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider dark:border-zinc-800 dark:bg-zinc-800/50">
            <tr>
              <th className="px-5 py-3.5">Produit</th>
              <th className="px-4 py-3.5">Catégorie</th>
              <th className="px-4 py-3.5">Prix & Variantes</th>
              <th className="px-4 py-3.5">Stock Total</th>
              <th className="px-4 py-3.5">Statut</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-14 text-center text-zinc-500">
                  <Package className="mx-auto h-8 w-8 text-zinc-300 dark:text-zinc-600" />
                  <p className="mt-2 text-xs font-medium">Aucun produit ne correspond aux filtres.</p>
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                const hasLowStock = product.variants.some((v) => v.stock <= 5);
                const minPrice = product.variants[0]?.priceInCents ?? product.basePriceInCents;

                return (
                  <tr key={product.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.images[0] ? (
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
                            <Image src={product.images[0]} alt={product.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
                            <Package className="h-5 w-5 text-zinc-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-white">{product.name}</p>
                          <p className="font-mono text-[10px] text-zinc-400">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium dark:bg-zinc-800">
                        {product.category?.name || "Non catégorisé"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-bold text-zinc-900 dark:text-white">{formatPrice(minPrice)}</p>
                      <p className="text-[11px] text-zinc-400">{product.variants.length} déclinaison(s)</p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-zinc-900 dark:text-white">{totalStock} unités</span>
                        {hasLowStock && (
                          <span title="Alerte stock faible (≤ 5 sur une variante)">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {product.isPublished ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                          Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                          Archivé
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <ProductRowActions productId={product.id} isPublished={product.isPublished} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
