import type { Metadata } from "next";
import { getAllCategories } from "@/lib/services/category.service";
import { CategoryManager } from "@/components/admin/category-manager";
import { Layers } from "lucide-react";

export const metadata: Metadata = {
  title: "Gestion des Catégories | Administration",
};

export default async function AdminCategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
              <Layers className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Catégories de la Boutique
            </h1>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Organisez les rayons de votre boutique (PC Portables, Composants, Écrans, etc.) pour vos clients.
          </p>
        </div>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  );
}
