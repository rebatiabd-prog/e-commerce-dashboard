"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";

interface TrackingSearchFormProps {
  initialQuery?: string;
  onSearch?: (query: string) => void;
  isLoading?: boolean;
}

export function TrackingSearchForm({
  initialQuery = "",
  onSearch,
  isLoading = false,
}: TrackingSearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;

    if (onSearch) {
      onSearch(clean);
    } else {
      router.push(`/track?query=${encodeURIComponent(clean)}`);
    }
  };

  const handleQuickExample = (exampleValue: string) => {
    setQuery(exampleValue);
    if (onSearch) {
      onSearch(exampleValue);
    } else {
      router.push(`/track?query=${encodeURIComponent(exampleValue)}`);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-center rounded-2xl border-2 border-slate-200 bg-white p-1.5 shadow-sm transition-all focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-100"
      >
        <Search className="ml-3.5 h-5 w-5 text-slate-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Numéro de commande (ex: ORD-2026...) ou N° Téléphone (ex: 0550...)"
          className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Recherche...</span>
            </>
          ) : (
            <span>Suivre mon colis</span>
          )}
        </button>
      </form>

      {/* Raccourcis d'exemples */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-500">
        <span>Exemples rapides :</span>
        <button
          type="button"
          onClick={() => handleQuickExample("ORD-20261127-DZ01")}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
        >
          ORD-20261127-DZ01
        </button>
        <button
          type="button"
          onClick={() => handleQuickExample("0550123456")}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
        >
          0550 12 34 56
        </button>
      </div>
    </div>
  );
}
