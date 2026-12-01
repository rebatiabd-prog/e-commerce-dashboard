import { db } from "@/lib/db";
import { generateOrderNumber } from "@/lib/utils";
import { validateCoupon, incrementCouponUsage } from "@/lib/services/coupon.service";
import { decrementStockAtomically } from "@/lib/services/stock.service";
import { getWilayaByCode } from "@/lib/services/shipping.service";
import { getStoreSettings } from "@/lib/services/settings.service";
import { stripe } from "@/lib/stripe";
import Stripe from "stripe";
import type {
  CheckoutItemPayload,
  ServerOrderCalculation,
  OrderWithDetails,
} from "@/types";
import { OrderStatus, PaymentMethod } from "@prisma/client";

import { FREE_SHIPPING_THRESHOLD_IN_CENTS, STANDARD_SHIPPING_COST_IN_CENTS } from "@/lib/constants";
export { FREE_SHIPPING_THRESHOLD_IN_CENTS, STANDARD_SHIPPING_COST_IN_CENTS };

export class OrderCalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderCalculationError";
  }
}

/**
 * RÈGLE D'OR : Le client n'envoie jamais un prix ou un total au checkout.
 * Le serveur recalcule 100% des montants depuis la BDD (prix et stocks des variantes).
 */
export async function calculateOrderAmounts(
  items: CheckoutItemPayload[],
  promoCode?: string,
  wilayaCode?: string,
  deliveryType?: string
): Promise<ServerOrderCalculation> {
  if (items.length === 0) {
    throw new OrderCalculationError("Le panier est vide.");
  }

  // 1. Récupération des variantes directement depuis la base
  const variantIds = items.map((i) => i.variantId);
  const variants = await db.productVariant.findMany({
    where: {
      id: { in: variantIds },
      isAvailable: true,
      product: { isPublished: true },
    },
    include: {
      product: true,
    },
  });

  const variantMap = new Map(variants.map((v) => [v.id, v]));

  let subtotalInCents = 0;
  const resolvedItems: ServerOrderCalculation["resolvedItems"] = [];

  for (const item of items) {
    const variant = variantMap.get(item.variantId);

    if (!variant) {
      throw new OrderCalculationError(
        `L'article sélectionné (ID: ${item.variantId}) n'est plus disponible.`
      );
    }

    if (variant.productId !== item.productId) {
      throw new OrderCalculationError(
        `Incohérence détectée entre la variante et le produit associé.`
      );
    }

    if (variant.stock < item.quantity) {
      throw new OrderCalculationError(
        `Stock insuffisant pour "${variant.name}" (stock actuel : ${variant.stock}, demandé : ${item.quantity}).`
      );
    }

    const unitPriceInCents = variant.priceInCents;
    const totalPriceInCents = unitPriceInCents * item.quantity;

    subtotalInCents += totalPriceInCents;

    resolvedItems.push({
      productId: variant.productId,
      variantId: variant.id,
      productName: variant.product.name,
      variantName: variant.name,
      sku: variant.sku,
      unitPriceInCents,
      quantity: item.quantity,
      totalPriceInCents,
    });
  }

  // 2. Application du code promo optionnel
  let appliedCoupon: ServerOrderCalculation["appliedCoupon"] = null;
  let discountInCents = 0;

  if (promoCode) {
    appliedCoupon = await validateCoupon(promoCode, subtotalInCents);
    discountInCents = appliedCoupon.discountInCents;
  }

  // 3. Calcul des frais d'expédition selon la Wilaya et le mode de livraison (Domicile / Stop Desk)
  let shippingInCents = STANDARD_SHIPPING_COST_IN_CENTS;
  if (wilayaCode) {
    const wilaya = await getWilayaByCode(wilayaCode);
    if (wilaya && wilaya.isActive) {
      shippingInCents = deliveryType === "DESK" ? wilaya.deskPriceInCents : wilaya.homePriceInCents;
    }
  }

  const settings = await getStoreSettings();
  if (subtotalInCents >= settings.freeShippingInCents) {
    shippingInCents = 0;
  }

  // 4. Total garanti en centimes
  const totalInCents = Math.max(0, subtotalInCents - discountInCents + shippingInCents);

  return {
    subtotalInCents,
    discountInCents,
    shippingInCents,
    totalInCents,
    appliedCoupon,
    resolvedItems,
  };
}

export interface CreateOrderParams {
  userId?: string | null;
  customerEmail?: string;
  customerName: string;
  customerPhone?: string;
  shippingAddress: string;
  shippingCity?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  wilaya?: string;
  commune?: string;
  deliveryType?: "HOME" | "DESK";
  items: CheckoutItemPayload[];
  promoCode?: string;
  stripeSessionId?: string;
}

/**
 * Crée une commande en BDD avec un instantané figé de tous les prix et métadonnées.
 */
