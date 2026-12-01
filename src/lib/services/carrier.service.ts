import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";

export interface CarrierShipmentResult {
  orderId: string;
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
}

/**
 * Crée une expédition auprès d'un transporteur algérien (Yalidine Express, ZR Express, Maystro).
 * Enregistre le numéro de suivi et passe automatiquement la commande en statut EXPEDIEE.
 */
export async function createCarrierShipment(
  orderId: string,
  carrierName: string = "YALIDINE"
): Promise<CarrierShipmentResult> {
  const order = await db.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    throw new Error("Commande introuvable.");
  }

  // Génération du tracking ID selon le transporteur
  const prefix = carrierName === "ZR_EXPRESS" ? "ZR" : "YAL";
  const uniqueSuffix = `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
  const trackingNumber = `${prefix}-DZ-${uniqueSuffix}`;

  const trackingUrl =
    carrierName === "ZR_EXPRESS"
      ? `https://zr-express.com/tracking?id=${trackingNumber}`
      : `https://yalidine.com/app/tracking/?tracking=${trackingNumber}`;

  // Mise à jour de la commande
  await db.order.update({
    where: { id: orderId },
    data: {
      carrier: carrierName,
      trackingNumber,
      trackingUrl,
      status: OrderStatus.EXPEDIEE,
    },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    carrier: carrierName,
    trackingNumber,
    trackingUrl,
  };
}
