"use server";

import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { DiscountType } from "@prisma/client";
import { z } from "zod";

const createCouponSchema = z.object({
  code: z
    .string()
    .min(3, "Le code doit contenir au moins 3 caractères.")
    .max(20, "Le code ne peut excéder 20 caractères.")
    .transform((val) => val.trim().toUpperCase()),
  description: z.string().optional(),
  discountType: z.enum([DiscountType.PERCENTAGE, DiscountType.FIXED_AMOUNT]),
  discountValue: z.number().int().positive("La valeur doit être strictement positive."),
  minOrderAmountInCents: z.number().int().nonnegative().optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;

/**
 * Active / désactive un code promotionnel.
 * SÉCURITÉ ADMIN NON-NÉGOCIABLE : Commence par await requireAdmin().
 */
export async function toggleCouponActiveAction(couponId: string) {
  await requireAdmin();

  if (!couponId) {
    return { success: false, error: "Identifiant manquant." };
  }

  try {
    const existing = await db.coupon.findUnique({ where: { id: couponId } });
    if (!existing) {
      return { success: false, error: "Code promo introuvable." };
    }

    const updated = await db.coupon.update({
      where: { id: couponId },
      data: { isActive: !existing.isActive },
    });

    revalidatePath("/admin/coupons");
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur toggleCouponActiveAction:", error);
    return { success: false, error: "Impossible de modifier l'état du code promo." };
  }
}

/**
 * Crée un nouveau code promotionnel.
 * SÉCURITÉ ADMIN NON-NÉGOCIABLE : Commence par await requireAdmin().
 */
export async function createCouponAction(raw: CreateCouponInput) {
  await requireAdmin();

  const parsed = createCouponSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Données invalides." };
  }

  try {
    const existing = await db.coupon.findUnique({ where: { code: parsed.data.code } });
    if (existing) {
      return { success: false, error: "Ce code promo existe déjà." };
    }

    const coupon = await db.coupon.create({
      data: {
        code: parsed.data.code,
        description: parsed.data.description || null,
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        minOrderAmountInCents: parsed.data.minOrderAmountInCents || 0,
        maxUses: parsed.data.maxUses || null,
        isActive: parsed.data.isActive,
      },
    });

    revalidatePath("/admin/coupons");
    revalidatePath("/admin");
    return { success: true, data: coupon };
  } catch (error) {
    console.error("Erreur createCouponAction:", error);
    return { success: false, error: "Impossible de créer le code promo." };
  }
}
