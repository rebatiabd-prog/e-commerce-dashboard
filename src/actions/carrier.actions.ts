"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createCarrierShipment } from "@/lib/services/carrier.service";

/**
 * Server Action pour expédier une commande avec Yalidine ou ZR Express.
 * SÉCURITÉ ADMIN NON-NÉGOCIABLE : Commence par await requireAdmin().
 */
export async function shipOrderWithCarrierAction(
  orderId: string,
  carrierName: string = "YALIDINE"
) {
  try {
    await requireAdmin();

    if (!orderId) {
      return { success: false, error: "Identifiant de commande manquant." };
    }

    const result = await createCarrierShipment(orderId, carrierName);

    revalidatePath("/admin/orders");
    revalidatePath("/admin");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de la création du colis transporteur.",
    };
  }
}
