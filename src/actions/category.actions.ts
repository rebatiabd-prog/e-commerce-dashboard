"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { categorySchema, type CategoryInput } from "@/validations/category";
import { db } from "@/lib/db";
import type { Category } from "@prisma/client";

export interface CategoryActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Server Action : Créer une catégorie.
 * Protégé par requireAdmin().
 */
export async function createCategoryAction(
  rawData: unknown
): Promise<CategoryActionResult<Category>> {
  await requireAdmin();

  const validation = categorySchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      error: "Données de catégorie invalides.",
      fieldErrors: validation.error.flatten().fieldErrors,
    };
  }

  const { name, description, imageUrl } = validation.data;
  let slug = validation.data.slug?.trim() || generateSlug(name);

  // S'assurer de l'unicité du slug
  const existing = await db.category.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  try {
    const category = await db.category.create({
      data: {
        name,
        slug,
        description: description || null,
        imageUrl: imageUrl || null,
      },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true, data: category };
  } catch (error) {
    console.error("Erreur création catégorie :", error);
    return { success: false, error: "Impossible de créer la catégorie." };
  }
}

/**
 * Server Action : Supprimer une catégorie.
 * Protégé par requireAdmin().
 */
export async function deleteCategoryAction(
  categoryId: string
): Promise<CategoryActionResult<void>> {
  await requireAdmin();

  try {
    // Vérifier si des produits sont rattachés
    const productCount = await db.product.count({
      where: { categoryId },
    });

    if (productCount > 0) {
      return {
        success: false,
        error: `Impossible de supprimer : ${productCount} produit(s) sont rattachés à cette catégorie.`,
      };
    }

    await db.category.delete({
      where: { id: categoryId },
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    revalidatePath("/products");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    console.error("Erreur suppression catégorie :", error);
    return { success: false, error: "Impossible de supprimer la catégorie." };
  }
}
