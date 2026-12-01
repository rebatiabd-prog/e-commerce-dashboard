"use client";

import { useState, useTransition } from "react";
import { createCategoryAction, deleteCategoryAction } from "@/actions/category.actions";
import type { CategoryWithCount } from "@/types";
import { Layers, Plus, Trash2, Loader2, AlertCircle, CheckCircle2, Package } from "lucide-react";
import Image from "next/image";

interface CategoryManagerProps {
  initialCategories: CategoryWithCount[];
}

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = useState<CategoryWithCount[]>(initialCategories);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const res = await createCategoryAction({
        name,
        description,
        imageUrl: imageUrl.trim() || undefined,
      });

      if (res.success && res.data) {
        const newCat: CategoryWithCount = {
          ...res.data,
          _count: { products: 0 },
        };
        setCategories((prev) => [...prev, newCat]);
        setName("");
        setDescription("");
        setImageUrl("");
        setIsAdding(false);
        setSuccessMsg(`Catégorie « ${newCat.name} » créée avec succès.`);
        setTimeout(() => setSuccessMsg(null), 3500);
      } else {
        setErrorMsg(res.error || "Erreur lors de la création.");
      }
    });
  };

  const handleDelete = (id: string, catName: string) => {
    if (!confirm(`Supprimer définitivement la catégorie « ${catName} » ?`)) return;

    setErrorMsg(null);
    startTransition(async () => {
      const res = await deleteCategoryAction(id);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        setSuccessMsg(`Catégorie « ${catName} » supprimée.`);
        setTimeout(() => setSuccessMsg(null), 3000);
      } else {
        setErrorMsg(res.error || "Impossible de supprimer la catégorie.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Barre d'action */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">
          {categories.length} catégorie(s) configurée(s) pour la boutique.
        </p>
        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-zinc-800 active:scale-95 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          <Plus className="h-3.5 w-3.5" />
          Nouvelle Catégorie
        </button>
      </div>

      {/* Formulaire de création */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
            Ajouter une nouvelle catégorie
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Nom de la catégorie *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: PC Portables Gamer, Composants, Écrans..."
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Image illustrative (URL optionnelle)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Description courte
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Laptops haute performance, ultrabooks et bureautique"
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded-xl border border-zinc-200 px-3.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending || !name.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900"
            >
              {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Créer la catégorie
            </button>
          </div>
        </form>
      )}

      {/* Grille des catégories */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  <Layers className="h-5 w-5" />
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  disabled={isPending}
                  title="Supprimer la catégorie"
                  className="rounded-lg p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 transition-colors dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <h4 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
                {cat.name}
              </h4>
              <p className="font-mono text-[11px] text-zinc-400">/{cat.slug}</p>
              {cat.description && (
                <p className="mt-1.5 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                  {cat.description}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-400 dark:border-zinc-800">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {cat._count.products} produit{cat._count.products > 1 ? "s" : ""}
              </span>
              <a
                href={`/products?category=${cat.slug}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                Voir dans la boutique &rarr;
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
