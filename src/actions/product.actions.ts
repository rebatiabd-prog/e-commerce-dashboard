"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { productSchema } from "@/validations/product";
import { createProduct, updateProduct } from "@/lib/services/product.service";
import { db } from "@/lib/db";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Server Action : Création d'un produit avec variantes (Section Admin).
 * RÈGLE NON-NÉGOCIABLE : Commence obligatoirement par `await requireAdmin()`.
 */
export async function createProductAction(
  rawData: unknown
): Promise<ActionResult> {
  await requireAdmin();

  const validation = productSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: "Données de produit invalides.",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(validation.data);
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { success: true, data: product };
  } catch (error) {
    console.error("Erreur lors de la création du produit :", error);
    return { success: false, error: "Impossible de créer le produit." };
  }
}

/**
 * Server Action : Mise à jour d'un produit et de ses variantes (Section Admin).
 * RÈGLE NON-NÉGOCIABLE : Commence obligatoirement par `await requireAdmin()`.
 */
export async function updateProductAction(
  productId: string,
  rawData: unknown
): Promise<ActionResult> {
  await requireAdmin();

  if (!productId) {
    return { success: false, error: "Identifiant produit requis." };
  }

  const validation = productSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: "Données de produit invalides.",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await updateProduct(productId, validation.data);
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePath("/products");
    revalidatePath(`/products/${updated.slug}`);
    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur lors de la mise à jour du produit :", error);
    return { success: false, error: "Impossible de mettre à jour le produit." };
  }
}

/**
 * Server Action : Archive un produit (`isPublished: false`) SANS le supprimer
 * de la base afin de préserver l'intégrité de l'historique des commandes.
 */
export async function archiveProductAction(productId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!productId) {
    return { success: false, error: "Identifiant produit manquant." };
  }

  try {
    const updated = await db.product.update({
      where: { id: productId },
      data: { isPublished: false },
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur lors de l'archivage du produit :", error);
    return { success: false, error: "Impossible d'archiver ce produit." };
  }
}

/**
 * Server Action : Réactive un produit archivé.
 */
export async function unarchiveProductAction(productId: string): Promise<ActionResult> {
  await requireAdmin();

  if (!productId) {
    return { success: false, error: "Identifiant produit manquant." };
  }

  try {
    const updated = await db.product.update({
      where: { id: productId },
      data: { isPublished: true },
    });

    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur lors de la réactivation du produit :", error);
    return { success: false, error: "Impossible de réactiver ce produit." };
  }
}
