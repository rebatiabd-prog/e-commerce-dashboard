"use client";

import { useState, useTransition } from "react";
import { updateWilayaShippingAction } from "@/actions/shipping.actions";
import type { WilayaShippingData } from "@/lib/services/shipping.service";
import { formatPrice } from "@/lib/utils";
import { Search, MapPin, Truck, Building, Check, Loader2 } from "lucide-react";

interface WilayaShippingTableProps {
  initialWilayas: WilayaShippingData[];
}

export function WilayaShippingTable({ initialWilayas }: WilayaShippingTableProps) {
  const [wilayas, setWilayas] = useState<WilayaShippingData[]>(initialWilayas);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editHomeDa, setEditHomeDa] = useState("");
  const [editDeskDa, setEditDeskDa] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = wilayas.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.code.includes(search)
  );

  const startEdit = (w: WilayaShippingData) => {
    setEditingId(w.id);
    setEditHomeDa(Math.round(w.homePriceInCents / 100).toString());
    setEditDeskDa(Math.round(w.deskPriceInCents / 100).toString());
  };

  const handleSave = (w: WilayaShippingData) => {
    const homeCents = Math.round(parseFloat(editHomeDa || "0") * 100);
    const deskCents = Math.round(parseFloat(editDeskDa || "0") * 100);

    // Optimistic update
    setWilayas((prev) =>
      prev.map((item) =>
        item.id === w.id
          ? { ...item, homePriceInCents: homeCents, deskPriceInCents: deskCents }
          : item
      )
    );
    setEditingId(null);

    startTransition(async () => {
      await updateWilayaShippingAction({
        id: w.id,
        homePriceInCents: homeCents,
        deskPriceInCents: deskCents,
        isActive: w.isActive,
      });
    });
  };

  const handleToggle = (w: WilayaShippingData) => {
    const nextState = !w.isActive;
    setWilayas((prev) =>
      prev.map((item) => (item.id === w.id ? { ...item, isActive: nextState } : item))
    );

    startTransition(async () => {
      await updateWilayaShippingAction({
        id: w.id,
        homePriceInCents: w.homePriceInCents,
        deskPriceInCents: w.deskPriceInCents,
        isActive: nextState,
      });
    });
  };

  return (
    <div className="space-y-4">
      {/* Recherche */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une wilaya (nom ou code)..."
          className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-10 pr-4 text-xs font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        />
      </div>

      {/* Tableau */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-zinc-50/50 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400">
                <th className="py-3.5 pl-6 pr-4">Wilaya</th>
                <th className="px-4 py-3.5">Domicile (DA)</th>
                <th className="px-4 py-3.5">Bureau / Stop Desk (DA)</th>
                <th className="px-4 py-3.5 text-center">Statut</th>
                <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 font-medium">
              {filtered.map((w) => {
                const isEditing = editingId === w.id;
                return (
                  <tr key={w.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30">
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-100 font-mono text-[10px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {w.code}
                        </span>
                        <span className="font-semibold text-zinc-900 dark:text-white">{w.name}</span>
                      </div>
                    </td>

                    {/* Domicile */}
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="50"
                            value={editHomeDa}
                            onChange={(e) => setEditHomeDa(e.target.value)}
                            className="w-24 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                          />
                          <span className="text-zinc-400">DA</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                          <Truck className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{formatPrice(w.homePriceInCents)}</span>
                        </div>
                      )}
                    </td>

                    {/* Bureau Stop Desk */}
                    <td className="px-4 py-3.5">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="50"
                            value={editDeskDa}
                            onChange={(e) => setEditDeskDa(e.target.value)}
                            className="w-24 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                          />
                          <span className="text-zinc-400">DA</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                          <Building className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{formatPrice(w.deskPriceInCents)}</span>
                        </div>
                      )}
                    </td>

                    {/* Statut Toggle */}
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle(w)}
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold transition-all ${
                          w.isActive
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400"
                            : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {w.isActive ? "Active" : "Désactivée"}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 pl-4 pr-6 text-right">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => handleSave(w)}
                          disabled={isPending}
                          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-zinc-800 active:scale-95 transition-all dark:bg-white dark:text-zinc-900"
                        >
                          {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                          Valider
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(w)}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                        >
                          Modifier
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
