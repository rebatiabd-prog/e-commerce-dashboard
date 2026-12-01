import { z } from "zod";

export const productVariantSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1, "Le nom de la déclinaison est requis"),
  sku: z.string().trim().min(2, "Le SKU doit comporter au moins 2 caractères").toUpperCase(),
  size: z.string().trim().optional(),
  color: z.string().trim().optional(),
  colorHex: z
    .string()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Format hexadécimal invalide (ex: #FFFFFF)")
    .optional()
    .or(z.literal("")),
  priceInCents: z
    .number()
    .int("Le prix doit être un entier en centimes")
    .positive("Le prix doit être strictement supérieur à zéro"),
  stock: z
    .number()
    .int("Le stock doit être un entier")
    .min(0, "Le stock ne peut pas être négatif"),
  images: z.array(z.string().url("URL d'image invalide")).default([]),
  isAvailable: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Le nom du produit doit comporter au moins 2 caractères"),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Format de slug invalide (ex: t-shirt-oversize)")
    .optional(),
  description: z.string().trim().min(10, "La description doit comporter au moins 10 caractères"),
  images: z.array(z.string().url("URL d'image invalide")).min(1, "Au moins une image est requise"),
  basePriceInCents: z
    .number()
    .int("Le prix de base doit être un entier en centimes")
    .positive("Le prix de base doit être supérieur à zéro"),
  categoryId: z.string().min(1, "Une catégorie valide est obligatoire"),
  isPublished: z.boolean().default(true),
  variants: z
    .array(productVariantSchema)
    .min(1, "Au moins une variante (taille, couleur ou standard) est obligatoire"),
});

export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type ProductInput = z.infer<typeof productSchema>;
