import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Nouveau Produit | Administration",
};

export default async function NewProductPage() {
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
  }).catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Retour aux produits
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Ajouter un produit
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Configurez le produit, ses visuels et ses variantes avec prix et stocks séparés.
        </p>
      </div>

      <ProductForm categories={categories} />
    </div>
  );
}
