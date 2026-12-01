import { db } from "@/lib/db";
import type { Category } from "@prisma/client";
import type { CategoryWithCount } from "@/types";

export type { CategoryWithCount };

/**
 * Récupère toutes les catégories avec le nombre de produits publiés associés.
 */
export async function getAllCategories(): Promise<CategoryWithCount[]> {
  return await db.category.findMany({
    include: {
      _count: {
        select: {
          products: {
            where: { isPublished: true },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

/**
 * Récupère une catégorie par son slug.
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return await db.category.findUnique({
    where: { slug },
  });
}
