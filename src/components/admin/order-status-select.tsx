"use client";

import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus } from "@prisma/client";
import { ChevronDown, Loader2 } from "lucide-react";

interface OrderStatusSelectProps {
  orderId: string;
  initialStatus: OrderStatus;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  A_CONFIRMER: {
    label: "À confirmer (Appel)",
    bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  INJOIGNABLE: {
    label: "Injoignable",
    bg: "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900/50",
    text: "text-orange-700 dark:text-orange-400",
    dot: "bg-orange-500",
  },
  CONFIRMEE: {
    label: "Confirmée",
    bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  EN_PREPARATION: {
    label: "En préparation",
    bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  PROCESSING: {
    label: "En préparation",
    bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50",
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-500",
  },
  EXPEDIEE: {
    label: "Expédiée (Yalidine/ZR)",
    bg: "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/50",
    text: "text-indigo-700 dark:text-indigo-400",
    dot: "bg-indigo-500",
  },
  SHIPPED: {
    label: "Expédiée",
    bg: "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50",
    text: "text-purple-700 dark:text-purple-400",
    dot: "bg-purple-500",
  },
  LIVREE: {
    label: "Livrée & Encaissée",
    bg: "bg-emerald-100 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-800",
    text: "text-emerald-800 dark:text-emerald-300",
    dot: "bg-emerald-600",
  },
  DELIVERED: {
    label: "Livrée",
    bg: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
    text: "text-zinc-800 dark:text-zinc-200",
    dot: "bg-zinc-500",
  },
  RETOURNEE: {
    label: "Retournée (Échec)",
    bg: "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-500",
  },
  CANCELLED: {
    label: "Annulée",
    bg: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
    text: "text-zinc-700 dark:text-zinc-300",
    dot: "bg-zinc-400",
  },
  REFUNDED: {
    label: "Remboursée",
    bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50",
    text: "text-rose-700 dark:text-rose-400",
    dot: "bg-rose-500",
  },
  PENDING: {
    label: "En attente",
    bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50",
    text: "text-amber-700 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  PAID: {
    label: "Payée en ligne",
    bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
};

export function OrderStatusSelect({ orderId, initialStatus }: OrderStatusSelectProps) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [isPending, startTransition] = useTransition();

  const handleChange = (newStatus: OrderStatus) => {
    setStatus(newStatus);
    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, newStatus);
      if (!res.success) {
        setStatus(initialStatus); // Rollback en cas d'erreur
      }
    });
  };

  const current = statusConfig[status] || statusConfig.PENDING;

  return (
    <div className="relative inline-flex items-center">
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${current.bg} ${current.text}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${current.dot} ${isPending ? "animate-ping" : ""}`} />
        <select
          value={status}
          onChange={(e) => handleChange(e.target.value as OrderStatus)}
          disabled={isPending}
          className="appearance-none cursor-pointer bg-transparent pr-4 text-[11px] font-semibold focus:outline-none [color-scheme:light] dark:[color-scheme:dark]"
        >
          <optgroup label="Cycle COD Algérie">
            <option value="A_CONFIRMER">À confirmer (Appel)</option>
            <option value="INJOIGNABLE">Injoignable</option>
            <option value="CONFIRMEE">Confirmée</option>
            <option value="EN_PREPARATION">En préparation</option>
            <option value="EXPEDIEE">Expédiée (Yalidine/ZR)</option>
            <option value="LIVREE">Livrée & Encaissée</option>
            <option value="RETOURNEE">Retournée (Échec)</option>
            <option value="CANCELLED">Annulée</option>
          </optgroup>
          <optgroup label="Standards / Carte">
            <option value="PENDING">En attente</option>
            <option value="PAID">Payée en ligne</option>
            <option value="REFUNDED">Remboursée</option>
          </optgroup>
        </select>
        {isPending ? (
          <Loader2 className="pointer-events-none absolute right-2 h-3 w-3 animate-spin text-current" />
        ) : (
          <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 opacity-60" />
        )}
      </div>
    </div>
  );
}
