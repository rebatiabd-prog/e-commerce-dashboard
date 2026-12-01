import { db } from "@/lib/db";
import { ALGERIA_WILAYAS } from "@/lib/data/algeria-wilayas";
import type { UpdateWilayaShippingInput } from "@/validations/shipping";

export interface WilayaShippingData {
  id: number;
  code: string;
  name: string;
  homePriceInCents: number;
  deskPriceInCents: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Récupère les 58 Wilayas et leurs tarifs de livraison.
 * Initialise automatiquement la table avec les tarifs par défaut si elle est vide.
 */
export async function getWilayasShipping(): Promise<WilayaShippingData[]> {
  try {
    if (!db.wilayaShipping) {
      return ALGERIA_WILAYAS.map((w) => ({
        ...w,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
    }

    const count = await db.wilayaShipping.count();

    if (count === 0) {
      // Seed automatique des 58 Wilayas
      await db.wilayaShipping.createMany({
        data: ALGERIA_WILAYAS.map((w) => ({
          id: w.id,
          code: w.code,
          name: w.name,
          homePriceInCents: w.homePriceInCents,
          deskPriceInCents: w.deskPriceInCents,
          isActive: true,
        })),
        skipDuplicates: true,
      });
    }

    return await db.wilayaShipping.findMany({
      orderBy: { id: "asc" },
    });
  } catch (error) {
    console.error("Erreur récupération Wilayas:", error);
    return ALGERIA_WILAYAS.map((w) => ({
      ...w,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
}

/**
 * Récupère le tarif d'une wilaya spécifique par son code (ex: "16").
 */
export async function getWilayaByCode(code: string): Promise<WilayaShippingData | null> {
  const paddedCode = code.padStart(2, "0");

  if (!db.wilayaShipping) {
    const fallback = ALGERIA_WILAYAS.find((w) => w.code === paddedCode);
    return fallback ? { ...fallback, isActive: true, createdAt: new Date(), updatedAt: new Date() } : null;
  }

  const wilaya = await db.wilayaShipping.findUnique({
    where: { code: paddedCode },
  });

  if (!wilaya) {
    const fallback = ALGERIA_WILAYAS.find((w) => w.code === paddedCode);
    if (fallback) {
      return {
        ...fallback,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
  }

  return wilaya;
}

/**
 * Met à jour les tarifs d'une Wilaya.
 */
export async function updateWilayaShipping(
  input: UpdateWilayaShippingInput
): Promise<WilayaShippingData> {
  return await db.wilayaShipping.update({
    where: { id: input.id },
    data: {
      homePriceInCents: input.homePriceInCents,
      deskPriceInCents: input.deskPriceInCents,
      isActive: input.isActive,
    },
  });
}
