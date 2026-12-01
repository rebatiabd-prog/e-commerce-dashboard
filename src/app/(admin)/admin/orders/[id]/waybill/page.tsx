import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { formatDisplayPhone } from "@/lib/utils/phone";
import { Truck, ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PrintButton } from "@/components/admin/print-button";

export const metadata: Metadata = {
  title: "Bordereau d'expédition (Waybill)",
};

interface WaybillPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderWaybillPage({ params }: WaybillPageProps) {
  const { id } = await params;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });

  if (!order) {
    notFound();
  }

  const carrier = order.carrier || "YALIDINE EXPRESS";
  const trackingNumber = order.trackingNumber || `YAL-DZ-${order.id.slice(-6).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-zinc-100 p-4 text-zinc-900 print:bg-white print:p-0">
      {/* Barre d'outils (invisible à l'impression) */}
      <div className="mx-auto mb-6 flex max-w-[500px] items-center justify-between print:hidden">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour aux commandes
        </Link>
        <PrintButton />
      </div>

      {/* Étiquette Thermique Standard (Format A6 / 10x15 cm) */}
      <div className="mx-auto max-w-[500px] rounded-2xl border-2 border-black bg-white p-6 shadow-xl print:m-0 print:w-full print:max-w-none print:rounded-none print:border-black print:shadow-none">
        {/* Entête Transporteur */}
        <div className="flex items-center justify-between border-b-2 border-black pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-black text-white">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-black text-base uppercase tracking-wider">
                {carrier.replace("_", " ")}
              </span>
              <span className="block text-[10px] font-bold text-zinc-600">
                COLIS STANDARD COD &bull; LIVRAISON EXPRESS
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="block font-mono text-[11px] font-bold">
              {new Date().toLocaleDateString("fr-FR")}
            </span>
            <span className="inline-block rounded-md bg-black px-2 py-0.5 font-bold text-[10px] text-white">
              {order.deliveryType === "DESK" ? "STOP DESK (BUREAU)" : "LIVRAISON À DOMICILE"}
            </span>
          </div>
        </div>

        {/* Code-barres simulé & Tracking */}
        <div className="my-4 border-b-2 border-dashed border-zinc-300 pb-4 text-center">
          {/* Faux Code-barres SVG haute lisibilité */}
          <div className="mx-auto flex h-14 w-full max-w-[360px] items-center justify-center gap-[3px] bg-white py-1">
            {[4, 2, 5, 1, 3, 6, 2, 4, 1, 5, 3, 2, 6, 1, 4, 3, 2, 5, 1, 4, 2, 6, 3, 1, 5, 2, 4, 3, 6, 2, 1, 5, 4, 2].map(
              (w, i) => (
                <div
                  key={i}
                  className="h-full bg-black"
                  style={{ width: `${w}px` }}
                />
              )
            )}
          </div>
          <p className="mt-1 font-mono text-sm font-black tracking-widest text-zinc-900">
            *{trackingNumber}*
          </p>
        </div>

        {/* Bloc Montant à Encaisser (Cash on Delivery) */}
        <div className="mb-4 rounded-xl border-2 border-black bg-zinc-50 p-3 text-center print:bg-zinc-100">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            MONTANT CASH-ON-DELIVERY À ENCAISSER
          </span>
          <span className="mt-0.5 block font-black text-2xl text-black">
            {formatPrice(order.totalInCents)}
          </span>
          <span className="text-[10px] font-bold text-zinc-500">
            {order.paymentMethod === "CASH_ON_DELIVERY"
              ? "Paiement en espèces à la livraison"
              : "Payé en ligne"}
          </span>
        </div>

        {/* Grille Expéditeur / Destinataire */}
        <div className="grid grid-cols-2 gap-4 border-b-2 border-black pb-4 text-xs">
          {/* Expéditeur */}
          <div className="border-r border-zinc-200 pr-3">
            <span className="block font-bold text-[10px] uppercase text-zinc-500">
              EXPÉDITEUR
            </span>
            <p className="mt-1 font-bold text-zinc-900">TechZone Informatique & Gaming</p>
            <p className="text-[11px] text-zinc-600">Wilaya: 16 - Alger</p>
            <p className="text-[11px] text-zinc-600">Tél: 0550 12 34 56</p>
          </div>

          {/* Destinataire */}
          <div className="pl-1">
            <span className="block font-bold text-[10px] uppercase text-zinc-500">
              DESTINATAIRE
            </span>
            <p className="mt-1 font-black text-sm text-zinc-900">{order.customerName}</p>
            <p className="font-mono font-bold text-xs text-black">
              📞 {formatDisplayPhone(order.customerPhone)}
            </p>
            <p className="mt-1 font-bold text-zinc-800">
              Wilaya : {order.wilaya || order.shippingCity || "Alger"}
            </p>
            {order.commune && (
              <p className="text-zinc-700">Commune : {order.commune}</p>
            )}
            <p className="mt-1 text-[11px] leading-tight text-zinc-600">
              {order.shippingAddress}
            </p>
          </div>
        </div>

        {/* Contenu du colis */}
        <div className="pt-3 text-[11px]">
          <span className="block font-bold text-[10px] uppercase text-zinc-500">
            CONTENU ({order.items.length} article(s))
          </span>
          <p className="mt-0.5 text-zinc-700">
            {order.items.map((it) => `${it.productName} (${it.variantName}) x${it.quantity}`).join(", ")}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-2 text-[10px] text-zinc-500">
            <span>Réf: {order.orderNumber}</span>
            <span className="font-semibold text-black">
              Vérification autorisée avant paiement
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
