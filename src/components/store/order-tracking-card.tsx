"use client";

import { useState } from "react";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { formatDisplayPhone } from "@/lib/utils/phone";
import type { OrderWithDetails } from "@/types";
import { TrackingStepper } from "@/components/store/tracking-stepper";
import {
  Package,
  Truck,
  MapPin,
  Phone,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  HelpCircle,
  Clock,
} from "lucide-react";

interface OrderTrackingCardProps {
  order: OrderWithDetails;
}

export function OrderTrackingCard({ order }: OrderTrackingCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    switch (order.status) {
      case "A_CONFIRMER":
      case "PENDING":
        return {
          label: "En attente de confirmation téléphonique",
          className: "bg-amber-50 text-amber-800 border-amber-200",
        };
      case "INJOIGNABLE":
        return {
          label: "Injoignable lors du 1er appel (Nouvel appel prévu)",
          className: "bg-rose-50 text-rose-800 border-rose-200",
        };
      case "CONFIRMEE":
        return {
          label: "Commande confirmée par nos conseillers",
          className: "bg-emerald-50 text-emerald-800 border-emerald-200",
        };
      case "EN_PREPARATION":
      case "PROCESSING":
        return {
          label: "En cours de préparation & assemblage atelier",
          className: "bg-indigo-50 text-indigo-800 border-indigo-200",
        };
      case "SHIPPED":
      case "EXPEDIEE":
        return {
          label: "Colis expédié avec le transporteur",
          className: "bg-emerald-50 text-emerald-800 border-emerald-200",
        };
      case "DELIVERED":
      case "LIVREE":
      case "PAID":
        return {
          label: "Colis livré & encaissé",
          className: "bg-emerald-50 text-emerald-800 border-emerald-200",
        };
      case "CANCELLED":
        return {
          label: "Commande annulée",
          className: "bg-rose-50 text-rose-800 border-rose-200",
        };
      default:
        return {
          label: "En cours de traitement",
          className: "bg-slate-100 text-slate-800 border-slate-200",
        };
    }
  };

  const statusBadge = getStatusBadge();

  // Lien WhatsApp support client
  const whatsappMessage = encodeURIComponent(
    `Salam TechZone ! Je souhaite avoir des informations sur le suivi de ma commande ${order.orderNumber} (Destinataire : ${order.customerName}).`
  );
  const whatsappUrl = `https://wa.me/213550123456?text=${whatsappMessage}`;

  return (
    <div className="space-y-6">
      {/* Carte principale de statut et timeline */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        {/* En-tête commande */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Numéro de commande
              </span>
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                title="Copier le numéro"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? "Copié !" : "Copier"}</span>
              </button>
            </div>
            <h2 className="mt-1 font-mono text-xl sm:text-2xl font-black text-slate-900">
              {order.orderNumber}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Commandé le {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${statusBadge.className}`}
            >
              <span className="h-2 w-2 rounded-full bg-current animate-pulse" />
              {statusBadge.label}
            </span>
          </div>
        </div>

        {/* Chronologie de suivi (Stepper) */}
        <div className="pt-6">
          <TrackingStepper
            status={order.status}
            carrier={order.carrier}
            trackingNumber={order.trackingNumber}
          />
        </div>
      </div>

      {/* Grille : Transport & Livraison + Total financier COD */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Informations Colis & Transporteur */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Truck className="h-4 w-4 text-emerald-600" />
            <span>Détails de Livraison & Transport</span>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Transporteur :</span>
              <span className="font-bold text-slate-900">
                {order.carrier || "Yalidine Express"}
              </span>
            </div>

            {order.trackingNumber && (
              <div className="flex justify-between border-b border-slate-100 pb-2.5">
                <span className="text-slate-500">N° de suivi (Waybill) :</span>
                <span className="font-mono font-bold text-emerald-600">
                  {order.trackingNumber}
                </span>
              </div>
            )}

            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Mode de remise :</span>
              <span className="font-semibold text-slate-900">
                {order.deliveryType === "DESK"
                  ? "Bureau Stop Desk (Agence)"
                  : "Livraison à Domicile"}
              </span>
            </div>

            <div className="flex justify-between border-b border-slate-100 pb-2.5">
              <span className="text-slate-500">Destination :</span>
              <span className="font-semibold text-slate-900 text-right">
                {order.wilaya || order.shippingCity || "Algérie"}
                {order.commune ? ` - ${order.commune}` : ""}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-500">Téléphone de contact :</span>
              <span className="font-mono font-semibold text-slate-900">
                {formatDisplayPhone(order.customerPhone)}
              </span>
            </div>
          </div>
        </div>

        {/* Détail Financier & Montant COD à régler */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <Package className="h-4 w-4 text-emerald-600" />
            <span>Paiement à la Livraison (COD)</span>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total articles</span>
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

            <div className="flex justify-between text-slate-600">
              <span>Frais d&apos;expédition</span>
              <span className="font-semibold text-slate-900">
                {order.shippingInCents === 0 ? "Offert" : formatPrice(order.shippingInCents)}
              </span>
            </div>

            <div className="border-t border-slate-200 pt-3 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900">
                  Total à régler au livreur
                </span>
                <span className="block text-[10px] text-slate-500">
                  En espèces à la remise du colis
                </span>
              </div>
              <span className="text-xl font-black text-emerald-600">
                {formatPrice(order.totalInCents)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Articles commandés */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Articles inclus dans votre colis ({order.items.length})
        </h3>

        <div className="mt-4 divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Package className="h-6 w-6 stroke-[1.5]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    {item.productName}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {item.variantName} &bull; Quantité : <span className="font-bold text-slate-700">{item.quantity}</span>
                  </p>
                </div>
              </div>
              <div className="text-right text-xs sm:text-sm font-bold text-slate-900">
                {formatPrice(item.totalPriceInCents)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Besoin d'aide / Contact direct Call Center */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900">Une question sur votre livraison ?</h4>
            <p className="text-[11px] text-slate-600">
              Notre équipe d&apos;assistance est disponible du samedi au jeudi pour vous répondre.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Support WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
