"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { addToBlacklistSchema } from "@/validations/blacklist";
import {
  addToBlacklist,
  removeFromBlacklist,
} from "@/lib/services/blacklist.service";

/**
 * Ajoute un numéro de téléphone à la liste noire (Admin uniquement).
 * SÉCURITÉ NON-NÉGOCIABLE : Commence par await requireAdmin().
 */
export async function addToBlacklistAction(data: unknown) {
  try {
    await requireAdmin();

    const parsed = addToBlacklistSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Données invalides.",
      };
    }

    const created = await addToBlacklist(parsed.data);

    revalidatePath("/admin/blacklist");
    revalidatePath("/admin/orders");

    return {
      success: true,
      data: created,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur lors de l'ajout à la liste noire.",
    };
  }
}

/**
 * Retire un numéro de la liste noire (Admin uniquement).
 */
export async function removeFromBlacklistAction(id: string) {
  try {
    await requireAdmin();

    if (!id) {
      return { success: false, error: "Identifiant manquant." };
    }

    await removeFromBlacklist(id);

    revalidatePath("/admin/blacklist");
    revalidatePath("/admin/orders");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Impossible de débloquer ce numéro.",
    };
  }
}
