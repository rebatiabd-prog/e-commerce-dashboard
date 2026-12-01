"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { updateWilayaShippingSchema } from "@/validations/shipping";
import { updateWilayaShipping } from "@/lib/services/shipping.service";
import type { WilayaShippingData } from "@/lib/services/shipping.service";

export type ShippingActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Server Action pour mettre à jour les tarifs de livraison d'une Wilaya.
 * Protégée strictement par `await requireAdmin()`.
 */
export async function updateWilayaShippingAction(
  data: unknown
): Promise<ShippingActionResult<WilayaShippingData>> {
  try {
    await requireAdmin();

    const parsed = updateWilayaShippingSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Données invalides.",
      };
    }

    const updated = await updateWilayaShipping(parsed.data);

    revalidatePath("/admin/shipping");
    revalidatePath("/checkout");

    return {
      success: true,
      data: updated,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de la mise à jour des frais de livraison.",
    };
  }
}