export async function createOrder(params: CreateOrderParams): Promise<OrderWithDetails> {
  const calculation = await calculateOrderAmounts(params.items, params.promoCode);
  const orderNumber = generateOrderNumber();

  const order = await db.order.create({
    data: {
      orderNumber,
      userId: params.userId ?? null,
      customerEmail: params.customerEmail || "client@ecommerce-senior.dz",
      customerName: params.customerName,
      customerPhone: params.customerPhone || "",
      shippingAddress: params.shippingAddress,
      shippingCity: params.shippingCity,
      shippingPostalCode: params.shippingPostalCode,
      shippingCountry: params.shippingCountry ?? "Algérie",
      wilaya: params.wilaya || null,
      commune: params.commune || null,
      deliveryType: params.deliveryType ?? "HOME",
      status: OrderStatus.PENDING,
      subtotalInCents: calculation.subtotalInCents,
      discountInCents: calculation.discountInCents,
      shippingInCents: calculation.shippingInCents,
      totalInCents: calculation.totalInCents,
      couponId: calculation.appliedCoupon?.couponId ?? null,
      stripeSessionId: params.stripeSessionId ?? null,
      items: {
        create: calculation.resolvedItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.productName,
          variantName: item.variantName,
          sku: item.sku,
          unitPriceInCents: item.unitPriceInCents,
          quantity: item.quantity,
          totalPriceInCents: item.totalPriceInCents,
        })),
      },
    },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
      coupon: true,
      user: true,
    },
  });

  return order;
}

/**
 * Confirmation de commande idempotente lors de la réception du webhook Stripe.
 * Décrémente le stock atomiquement et valide le coupon sous transaction Prisma.
 */
export async function markOrderAsPaid(
  stripeSessionId: string,
  stripePaymentIntentId?: string
): Promise<OrderWithDetails> {
  return await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { stripeSessionId },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        coupon: true,
        user: true,
      },
    });

    if (!order) {
      throw new Error(`Commande introuvable pour la session Stripe ${stripeSessionId}`);
    }

    // IDEMPOTENCE : Si déjà payée, ne pas re-décrémenter le stock
    if (order.status === OrderStatus.PAID) {
      return order;
    }

    // Décrémentation atomique des stocks sous transaction
    const stockItems = order.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }));

    await decrementStockAtomically(stockItems, tx);

    // Incrémentation de l'utilisation du coupon si présent
    if (order.couponId) {
      await incrementCouponUsage(order.couponId, tx);
    }

    // Mise à jour du statut de la commande
    const updatedOrder = await tx.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.PAID,
        stripePaymentIntentId: stripePaymentIntentId ?? order.stripePaymentIntentId,
      },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        coupon: true,
        user: true,
      },
    });

    return updatedOrder;
  });
}

/**
 * Crée une commande au comptant (paiement à la livraison).
 * Décrémente le stock atomiquement et incrémente l'usage du coupon sous transaction Prisma.
 */
export async function createCashOnDeliveryOrder(
  params: CreateOrderParams
): Promise<OrderWithDetails> {
  const calculation = await calculateOrderAmounts(
    params.items,
    params.promoCode,
    params.wilaya,
    params.deliveryType
  );
  const orderNumber = generateOrderNumber();

  return await db.$transaction(async (tx) => {
    // 1. Décrémentation atomique des stocks sous la transaction
    const stockItems = calculation.resolvedItems.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }));
    await decrementStockAtomically(stockItems, tx);

    // 2. Incrémentation de l'utilisation du coupon si appliqué
    if (calculation.appliedCoupon) {
      await incrementCouponUsage(calculation.appliedCoupon.couponId, tx);
    }

    // 3. Création de la commande avec statut A_CONFIRMER et paiement à la livraison
    return await tx.order.create({
      data: {
        orderNumber,
        userId: params.userId ?? null,
        customerEmail: params.customerEmail || "client@ecommerce-senior.dz",
        customerName: params.customerName,
        customerPhone: params.customerPhone || "",
        shippingAddress: params.shippingAddress,
        shippingCity: params.shippingCity || params.commune || "",
        shippingPostalCode: params.shippingPostalCode || "",
        shippingCountry: params.shippingCountry ?? "Algérie",
        wilaya: params.wilaya || null,
        commune: params.commune || null,
        deliveryType: params.deliveryType ?? "HOME",
        status: OrderStatus.A_CONFIRMER,
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
        subtotalInCents: calculation.subtotalInCents,
        discountInCents: calculation.discountInCents,
        shippingInCents: calculation.shippingInCents,
        totalInCents: calculation.totalInCents,
        couponId: calculation.appliedCoupon?.couponId ?? null,
        items: {
          create: calculation.resolvedItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            variantName: item.variantName,
            sku: item.sku,
            unitPriceInCents: item.unitPriceInCents,
            quantity: item.quantity,
            totalPriceInCents: item.totalPriceInCents,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        coupon: true,
        user: true,
      },
    });
  });
}

