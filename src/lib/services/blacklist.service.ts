import { db } from "@/lib/db";
import { normalizeAlgerianPhone, formatDisplayPhone } from "@/lib/utils/phone";
import type { BlacklistedPhone } from "@prisma/client";

export type ClientTrustScore = "TRUSTED" | "NEW" | "BLACKLISTED";

/**
 * Vérifie si un numéro de téléphone est sur liste noire (Anti-fraude).
 */
export async function isPhoneBlacklisted(phone: string): Promise<boolean> {
  if (!phone || !phone.trim() || !db.blacklistedPhone) return false;
  const normalized = normalizeAlgerianPhone(phone);

  try {
    const entry = await db.blacklistedPhone.findUnique({
      where: { phone: normalized },
    });

    if (entry) {
      // Incrémente le compteur de tentatives bloquées
      await db.blacklistedPhone.update({
        where: { id: entry.id },
        data: { blockedCount: { increment: 1 } },
      }).catch(() => {});
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Récupère tous les numéros blacklistés.
 */
export async function getBlacklistedPhones(): Promise<BlacklistedPhone[]> {
  if (!db.blacklistedPhone) return [];
  try {
    return await db.blacklistedPhone.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

/**
 * Ajoute un numéro à la liste noire avec motif.
 */
export async function addToBlacklist(params: {
  phone: string;
  reason: string;
}): Promise<BlacklistedPhone> {
  const normalized = normalizeAlgerianPhone(params.phone);
  const display = formatDisplayPhone(params.phone);

  if (!db.blacklistedPhone) {
    throw new Error("Base de données en cours d'initialisation. Veuillez patienter.");
  }

  return await db.blacklistedPhone.upsert({
    where: { phone: normalized },
    update: {
      reason: params.reason,
      displayPhone: display,
    },
    create: {
      phone: normalized,
      displayPhone: display,
      reason: params.reason,
    },
  });
}

/**
 * Retire un numéro de la liste noire.
 */
export async function removeFromBlacklist(id: string): Promise<void> {
  if (!db.blacklistedPhone) return;
  await db.blacklistedPhone.delete({
    where: { id },
  });
}

/**
 * Évalue la fiabilité d'un client à partir de son numéro de téléphone :
 * - BLACKLISTED : Déjà fiché pour refus de colis ou fausse commande.
 * - TRUSTED : A déjà au moins une commande livrée avec succès dans l'historique.
 * - NEW : Premier achat, appel de confirmation vivement recommandé.
 */
export async function getClientTrustScore(phone: string): Promise<ClientTrustScore> {
  if (!phone || !phone.trim()) return "NEW";
  const normalized = normalizeAlgerianPhone(phone);

  if (!db.blacklistedPhone || !db.order) return "NEW";

  try {
    const isBlocked = await db.blacklistedPhone.findUnique({
      where: { phone: normalized },
    });
    if (isBlocked) return "BLACKLISTED";

    const deliveredOrders = await db.order.count({
      where: {
        customerPhone: { contains: phone.trim() },
        status: { in: ["LIVREE", "DELIVERED"] },
      },
    });

    return deliveredOrders > 0 ? "TRUSTED" : "NEW";
  } catch {
    return "NEW";
  }
}
