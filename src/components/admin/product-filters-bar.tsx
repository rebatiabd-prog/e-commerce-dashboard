"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronDown, Loader2, X } from "lucide-react";
import type { Category } from "@/types";

interface ProductFiltersBarProps {
  categories: Category[];
  initialSearch?: string;
  initialCategoryId?: string;
  status: string;
}

export function ProductFiltersBar({
  categories,
  initialSearch = "",
  initialCategoryId = "",
  status,
}: ProductFiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState(initialCategoryId);

  const applyFilters = (newCategoryId?: string, newSearch?: string) => {
    const s = newSearch !== undefined ? newSearch : search;
    const cat = newCategoryId !== undefined ? newCategoryId : categoryId;

    const params = new URLSearchParams();
    if (status && status !== "all") params.set("status", status);
    if (s.trim()) params.set("search", s.trim());
    if (cat) params.set("categoryId", cat);

    const query = params.toString();
    startTransition(() => {
      router.push(`/admin/products${query ? `?${query}` : ""}`);
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setCategoryId(val);
    applyFilters(val, undefined);
  };

  const handleClear = () => {
    setSearch("");
    setCategoryId("");
    startTransition(() => {
      const params = new URLSearchParams();
      if (status && status !== "all") params.set("status", status);
      const query = params.toString();
      router.push(`/admin/products${query ? `?${query}` : ""}`);
    });
  };

  const hasActiveFilters = Boolean(search.trim() || categoryId);

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-wrap items-center gap-2.5">
      {/* Recherche par nom */}
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom..."
          className="w-full rounded-xl border border-zinc-200 bg-white py-1.5 pl-8.5 pr-8 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        {search && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              applyFilters(undefined, "");
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            title="Effacer la recherche"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Menu déroulant des catégories avec style garanti en Dark/Light */}
      <div className="relative">
        <select
          value={categoryId}
          onChange={handleCategoryChange}
          className="appearance-none cursor-pointer rounded-xl border border-zinc-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]"
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
      </div>

      {/* Bouton Filtrer */}
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all duration-70 active:scale-95 hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
      >
        {isPending ? (
          <>
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Filtrage...</span>
          </>
        ) : (
          <span>Filtrer</span>
        )}
      </button>

      {/* Bouton Réinitialiser si filtre actif */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition-all duration-70 active:scale-95 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <X className="h-3 w-3" />
          Réinitialiser
        </button>
      )}
    </form>
  );
}
