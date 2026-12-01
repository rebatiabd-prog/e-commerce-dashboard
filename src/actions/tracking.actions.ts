"use server";

import { getOrderByTrackingQuery } from "@/lib/services/order.service";
import type { OrderWithDetails } from "@/types";

export interface TrackOrderResult {
  success: boolean;
  order?: OrderWithDetails | null;
  error?: string;
}

export async function trackOrderAction(query: string): Promise<TrackOrderResult> {
  const trimmed = query.trim();

  if (!trimmed || trimmed.length < 4) {
    return {
      success: false,
      error: "Veuillez entrer un numéro de commande valide ou un numéro de téléphone.",
    };
  }

  try {
    const order = await getOrderByTrackingQuery(trimmed);

    if (!order) {
      return {
        success: false,
        error: "Aucune commande trouvée pour cette référence. Vérifiez votre numéro de commande ou de téléphone.",
      };
    }

    return {
      success: true,
      order,
    };
  } catch (error) {
    console.error("Erreur lors de la recherche de suivi de commande :", error);
    return {
      success: false,
      error: "Une erreur est survenue lors de la recherche de votre commande. Veuillez réessayer.",
    };
  }
}
