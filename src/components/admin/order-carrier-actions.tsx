"use client";

import { useState, useTransition } from "react";
import { shipOrderWithCarrierAction } from "@/actions/carrier.actions";
import { addToBlacklistAction } from "@/actions/blacklist.actions";
import type { OrderStatus } from "@prisma/client";
import {
  Truck,
  Printer,
  ShieldAlert,
  Loader2,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

interface OrderCarrierActionsProps {
  orderId: string;
  orderNumber: string;
  customerPhone: string;
  status: OrderStatus;
  carrier?: string | null;
  trackingNumber?: string | null;
  isBlacklisted?: boolean;
}

export function OrderCarrierActions({
  orderId,
  customerPhone,
  status,
  carrier,
  trackingNumber,
  isBlacklisted,
}: OrderCarrierActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleShip = (carrierName: string) => {
    startTransition(async () => {
      await shipOrderWithCarrierAction(orderId, carrierName);
    });
  };

  const handleBlacklist = () => {
    const reason = prompt(
      `Motif du blocage pour le numéro ${customerPhone} :`,
      "Refus de colis / Injoignable après expédition"
    );
    if (!reason) return;

    startTransition(async () => {
      await addToBlacklistAction({
        phone: customerPhone,
        reason,
      });
    });
  };

  const isShipped = status === "EXPEDIEE" || status === "SHIPPED";

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {/* Si expédié : Bouton Impression Bordereau (Waybill) */}
      {isShipped && (
        <Link
          href={`/admin/orders/${orderId}/waybill`}
          target="_blank"
          title="Imprimer le bordereau thermique Yalidine / ZR"
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-800 shadow-2xs hover:bg-zinc-50 active:scale-95 transition-all dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
        >
          <Printer className="h-3 w-3 text-zinc-500" />
          <span>Bordereau</span>
        </Link>
      )}

      {/* Si confirmé ou en préparation : Bouton Expédier Yalidine */}
      {!isShipped && status !== "LIVREE" && status !== "DELIVERED" && status !== "CANCELLED" && (
        <button
          type="button"
          onClick={() => handleShip("YALIDINE")}
          disabled={isPending}
          title="Créer le colis Yalidine Express et générer le numéro de suivi"
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-indigo-700 active:scale-95 disabled:opacity-50 transition-all"
        >
          {isPending ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Truck className="h-3 w-3" />
          )}
          <span>Expédier (Yalidine)</span>
        </button>
      )}

      {/* Raccourci Blacklist */}
      {customerPhone && !isBlacklisted && (
        <button
          type="button"
          onClick={handleBlacklist}
          disabled={isPending}
          title="Ajouter ce numéro à la liste noire (Anti-fraude)"
          className="inline-flex items-center gap-1 rounded-lg border border-transparent p-1 text-zinc-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors dark:hover:bg-red-950/40"
        >
          <ShieldAlert className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
