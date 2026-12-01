import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export class InsufficientStockError extends Error {
  public readonly variantId: string;
  public readonly requestedQuantity: number;

  constructor(variantId: string, requestedQuantity: number, message?: string) {
    super(
      message ||
        `Stock insuffisant pour la variante ${variantId} (quantité demandée : ${requestedQuantity}).`
    );
    this.name = "InsufficientStockError";
    this.variantId = variantId;
    this.requestedQuantity = requestedQuantity;
  }
}

export interface StockReservationItem {
  variantId: string;
  quantity: number;
}

/**
 * RÈGLE D'OR : La décrémentation du stock doit utiliser une transaction Prisma
 * avec la condition stricte stock: { gte: quantity }.
 * 
 * En cas de rupture ou de concurrence (race condition), l'opération échoue et
 * lève une InsufficientStockError provoquant le rollback immédiat de la transaction.
 */
export async function decrementStockAtomically(
  items: StockReservationItem[],
  tx?: Prisma.TransactionClient
): Promise<void> {
  const runner = async (client: Prisma.TransactionClient) => {
    for (const item of items) {
      if (item.quantity <= 0) continue;

      // Mise à jour conditionnelle atomique
      const updateResult = await client.productVariant.updateMany({
        where: {
          id: item.variantId,
          stock: { gte: item.quantity },
          isAvailable: true,
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      // Si aucune ligne n'a été modifiée, le stock était insuffisant
      if (updateResult.count === 0) {
        // Récupérer le nom de la variante pour un message d'erreur explicite
        const variant = await client.productVariant.findUnique({
          where: { id: item.variantId },
          select: { name: true, stock: true },
        });

        const available = variant?.stock ?? 0;
        const name = variant?.name ?? item.variantId;

        throw new InsufficientStockError(
          item.variantId,
          item.quantity,
          `Stock insuffisant pour "${name}" : seulement ${available} unité(s) disponible(s).`
        );
      }
    }
  };

  if (tx) {
    await runner(tx);
  } else {
    await db.$transaction(async (transactionClient) => {
      await runner(transactionClient);
    });
  }
}

/**
 * Restitue les stocks en cas d'annulation de commande ou d'échec de paiement.
 */
export async function releaseStockAtomically(
  items: StockReservationItem[],
  tx?: Prisma.TransactionClient
): Promise<void> {
  const runner = async (client: Prisma.TransactionClient) => {
    for (const item of items) {
      if (item.quantity <= 0) continue;

      await client.productVariant.update({
        where: { id: item.variantId },
        data: {
          stock: { increment: item.quantity },
        },
      });
    }
  };

  if (tx) {
    await runner(tx);
  } else {
    await db.$transaction(async (transactionClient) => {
      await runner(transactionClient);
    });
  }
}
