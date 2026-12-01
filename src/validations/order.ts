import { z } from "zod";

/**
 * Payload envoyé par le client lors du checkout.
 * NOTE SÉCURITÉ ABSOLUE : Ni le prix ni le total ne sont acceptés.
 */
export const checkoutItemSchema = z.object({
  productId: z.string().min(1, "L'identifiant produit est requis"),
  variantId: z.string().min(1, "L'identifiant de la variante est requis"),
  quantity: z
    .number()
    .int("La quantité doit être un entier")
    .min(1, "La quantité minimale est de 1")
    .max(50, "Quantité maximale par article dépassée"),
});

export const createCheckoutSessionSchema = z.object({
  items: z
    .array(checkoutItemSchema)
    .min(1, "Le panier doit contenir au moins un article"),
  customerEmail: z
    .string()
    .trim()
    .email("Adresse email invalide")
    .or(z.literal(""))
    .default("client@ecommerce-senior.dz"),
  customerName: z.string().trim().min(2, "Le nom du destinataire est requis"),
  customerPhone: z
    .string()
    .trim()
    .min(9, "Le numéro de téléphone est obligatoire pour la livraison (ex: 0550 12 34 56)"),
  shippingAddress: z.string().trim().min(3, "L'adresse de livraison est requise"),
  wilaya: z.string().trim().min(1, "La wilaya de destination est obligatoire"),
  commune: z.string().trim().optional(),
  deliveryType: z.enum(["HOME", "DESK"]).default("HOME"),
  shippingCity: z.string().trim().optional(),
  shippingPostalCode: z.string().trim().optional(),
  shippingCountry: z.string().trim().default("Algérie"),
  promoCode: z.string().trim().toUpperCase().optional(),
  paymentMethod: z.enum(["CARD", "CASH_ON_DELIVERY"]).default("CASH_ON_DELIVERY"),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1, "ID de commande invalide"),
  status: z.enum([
    "A_CONFIRMER",
    "INJOIGNABLE",
    "CONFIRMEE",
    "EN_PREPARATION",
    "PROCESSING",
    "SHIPPED",
    "EXPEDIEE",
    "DELIVERED",
    "LIVREE",
    "RETOURNEE",
    "CANCELLED",
    "REFUNDED",
    "PENDING",
    "PAID",
  ]),
});

export type CheckoutItemInput = z.infer<typeof checkoutItemSchema>;
export type CreateCheckoutSessionInput = z.infer<typeof createCheckoutSessionSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
