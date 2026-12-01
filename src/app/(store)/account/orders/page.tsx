import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerOrders } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Calendar,
  CreditCard,
  Truck,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Mes Commandes | TechZone PC Gaming",
  description: "Consultez l'historique et l'état de vos commandes passées sur TechZone.",
};

export default async function CustomerOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?from=/account/orders");
  }
  const orders = await getCustomerOrders(user.id).catch(() => []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            Payée
          </span>
        );
      case "PROCESSING":
        return (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            En préparation
          </span>
        );
      case "SHIPPED":
        return (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
            Expédiée
          </span>
        );
      case "DELIVERED":
        return (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
            Livrée
          </span>
        );
      case "CANCELLED":
        return (
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            Annulée
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            En attente
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 dark:border-zinc-800 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white sm:text-3xl">
            Mes Commandes
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Connecté en tant que <strong className="text-zinc-900 dark:text-white">{user.email}</strong>
          </p>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 self-start text-xs font-bold text-zinc-900 hover:text-zinc-600 dark:text-white dark:hover:text-zinc-300 sm:self-auto"
        >
          Découvrir les nouveautés
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Liste des Commandes */}
      {orders.length > 0 ? (
        <div className="mt-8 flex flex-col gap-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* Entête de carte commande */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 bg-zinc-50/60 p-5 text-xs dark:border-zinc-800/80 dark:bg-zinc-800/40">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <span className="text-zinc-400">Commande :</span>
                    <p className="font-mono font-bold text-zinc-900 dark:text-white">
                      {order.orderNumber}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-400">Date :</span>
                    <p className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                      {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-400">Mode :</span>
                    <p className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                      {order.paymentMethod === "CASH_ON_DELIVERY" ? (
                        <>
                          <Truck className="h-3.5 w-3.5 text-zinc-400" />
                          À la livraison
                        </>
                      ) : (
                        <>
                          <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                          Carte Stripe
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(order.status)}
                  <Link
                    href={`/track?order=${order.orderNumber}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 transition-all"
                  >
                    <Truck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Suivre</span>
                  </Link>
                  <span className="text-sm font-black text-white">
                    {formatPrice(order.totalInCents)}
                  </span>
                </div>
              </div>

              {/* Articles de la commande */}
              <div className="flex flex-col divide-y divide-zinc-100 p-5 dark:divide-zinc-800">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                          {item.productName}
                        </h4>
                        <p className="text-[11px] text-zinc-400">
                          {item.variantName} &bull; Réf: {item.sku} &bull; Quantité : {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      {formatPrice(item.totalPriceInCents)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Adresse de livraison résumée */}
              <div className="border-t border-zinc-100 bg-zinc-50/30 px-5 py-3 text-[11px] text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-800/20">
                Livré à : <strong className="text-zinc-700 dark:text-zinc-300">{order.customerName}</strong>, {order.shippingAddress}, {order.shippingPostalCode} {order.shippingCity} ({order.shippingCountry})
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* État vide */
        <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
            <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
          </div>
          <h3 className="mt-4 text-base font-bold text-zinc-900 dark:text-white">
            Vous n&apos;avez pas encore passé de commande
          </h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Vos futurs achats et le suivi de vos colis apparaîtront directement ici.
          </p>
          <div className="mt-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              Découvrir la boutique PC
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
