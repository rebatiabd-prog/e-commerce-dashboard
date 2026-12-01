"use client";

import { useState, useTransition } from "react";
import {
  addToBlacklistAction,
  removeFromBlacklistAction,
} from "@/actions/blacklist.actions";
import type { BlacklistedPhone } from "@prisma/client";
import {
  ShieldAlert,
  UserX,
  Plus,
  Trash2,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface BlacklistManagerProps {
  initialEntries: BlacklistedPhone[];
}

export function BlacklistManager({ initialEntries }: BlacklistManagerProps) {
  const [entries, setEntries] = useState<BlacklistedPhone[]>(initialEntries);
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newReason, setNewReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = entries.filter(
    (e) =>
      e.phone.includes(search) ||
      e.displayPhone.includes(search) ||
      e.reason.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const res = await addToBlacklistAction({
        phone: newPhone,
        reason: newReason,
      });

      if (res.success && res.data) {
        setEntries((prev) => [res.data, ...prev.filter((i) => i.id !== res.data.id)]);
        setNewPhone("");
        setNewReason("");
        setIsAdding(false);
        setSuccessMsg("Numéro ajouté à la liste noire avec succès.");
        setTimeout(() => setSuccessMsg(null), 3500);
      } else {
        setErrorMsg(res.error || "Erreur lors de l'ajout.");
      }
    });
  };

  const handleRemove = (id: string, phone: string) => {
    if (!confirm(`Débloquer le numéro ${phone} ?`)) return;

    // Optimistic removal
    setEntries((prev) => prev.filter((i) => i.id !== id));

    startTransition(async () => {
      await removeFromBlacklistAction(id);
    });
  };

  return (
    <div className="space-y-4">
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un numéro ou motif..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-10 pr-4 text-xs font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-rose-700 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Bloquer un numéro
        </button>
      </div>

      {/* Formulaire d'ajout rapide */}
      {isAdding && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 dark:border-rose-900/40 dark:bg-rose-950/20"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Numéro algérien *
              </label>
              <input
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="Ex: 0550 12 34 56"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                Motif du blocage *
              </label>
              <input
                type="text"
                required
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Ex: 2 refus de colis Yalidine, insulte livreur..."
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-3 w-3 animate-spin" />}
              Confirmer le blocage
            </button>
          </div>
        </form>
      )}

      {/* Tableau */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center text-zinc-400">
            <UserX className="h-10 w-10 text-zinc-300 dark:text-zinc-600" />
            <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
              Aucun numéro blacklisté
            </h3>
            <p className="mt-1 text-xs">
              Les numéros signalés pour impayés ou refus de colis apparaîtront ici.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200/80 bg-zinc-50/50 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider dark:border-zinc-800 dark:bg-zinc-800/40">
                <th className="py-3.5 pl-6 pr-4">Numéro</th>
                <th className="px-4 py-3.5">Motif du blocage</th>
                <th className="px-4 py-3.5 text-center">Tentatives bloquées</th>
                <th className="px-4 py-3.5">Date d&apos;ajout</th>
                <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 font-medium">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30">
                  <td className="py-3.5 pl-6 pr-4">
                    <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                      {item.displayPhone}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-700 dark:text-zinc-300">{item.reason}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="inline-flex rounded-full bg-rose-100 px-2 py-0.5 font-bold text-[10px] text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      {item.blockedCount} bloquée(s)
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-[11px] text-zinc-400">
                    {new Date(item.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="py-3.5 pl-4 pr-6 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id, item.displayPhone)}
                      title="Débloquer ce numéro"
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
