"use client";

import { useState } from "react";
import type { OrderWithDetails } from "@/types";
import { trackOrderAction } from "@/actions/tracking.actions";
import { TrackingSearchForm } from "@/components/store/tracking-search-form";
import { OrderTrackingCard } from "@/components/store/order-tracking-card";
import { AlertCircle, HelpCircle, ShieldCheck, Truck, PhoneCall } from "lucide-react";

interface OrderTrackingViewProps {
  initialQuery?: string;
  initialOrder?: OrderWithDetails | null;
}

export function OrderTrackingView({
  initialQuery = "",
  initialOrder = null,
}: OrderTrackingViewProps) {
  const [currentOrder, setCurrentOrder] = useState<OrderWithDetails | null>(initialOrder);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setErrorMessage(null);
    setIsLoading(true);

    const result = await trackOrderAction(query);
    setIsLoading(false);

    if (result.success && result.order) {
      setCurrentOrder(result.order);
      // Met à jour l'URL sans rechargement pour faciliter le partage
      const url = new URL(window.location.href);
      url.searchParams.set("query", query);
      window.history.replaceState({}, "", url.toString());
    } else {
      setCurrentOrder(null);
      setErrorMessage(
        result.error ||
          "Aucune commande trouvée. Vérifiez le numéro de commande ou le numéro de téléphone."
      );
    }
  };

  return (
    <div className="space-y-10">
      {/* Barre de recherche */}
      <TrackingSearchForm
        initialQuery={initialQuery}
        onSearch={handleSearch}
        isLoading={isLoading}
      />

      {/* Message d'erreur */}
      {errorMessage && (
        <div className="mx-auto max-w-2xl flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          <p className="font-semibold">{errorMessage}</p>
        </div>
      )}

      {/* Détails de la commande trouvée */}
      {currentOrder && <OrderTrackingCard order={currentOrder} />}
    </div>
  );
}
