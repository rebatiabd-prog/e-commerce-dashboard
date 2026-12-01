import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { CouponToggle } from "@/components/admin/coupon-toggle";
import { CreateCouponModal } from "@/components/admin/create-coupon-modal";
import { Tag, Percent, DollarSign } from "lucide-react";
import { DiscountType } from "@prisma/client";

export const metadata: Metadata = {
  title: "Codes Promo | Administration",
};

export default async function AdminCouponsPage() {
  const coupons = await db.coupon.findMany({
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  const activeCount = coupons.filter((c) => c.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Codes Promotionnels
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            {coupons.length} code(s) configuré(s) — {activeCount} actif(s) sur la boutique
          </p>
        </div>
        <CreateCouponModal />
      </div>

      {/* Table des Coupons */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        {coupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Tag className="h-10 w-10 text-zinc-300 dark:text-zinc-600" />
            <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
              Aucun code promotionnel
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Créez votre premier code de réduction pour booster vos ventes.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/75 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider dark:border-zinc-800 dark:bg-zinc-800/50">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Réduction</th>
                <th className="px-5 py-3.5">Montant Min.</th>
                <th className="px-5 py-3.5">Utilisations</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5 text-right">Actif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40">
                  <td className="px-5 py-3.5">
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">
                      {coupon.code}
                    </span>
                    <p className="text-[11px] text-zinc-400">
                      Créé le {new Date(coupon.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    {coupon.discountType === DiscountType.PERCENTAGE ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <Percent className="h-3 w-3" />
                        -{coupon.discountValue}%
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                        <DollarSign className="h-3 w-3" />
                        -{formatPrice(coupon.discountValue)}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    {coupon.minOrderAmountInCents > 0 ? (
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        Dès {formatPrice(coupon.minOrderAmountInCents)}
                      </span>
                    ) : (
                      <span className="text-zinc-400">Sans minimum</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {coupon.usedCount}
                    </span>
                    <span className="text-zinc-400">
                      {coupon.maxUses !== null ? ` / ${coupon.maxUses}` : " (illimité)"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-300">
                    {coupon.description || "—"}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <CouponToggle couponId={coupon.id} initialActive={coupon.isActive} />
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
