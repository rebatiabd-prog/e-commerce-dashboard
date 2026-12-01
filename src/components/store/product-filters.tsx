"use client";

import { useState, useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { CategoryWithCount } from "@/types";
import { Search, SlidersHorizontal, RotateCcw, ArrowUpDown } from "lucide-react";

interface ProductFiltersProps {
  categories: CategoryWithCount[];
  totalResults: number;
}

export function ProductFilters({ categories, totalResults }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentCategory = searchParams.get("category") || "all";
  const currentSearch = searchParams.get("search") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentSort = searchParams.get("sort") || "newest";

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);
  const [showPricePopover, setShowPricePopover] = useState(false);

  const updateParam = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "" || (key === "category" && value === "all")) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam({ search: searchInput.trim() });
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam({
      minPrice: minPriceInput ? minPriceInput : null,
      maxPrice: maxPriceInput ? maxPriceInput : null,
    });
    setShowPricePopover(false);
  };

  const handleReset = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    startTransition(() => {
      router.push(pathname);
    });
  };

  const hasActiveFilters =
    Boolean(currentSearch) ||
    currentCategory !== "all" ||
    Boolean(currentMinPrice) ||
    Boolean(currentMaxPrice) ||
    currentSort !== "newest";

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-[#3f3d4b] bg-[#2c2a35] p-4 shadow-lg sm:p-5">
      {/* En-tête Sidebar : Compteur + Reset */}
      <div className="flex items-center justify-between border-b border-[#3f3d4b] pb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
          Filtres ({totalResults})
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-[#3f3d4b] bg-[#222128] px-2.5 py-1 text-[11px] font-semibold text-zinc-300 hover:border-zinc-500 hover:text-white transition-colors cursor-pointer"
            title="Réinitialiser tous les filtres"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      {/* Recherche */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Rechercher (RTX, ASUS...)"
          className="w-full rounded-xl border border-[#3f3d4b] bg-[#222128] py-2.5 pl-10 pr-3 text-xs font-medium text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-emerald-500 focus:outline-hidden"
        />
      </form>

      {/* Tri */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Trier par
        </label>
        <div className="relative flex items-center">
          <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
          <select
            value={currentSort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="w-full appearance-none cursor-pointer rounded-xl border border-[#3f3d4b] bg-[#222128] py-2.5 pl-8 pr-8 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-500 focus:border-emerald-500 focus:outline-hidden"
          >
            <option value="newest">Plus récents</option>
            <option value="price_asc">Prix croissant</option>
            <option value="price_desc">Prix décroissant</option>
          </select>
        </div>
      </div>

      {/* Fourchette de prix */}
      <form onSubmit={handlePriceApply} className="space-y-2 border-t border-[#3f3d4b] pt-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Prix (DA)
          </span>
          <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            className="w-full rounded-lg border border-[#3f3d4b] bg-[#222128] p-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <span className="text-zinc-500">-</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            className="w-full rounded-lg border border-[#3f3d4b] bg-[#222128] p-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-xl border border-emerald-500 border-b-[2px] border-b-emerald-800 bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 active:translate-y-[1px] transition-all cursor-pointer"
        >
          Appliquer le prix
        </button>
      </form>

      {/* Catégories verticales */}
      <div className="space-y-2 border-t border-[#3f3d4b] pt-4">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
          Catégories
        </span>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => updateParam({ category: "all" })}
            className={`w-full text-left rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
              currentCategory === "all"
                ? "bg-emerald-600 text-white shadow-2xs"
                : "bg-[#222128] text-zinc-300 hover:bg-[#343240] hover:text-white"
            }`}
          >
            Toutes les catégories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam({ category: cat.slug })}
              className={`w-full text-left rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                currentCategory === cat.slug
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "bg-[#222128] text-zinc-300 hover:bg-[#343240] hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