/**
 * Initialise une session Stripe Checkout avec montants 100% recalculés par le serveur.
 * La commande est enregistrée en PENDING, le stock n'est décrémenté qu'au webhook sécurisé.
 */
export async function createStripeCheckoutSession(
  params: CreateOrderParams
): Promise<{ url: string; orderNumber: string }> {
  const calculation = await calculateOrderAmounts(params.items, params.promoCode);
  const orderNumber = generateOrderNumber();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Création de la commande en statut PENDING
  const order = await db.order.create({
    data: {
      orderNumber,
      userId: params.userId ?? null,
      customerEmail: params.customerEmail || "client@ecommerce-senior.dz",
      customerName: params.customerName,
      customerPhone: params.customerPhone || "",
      shippingAddress: params.shippingAddress,
      shippingCity: params.shippingCity,
      shippingPostalCode: params.shippingPostalCode,
      shippingCountry: params.shippingCountry ?? "Algérie",
      wilaya: params.wilaya || null,
      commune: params.commune || null,
      deliveryType: params.deliveryType ?? "HOME",
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.CARD,
      subtotalInCents: calculation.subtotalInCents,
      discountInCents: calculation.discountInCents,
      shippingInCents: calculation.shippingInCents,
      totalInCents: calculation.totalInCents,
      couponId: calculation.appliedCoupon?.couponId ?? null,
      items: {
        create: calculation.resolvedItems.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.productName,
          variantName: item.variantName,
          sku: item.sku,
          unitPriceInCents: item.unitPriceInCents,
          quantity: item.quantity,
          totalPriceInCents: item.totalPriceInCents,
        })),
      },
    },
  });

  // Construction des articles Stripe avec les prix stricts du serveur
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = calculation.resolvedItems.map((item) => ({
    price_data: {
      currency: "eur",
      product_data: {
        name: item.productName,
        description: `Variante: ${item.variantName} (SKU: ${item.sku})`,
      },
      unit_amount: item.unitPriceInCents,
    },
    quantity: item.quantity,
  }));

  if (calculation.shippingInCents > 0) {
    lineItems.push({
      price_data: {
        currency: "eur",
        product_data: {
          name: "Livraison Standard à Domicile",
        },
        unit_amount: calculation.shippingInCents,
      },
      quantity: 1,
    });
  }

  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined = undefined;
  if (calculation.discountInCents > 0 && calculation.appliedCoupon) {
    const stripeCoupon = await stripe.coupons.create({
      amount_off: calculation.discountInCents,
      currency: "eur",
      name: `Code Promo: ${calculation.appliedCoupon.code}`,
      duration: "once",
    });
    discounts = [{ coupon: stripeCoupon.id }];
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.customerEmail,
    line_items: lineItems,
    discounts,
    client_reference_id: order.id,
    metadata: {
      orderId: order.id,
      orderNumber: order.orderNumber,
    },
    success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/checkout?canceled=true`,
  });

  await db.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id },
  });

  if (!session.url) {
    throw new Error("Impossible de générer l'URL de paiement sécurisé Stripe.");
  }

  return {
    url: session.url,
    orderNumber: order.orderNumber,
  };
}

export async function getOrderByOrderNumber(orderNumber: string): Promise<OrderWithDetails | null> {
  return await db.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
      coupon: true,
      user: true,
    },
  });
}

/**
 * Recherche une commande pour le suivi public par numéro de commande ou numéro de téléphone algérien.
 */
export async function getOrderByTrackingQuery(rawQuery: string): Promise<OrderWithDetails | null> {
  const query = rawQuery.trim();
  if (!query) return null;

  // 1. Recherche directe par numéro de commande
  const byNumber = await db.order.findFirst({
    where: {
      orderNumber: {
        equals: query,
        mode: "insensitive",
      },
    },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
      coupon: true,
      user: true,
    },
  });

  if (byNumber) return byNumber;

  // 2. Recherche par numéro de téléphone (gère tous les formats avec ou sans indicatif)
  const cleanDigits = query.replace(/\D/g, "");
  if (cleanDigits.length >= 8) {
    const lastDigits = cleanDigits.slice(-8);
    const byPhone = await db.order.findFirst({
      where: {
        customerPhone: {
          contains: lastDigits,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
        coupon: true,
        user: true,
      },
    });

    if (byPhone) return byPhone;
  }

  return null;
}

export async function getOrderByStripeSessionId(sessionId: string): Promise<OrderWithDetails | null> {
  return await db.order.findUnique({
    where: { stripeSessionId: sessionId },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
      coupon: true,
      user: true,
    },
  });
}

export async function getCustomerOrders(userId: string): Promise<OrderWithDetails[]> {
  return await db.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
      coupon: true,
    },
    orderBy: { createdAt: "desc" },
  });
}
