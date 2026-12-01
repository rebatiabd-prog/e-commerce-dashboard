import { z } from "zod";

export const updateStoreSettingsSchema = z.object({
  companyName: z
    .string()
    .min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères.")
    .max(60, "Le nom de l'entreprise ne peut excéder 60 caractères.")
    .transform((val) => val.trim()),
  logoUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val || val === "") return true;
        if (val.startsWith("data:image/")) return true;
        if (val.startsWith("/")) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Veuillez fournir une image valide (fichier téléversé ou URL)." }
    )
    .or(z.literal(""))
    .nullable()
    .optional(),
  contactEmail: z
    .string()
    .trim()
    .email("Adresse email de contact invalide.")
    .or(z.literal(""))
    .nullable()
    .optional(),
  contactPhone: z.string().trim().max(30).nullable().optional(),
  freeShippingInCents: z
    .number()
    .int("Le montant doit être un entier.")
    .nonnegative("Le seuil de livraison offerte doit être positif ou nul.")
    .default(5000),
  description: z.string().trim().max(300).nullable().optional(),
});

export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;
