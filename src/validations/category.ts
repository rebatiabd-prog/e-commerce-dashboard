import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Le nom doit comporter au moins 2 caractères"),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Format de slug invalide (ex: vetements-homme)")
    .optional(),
  description: z.string().trim().optional(),
  imageUrl: z.string().url("URL d'image invalide").optional().or(z.literal("")),
});

export type CategoryInput = z.infer<typeof categorySchema>;
