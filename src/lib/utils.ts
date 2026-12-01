import { clsx, type ClassValue } from "clsx";

/**
 * Combine des classes CSS conditionnelles (Tailwind CSS compatible).
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/**
 * RÈGLE D'OR : Les montants sont TOUJOURS stockés en centimes (Int) dans la base.
 * Cette fonction est la SEULE autorisée pour formater l'affichage côté UI.
 * Adaptée au Dinar Algérien (DA) sans décimales superflues.
 * 
 * @example formatPrice(250000) => "2 500 DA"
 * @example formatPrice(0) => "0 DA"
 */
export function formatPrice(
  priceInCents: number,
  currency: string = "DZD",
  locale: string = "fr-DZ"
): string {
  const dinars = Math.round(priceInCents / 100);
  return `${new Intl.NumberFormat("fr-FR").format(dinars)} DA`;
}

/**
 * Calcule le montant d'une réduction en centimes stricts (entier).
 * Ne dépasse jamais le sous-total.
 */
export function calculateDiscountAmount(
  subtotalInCents: number,
  discountType: "PERCENTAGE" | "FIXED_AMOUNT",
  discountValue: number
): number {
  if (subtotalInCents <= 0 || discountValue <= 0) return 0;

  if (discountType === "PERCENTAGE") {
    const calculated = Math.round((subtotalInCents * discountValue) / 100);
    return Math.min(calculated, subtotalInCents);
  }

  // FIXED_AMOUNT : discountValue est déjà en centimes
  return Math.min(discountValue, subtotalInCents);
}

/**
 * Génère un slug URL-friendly à partir d'une chaîne.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Supprime les accents
    .replace(/[^a-z0-9 -]/g, "") // Supprime les caractères non autorisés
    .replace(/\s+/g, "-") // Remplace les espaces par des tirets
    .replace(/-+/g, "-"); // Supprime les tirets consécutifs
}

/**
 * Génère un numéro de commande unique et lisible par les humains.
 * Format : ORD-YYYYMMDD-XXXX (ex: ORD-20261124-8F2K)
 */
export function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${year}${month}${day}-${randomSuffix}`;
}
