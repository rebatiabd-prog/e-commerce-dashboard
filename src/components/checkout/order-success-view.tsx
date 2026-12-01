"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart.store";
import { formatPrice } from "@/lib/utils";
import type { OrderWithDetails } from "@/types";
import { CheckCircle2, Package, ArrowRight, Truck, ShieldCheck } from "lucide-react";

interface OrderSuccessViewProps {
  order: OrderWithDetails;
}

export function OrderSuccessView({ order }: OrderSuccessViewProps) {
  const { clearCart } = useCartStore();

  // Vidage automatique et immédiat du panier après validation de la commande
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  const isPaid = order.status === "PAID";
  const isCashOnDelivery = order.paymentMethod === "CASH_ON_DELIVERY";

  return (
    <div className="mx-auto max-w-3xl">
      {/* En-tête de Succès */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-xs sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-10 w-10 stroke-[1.8]" />
        </div>

        <h1 className="mt-6 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          Merci pour votre commande !
        </h1>

        <p className="mt-2 text-xs text-slate-500">
          Un email de confirmation contenant votre récapitulatif a été envoyé à{" "}
          <strong className="text-slate-900">{order.customerEmail}</strong>.
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800">
          <span>Numéro de commande :</span>
          <span className="font-mono text-emerald-600">{order.orderNumber}</span>
        </div>

        {/* Badge d'état du paiement */}
        <div className="mt-4 flex justify-center">
          {isPaid ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Paiement validé par carte bancaire (Stripe)
            </span>
          ) : isCashOnDelivery ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-700">
              <Truck className="h-3.5 w-3.5" />
              Commande en cours de préparation • Paiement à la livraison ({formatPrice(order.totalInCents)})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3.5 py-1 text-xs font-semibold text-slate-700">
              En cours de traitement
            </span>
          )}
        </div>
      </div>

      {/* Détails de la Commande */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {/* Adresse de Livraison */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Adresse de livraison
          </h3>
          <div className="mt-3 text-xs leading-relaxed text-slate-700">
            <p className="font-bold text-slate-900">{order.customerName}</p>
            <p>{order.shippingAddress}</p>
            <p>
              {order.shippingPostalCode} {order.shippingCity}
            </p>
            <p>{order.shippingCountry}</p>
          </div>
        </div>

        {/* Détail Financier */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Récapitulatif financier
          </h3>
          <div className="mt-3 flex flex-col gap-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Sous-total</span>
              <span className="font-semibold text-slate-900">
                {formatPrice(order.subtotalInCents)}
              </span>
            </div>
            {order.discountInCents > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Remise appliquée</span>
                <span className="font-semibold">-{formatPrice(order.discountInCents)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Frais d&apos;expédition</span>
              <span className="font-semibold text-slate-900">
                {order.shippingInCents === 0 ? "Offert" : formatPrice(order.shippingInCents)}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-slate-100 pt-2 text-sm font-bold text-slate-900">
              <span>Total</span>
              <span className="text-base font-black text-emerald-600">{formatPrice(order.totalInCents)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Liste des Articles Commandés */}
      <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Articles commandés ({order.items.length})
        </h3>
        <div className="mt-4 flex flex-col divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {item.productName}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {item.variantName} &bull; Qté: {item.quantity}
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-emerald-600">
                {formatPrice(item.totalPriceInCents)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Boutons d'Action */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={`/track?order=${order.orderNumber}`}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <Truck className="h-4 w-4" />
          Suivre mon colis en direct
        </Link>
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
        >
          Voir mes commandes
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
        >
          Continuer mes achats
        </Link>
      </div>
    </div>
  );
}
