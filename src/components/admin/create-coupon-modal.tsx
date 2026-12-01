"use client";

import { useState, useTransition } from "react";
import { createCouponAction } from "@/actions/coupon.actions";
import { Plus, X, Tag, Loader2, ChevronDown } from "lucide-react";
import { DiscountType } from "@prisma/client";

export function CreateCouponModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>(DiscountType.PERCENTAGE);
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderEuros, setMinOrderEuros] = useState("");
  const [maxUses, setMaxUses] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const val = parseInt(discountValue, 10);
    if (isNaN(val) || val <= 0) {
      setError("Veuillez saisir une valeur de réduction valide.");
      return;
    }

    const minCents = minOrderEuros ? Math.round(parseFloat(minOrderEuros) * 100) : 0;
    const uses = maxUses ? parseInt(maxUses, 10) : null;

    startTransition(async () => {
      const res = await createCouponAction({
        code,
        description: description || undefined,
        discountType,
        discountValue: val,
        minOrderAmountInCents: minCents,
        maxUses: uses,
        isActive: true,
      });

      if (!res.success) {
        setError(res.error || "Impossible de créer le code promo.");
      } else {
        setIsOpen(false);
        setCode("");
        setDescription("");
        setDiscountValue("");
        setMinOrderEuros("");
        setMaxUses("");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-75 active:scale-95 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
      >
        <Plus className="h-4 w-4" />
        Nouveau code promo
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-zinc-900 dark:text-white" />
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Créer un code promotionnel
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Code promo *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: SOLDES20"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs font-mono uppercase text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Type *</label>
                  <div className="relative mt-1">
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                      className="w-full appearance-none cursor-pointer rounded-xl border border-zinc-200 bg-white py-2.5 pl-3 pr-8 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]"
                    >
                      <option value="PERCENTAGE">Pourcentage (%)</option>
                      <option value="FIXED_AMOUNT">Montant Fixe (DA)</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Valeur * {discountType === "PERCENTAGE" ? "(%)" : "(en centimes)"}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder={discountType === "PERCENTAGE" ? "ex: 15" : "ex: 200000 (=2000 DA)"}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Montant min (DA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Optionnel"
                    value={minOrderEuros}
                    onChange={(e) => setMinOrderEuros(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Utilisations max</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Illimité"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Description</label>
                <input
                  type="text"
                  placeholder="ex: -10% pour les nouveaux clients"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all active:scale-95 disabled:opacity-60 dark:bg-white dark:text-zinc-900"
                >
                  {isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
