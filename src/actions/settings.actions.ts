"use server";

import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  updateStoreSettingsSchema,
  type UpdateStoreSettingsInput,
} from "@/validations/settings";
import {
  updateStoreSettings,
  type StoreSettingsData,
} from "@/lib/services/settings.service";

export type UpdateSettingsResult =
  | { success: true; data: StoreSettingsData }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

/**
 * Server Action : Met à jour les informations et l'identité de l'entreprise (nom, photo/logo, etc.).
 * SÉCURITÉ ADMIN NON-NÉGOCIABLE : Commence obligatoirement par await requireAdmin().
 */
export async function updateStoreSettingsAction(
  raw: UpdateStoreSettingsInput
): Promise<UpdateSettingsResult> {
  // Règle d'or #2 : Sécurité admin stricte
  await requireAdmin();

  const parsed = updateStoreSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstError = parsed.error.issues[0]?.message || "Données invalides.";
    return { success: false, error: firstError, fieldErrors };
  }

  try {
    const updated = await updateStoreSettings(parsed.data);

    // Revalidation globale pour propager immédiatement le nouveau nom et logo sur tout le site
    revalidatePath("/", "layout");
    revalidatePath("/admin", "layout");
    revalidatePath("/admin/settings");

    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur updateStoreSettingsAction:", error);
    return {
      success: false,
      error: "Impossible d'enregistrer les paramètres de l'entreprise.",
    };
  }
}
