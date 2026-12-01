import { z } from "zod";

export const addToBlacklistSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(9, "Le numéro de téléphone doit contenir au moins 9 chiffres."),
  reason: z
    .string()
    .trim()
    .min(3, "Veuillez préciser le motif du blocage (ex: Colis refusé 2 fois).")
    .max(200, "Le motif ne peut excéder 200 caractères."),
});

export type AddToBlacklistInput = z.infer<typeof addToBlacklistSchema>;
