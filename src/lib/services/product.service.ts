import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";
import type { ProductInput } from "@/validations/product";
import type { ProductWithDetails } from "@/types";
import { Prisma } from "@prisma/client";

export interface GetProductsFilter {
  categoryId?: string;
  categorySlug?: string;
  search?: string;
  minPriceInCents?: number;
  maxPriceInCents?: number;
  sortBy?: "price_asc" | "price_desc" | "newest";
}

/**
 * Récupère les produits publiés avec leurs déclinaisons et leur catégorie.
 */
export async function getPublishedProducts(
  filter?: GetProductsFilter
): Promise<ProductWithDetails[]> {
  const whereClause: Prisma.ProductWhereInput = {
    isPublished: true,
  };

  if (filter?.categorySlug && filter.categorySlug !== "all") {
    whereClause.category = { slug: filter.categorySlug };
  } else if (filter?.categoryId) {
    whereClause.categoryId = filter.categoryId;
  }

  if (filter?.search) {
    whereClause.OR = [
      { name: { contains: filter.search, mode: "insensitive" } },
      { description: { contains: filter.search, mode: "insensitive" } },
    ];
  }

  if (filter?.minPriceInCents !== undefined || filter?.maxPriceInCents !== undefined) {
    whereClause.basePriceInCents = {};
    if (filter.minPriceInCents !== undefined) {
      whereClause.basePriceInCents.gte = filter.minPriceInCents;
    }
    if (filter.maxPriceInCents !== undefined) {
      whereClause.basePriceInCents.lte = filter.maxPriceInCents;
    }
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = {
    createdAt: "desc",
  };

  if (filter?.sortBy === "price_asc") {
    orderBy = { basePriceInCents: "asc" };
  } else if (filter?.sortBy === "price_desc") {
    orderBy = { basePriceInCents: "desc" };
  }

  return await db.product.findMany({
    where: whereClause,
    include: {
      category: true,
      variants: {
        where: { isAvailable: true },
        orderBy: { priceInCents: "asc" },
      },
    },
    orderBy,
  });
}

/**
 * Récupère un produit par son slug unique avec toutes ses variantes.
 */
export async function getProductBySlug(slug: string): Promise<ProductWithDetails | null> {
  return await db.product.findUnique({
    where: { slug },
    include: {
      category: true,
      variants: {
        where: { isAvailable: true },
        orderBy: { priceInCents: "asc" },
      },
    },
  });
}

/**
 * Récupère un produit par son ID unique avec toutes ses variantes.
 */
export async function getProductById(id: string): Promise<ProductWithDetails | null> {
  return await db.product.findUnique({
    where: { id },
    include: {
      category: true,
      variants: {
        orderBy: { priceInCents: "asc" },
      },
    },
  });
}

/**
 * Création d'un produit et de ses variantes (Section Admin).
 */
export async function createProduct(input: ProductInput): Promise<ProductWithDetails> {
  const generatedSlug = input.slug ? slugify(input.slug) : slugify(input.name);

  return await db.product.create({
    data: {
      name: input.name,
      slug: generatedSlug,
      description: input.description,
      images: input.images,
      basePriceInCents: input.basePriceInCents,
      categoryId: input.categoryId,
      isPublished: input.isPublished,
      variants: {
        create: input.variants.map((v) => ({
          name: v.name,
          sku: v.sku,
          size: v.size ?? null,
          color: v.color ?? null,
          colorHex: v.colorHex ?? null,
          priceInCents: v.priceInCents,
          stock: v.stock,
          images: v.images,
          isAvailable: v.isAvailable,
        })),
      },
    },
    include: {
      category: true,
      variants: true,
    },
  });
}

/**
 * Mise à jour complète d'un produit et de ses variantes (Section Admin).
 * Met à jour les variantes existantes et insère les nouvelles sous transaction.
 */
export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<ProductWithDetails> {
  const generatedSlug = input.slug ? slugify(input.slug) : slugify(input.name);

  return await db.$transaction(async (tx) => {
    // 1. Mise à jour des informations de base du produit
    await tx.product.update({
      where: { id },
      data: {
        name: input.name,
        slug: generatedSlug,
        description: input.description,
        images: input.images,
        basePriceInCents: input.basePriceInCents,
        categoryId: input.categoryId,
        isPublished: input.isPublished,
      },
    });

    // 2. Gestion des variantes existantes vs nouvelles
    const existingVariants = await tx.productVariant.findMany({
      where: { productId: id },
    });
    const existingVariantIds = new Set(existingVariants.map((v) => v.id));
    const incomingVariantIds = new Set(
      input.variants.map((v) => v.id).filter(Boolean) as string[]
    );

    // Variantes à désactiver (retirées du formulaire) pour ne pas casser les commandes
    const variantsToDeactivate = existingVariants.filter(
      (v) => !incomingVariantIds.has(v.id)
    );
    for (const v of variantsToDeactivate) {
      await tx.productVariant.update({
        where: { id: v.id },
        data: { isAvailable: false },
      });
    }

    // Variantes à mettre à jour ou créer
    for (const v of input.variants) {
      if (v.id && existingVariantIds.has(v.id)) {
        await tx.productVariant.update({
          where: { id: v.id },
          data: {
            name: v.name,
            sku: v.sku,
            size: v.size ?? null,
            color: v.color ?? null,
            colorHex: v.colorHex ?? null,
            priceInCents: v.priceInCents,
            stock: v.stock,
            images: v.images,
            isAvailable: v.isAvailable,
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId: id,
            name: v.name,
            sku: v.sku,
            size: v.size ?? null,
            color: v.color ?? null,
            colorHex: v.colorHex ?? null,
            priceInCents: v.priceInCents,
            stock: v.stock,
            images: v.images,
            isAvailable: v.isAvailable,
          },
        });
      }
    }

    const updatedProduct = await tx.product.findUniqueOrThrow({
      where: { id },
      include: {
        category: true,
        variants: {
          orderBy: { priceInCents: "asc" },
        },
      },
    });

    return updatedProduct;
  });
}
