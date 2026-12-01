import { db } from "@/lib/db";
import { calculateDiscountAmount } from "@/lib/utils";
import type { ValidatedCouponResult } from "@/types";
import { Prisma } from "@prisma/client";

export class CouponValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CouponValidationError";
  }
}

/**
 * Valide un code promo contre les règles métier et calcule la remise en centimes.
 */
export async function validateCoupon(
  code: string,
  subtotalInCents: number
): Promise<ValidatedCouponResult> {
  const normalizedCode = code.trim().toUpperCase();

  const coupon = await db.coupon.findUnique({
    where: { code: normalizedCode },
  });

  if (!coupon) {
    throw new CouponValidationError(`Le code promo "${normalizedCode}" n'existe pas.`);
  }

  if (!coupon.isActive) {
    throw new CouponValidationError(`Le code promo "${normalizedCode}" n'est plus actif.`);
  }

  const now = new Date();

  if (coupon.startDate && coupon.startDate > now) {
    throw new CouponValidationError(`Le code promo "${normalizedCode}" n'est pas encore valable.`);
  }

  if (coupon.endDate && coupon.endDate < now) {
    throw new CouponValidationError(`Le code promo "${normalizedCode}" a expiré.`);
  }

  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    throw new CouponValidationError(
      `Le code promo "${normalizedCode}" a atteint son quota maximal d'utilisations.`
    );
  }

  if (subtotalInCents < coupon.minOrderAmountInCents) {
    const minAmountInDA = Math.round(coupon.minOrderAmountInCents / 100);
    throw new CouponValidationError(
      `Ce code promo nécessite un montant minimum d'achat de ${minAmountInDA.toLocaleString("fr-FR")} DA.`
    );
  }

  const discountInCents = calculateDiscountAmount(
    subtotalInCents,
    coupon.discountType,
    coupon.discountValue
  );

  return {
    couponId: coupon.id,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountInCents,
  };
}

/**
 * Incrémente le compteur d'utilisation d'un coupon lors de la confirmation d'une commande.
 */
export async function incrementCouponUsage(
  couponId: string,
  tx?: Prisma.TransactionClient
): Promise<void> {
  const client = tx ?? db;
  await client.coupon.update({
    where: { id: couponId },
    data: {
      usedCount: { increment: 1 },
    },
  });
}
