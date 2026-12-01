import { z } from "zod";

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Le code doit comporter au moins 3 caractères")
      .max(20, "Le code ne peut pas dépasser 20 caractères")
      .regex(/^[A-Z0-9_-]+$/, "Le code ne doit contenir que des majuscules, chiffres, tirets")
      .toUpperCase(),
    description: z.string().trim().optional(),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"], {
      error: "Type de réduction invalide",
    }),
    discountValue: z
      .number()
      .int("La valeur de réduction doit être un entier")
      .positive("La valeur de réduction doit être positive"),
    minOrderAmountInCents: z
      .number()
      .int("Le montant minimum doit être un entier en centimes")
      .min(0, "Le montant minimum ne peut être négatif")
      .default(0),
    maxUses: z
      .number()
      .int("Le nombre d'utilisations doit être un entier")
      .positive("Le nombre d'utilisations doit être positif")
      .nullable()
      .optional(),
    startDate: z.coerce.date().nullable().optional(),
    endDate: z.coerce.date().nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.discountType === "PERCENTAGE") {
        return data.discountValue > 0 && data.discountValue <= 100;
      }
      return true;
    },
    {
      message: "Un pourcentage de réduction doit être compris entre 1 et 100",
      path: ["discountValue"],
    }
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.endDate > data.startDate;
      }
      return true;
    },
    {
      message: "La date de fin doit être postérieure à la date de début",
      path: ["endDate"],
    }
  );

export const validateCouponInputSchema = z.object({
  code: z.string().trim().min(1, "Le code promo est requis").toUpperCase(),
});

export type CouponInput = z.infer<typeof couponSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponInputSchema>;
