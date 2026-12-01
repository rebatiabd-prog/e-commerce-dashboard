import { z } from "zod";

export const updateWilayaShippingSchema = z.object({
  id: z.number().int().min(1).max(58),
  homePriceInCents: z
    .number()
    .int()
    .nonnegative("Le tarif à domicile doit être positif ou nul."),
  deskPriceInCents: z
    .number()
    .int()
    .nonnegative("Le tarif en point relais / stop desk doit être positif ou nul."),
  isActive: z.boolean(),
});

export type UpdateWilayaShippingInput = z.infer<typeof updateWilayaShippingSchema>;
