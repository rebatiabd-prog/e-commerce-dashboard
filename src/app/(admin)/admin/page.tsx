import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Package, ShoppingCart, Tag, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Tableau de Bord | Administration",
};

export default async function AdminDashboardPage() {
  // Récupération des compteurs
  const [productsCount, ordersCount, couponsCount] = await Promise.all([
    db.product.count({ where: { isPublished: true } }).catch(() => 0),
    db.order.count().catch(() => 0),
    db.coupon.count({ where: { isActive: true } }).catch(() => 0),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Supervision de l&apos;activité, du catalogue et des commandes.
        </p>
      </div>

      {/* Cartes KPI */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Produits Actifs
            </span>
            <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
              <Package className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-zinc-900 dark:text-white">
              {productsCount}
            </span>
            <Link
              href="/admin/products"
              prefetch={true}
              className="flex items-center gap-1 text-xs font-semibold text-zinc-900 transition-all active:scale-95 hover:underline dark:text-white"
            >
              Gérer <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Commandes Totales
            </span>
            <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
              <ShoppingCart className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-zinc-900 dark:text-white">
              {ordersCount}
            </span>
            <Link
              href="/admin/orders"
              prefetch={true}
              className="flex items-center gap-1 text-xs font-semibold text-zinc-900 transition-all active:scale-95 hover:underline dark:text-white"
            >
              Voir <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
              Codes Promo Actifs
            </span>
            <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
              <Tag className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-zinc-900 dark:text-white">
              {couponsCount}
            </span>
            <Link
              href="/admin/coupons"
              prefetch={true}
              className="flex items-center gap-1 text-xs font-semibold text-zinc-900 transition-all active:scale-95 hover:underline dark:text-white"
            >
              Gérer <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
