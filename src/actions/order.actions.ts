"use server";

import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";
import {
  createCashOnDeliveryOrder,
  createStripeCheckoutSession,
} from "@/lib/services/order.service";
import { isPhoneBlacklisted } from "@/lib/services/blacklist.service";
import { validateCoupon } from "@/lib/services/coupon.service";
import {
  createCheckoutSessionSchema,
  type CreateCheckoutSessionInput,
} from "@/validations/order";

export type CheckoutActionResult =
  | { success: true; redirectUrl: string; orderNumber: string }
  | { success: false; error: string };

/**
 * Server Action de finalisation de commande.
 * RÈGLE D'OR : Aucun prix ni total client n'est pris en compte.
 * Tout est validé et recalculé strictement par le serveur depuis la base de données.
 */
export async function checkoutAction(
  data: CreateCheckoutSessionInput
): Promise<CheckoutActionResult> {
  try {
    const parsed = createCheckoutSessionSchema.safeParse(data);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Données de commande invalides.";
      return { success: false, error: firstError };
    }

    // Protection Anti-Fraude : Vérification immédiate de la liste noire
    if (parsed.data.customerPhone) {
      const isBlocked = await isPhoneBlacklisted(parsed.data.customerPhone);
      if (isBlocked) {
        return {
          success: false,
          error: "Ce numéro de téléphone fait l'objet d'une restriction. Veuillez contacter notre service client pour finaliser votre commande.",
        };
      }
    }

    const user = await getCurrentUser();

    const orderParams = {
      userId: user?.id ?? null,
      customerEmail: parsed.data.customerEmail,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      shippingAddress: parsed.data.shippingAddress,
      shippingCity: parsed.data.shippingCity || parsed.data.commune || "",
      shippingPostalCode: parsed.data.shippingPostalCode || "",
      shippingCountry: parsed.data.shippingCountry || "Algérie",
      wilaya: parsed.data.wilaya,
      commune: parsed.data.commune,
      deliveryType: parsed.data.deliveryType,
      items: parsed.data.items,
      promoCode: parsed.data.promoCode,
    };

    if (parsed.data.paymentMethod === "CASH_ON_DELIVERY") {
      const order = await createCashOnDeliveryOrder(orderParams);
      return {
        success: true,
        orderNumber: order.orderNumber,
        redirectUrl: `/checkout/success?orderNumber=${order.orderNumber}`,
      };
    }

    // Par carte (Stripe Checkout)
    const stripeResult = await createStripeCheckoutSession(orderParams);
    return {
      success: true,
      orderNumber: stripeResult.orderNumber,
      redirectUrl: stripeResult.url,
    };
  } catch (error) {
    console.error("Erreur checkoutAction:", error);
    const message = error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
    return { success: false, error: message };
  }
}

/**
 * Valide un code promo en direct pour l'affichage interactif sur le tunnel de commande.
 */
export async function validatePromoCodeAction(code: string, subtotalInCents: number) {
  try {
    if (!code || !code.trim()) {
      return { success: false, error: "Veuillez saisir un code promo." };
    }
    const result = await validateCoupon(code, subtotalInCents);
    return { success: true, coupon: result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Code promo invalide.";
    return { success: false, error: message };
  }
}

/**
 * Met à jour le statut d'une commande (Admin uniquement).
 * SÉCURITÉ ADMIN NON-NÉGOCIABLE : Commence par await requireAdmin().
 */
export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  await requireAdmin();

  if (!orderId || !status) {
    return { success: false, error: "Paramètres manquants." };
  }

  try {
    const updated = await db.order.update({
      where: { id: orderId },
      data: { status },
    });

    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true, data: updated };
  } catch (error) {
    console.error("Erreur updateOrderStatusAction:", error);
    return { success: false, error: "Impossible de modifier le statut de la commande." };
  }
}

