/**
 * Normalise un numéro de téléphone algérien au format standardisé international (213...).
 * Gère les formats : 0550123456, 0660123456, 0770123456, +213550123456, 213550123456.
 */
export function normalizeAlgerianPhone(phone: string): string {
  // Retire tous les espaces, tirets, parenthèses et points
  let cleaned = phone.replace(/[\s\-\(\)\.]/g, "");

  // Si commence par +, retirer le +
  if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }

  // Si commence par 00213, remplacer par 213
  if (cleaned.startsWith("00213")) {
    cleaned = "213" + cleaned.slice(5);
  }

  // Si commence par 0 (ex: 05, 06, 07), remplacer le 0 initial par 213
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    cleaned = "213" + cleaned.slice(1);
  }

  return cleaned;
}

/**
 * Valide si une chaîne est un numéro de téléphone algérien plausible.
 */
export function isValidAlgerianPhone(phone: string): boolean {
  const normalized = normalizeAlgerianPhone(phone);
  // Un numéro algérien international commence par 213 et est suivi de 5, 6, 7 (mobiles) ou 2, 3, 4 (fixes) avec 9 chiffres au total après 213
  return /^213[5-79][0-9]{8}$/.test(normalized) || /^213[2-4][0-9]{7,8}$/.test(normalized);
}

/**
 * Formate un numéro algérien pour un affichage lisible (ex: "0550 12 34 56").
 */
export function formatDisplayPhone(phone: string): string {
  const norm = normalizeAlgerianPhone(phone);
  if (norm.startsWith("213") && norm.length === 12) {
    const local = "0" + norm.slice(3);
    return `${local.slice(0, 4)} ${local.slice(4, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
  }
  return phone;
}

export interface WhatsAppOrderDetails {
  customerName: string;
  orderNumber: string;
  totalFormatted: string;
  wilayaName?: string | null;
  deliveryType?: "HOME" | "DESK" | string | null;
  companyName?: string;
}

/**
 * Génère le lien WhatsApp officiel pré-rempli pour confirmer une commande en 1 clic.
 */
export function createWhatsAppConfirmationLink(
  phone: string,
  details: WhatsAppOrderDetails
): string {
  const cleanPhone = normalizeAlgerianPhone(phone);
  const company = details.companyName || "TechZone PC Gaming";
  const deliveryLabel = details.deliveryType === "DESK" ? "au bureau Stop Desk" : "à domicile";
  const wilaya = details.wilayaName ? `à ${details.wilayaName}` : "";

  const message = `Salam ${details.customerName}, c'est ${company} ! 👋\n\nNous vous contactons pour confirmer votre commande *${details.orderNumber}* d'un montant de *${details.totalFormatted}* payable à la livraison (${deliveryLabel} ${wilaya}).\n\nConfirmez-vous l'expédition du colis ? Merci !`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
