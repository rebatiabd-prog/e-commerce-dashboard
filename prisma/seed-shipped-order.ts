import "dotenv/config";
import { PrismaClient, OrderStatus, PaymentMethod } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL manquante.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const existing = await prisma.order.findUnique({
    where: { orderNumber: "ORD-20261127-DZ03" },
  });

  if (existing) {
    console.log("Commande ORD-20261127-DZ03 existe déjà.");
    await prisma.$disconnect();
    return;
  }

  const product = await prisma.product.findFirst({
    where: { slug: "pc-gamer-apex-beast-rtx-4080" },
    include: { variants: true },
  });

  if (!product || product.variants.length === 0) {
    console.log("Produit introuvable.");
    await prisma.$disconnect();
    return;
  }

  const variant = product.variants[0];

  await prisma.order.create({
    data: {
      orderNumber: "ORD-20261127-DZ03",
      customerEmail: "karim.gamer@gmail.com",
      customerName: "Karim Mansouri",
      customerPhone: "0770998877",
      shippingAddress: "Cité 1000 Logements, Bâtiment C, N° 12",
      shippingCity: "Oran",
      wilaya: "31 - Oran",
      commune: "Es Sénia",
      deliveryType: "HOME",
      carrier: "Yalidine Express",
      trackingNumber: "YAL-DZ-894215",
      trackingUrl: "https://yalidine.com/tracking?tracking=YAL-DZ-894215",
      status: OrderStatus.EXPEDIEE,
      paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
      subtotalInCents: variant.priceInCents,
      shippingInCents: 0,
      totalInCents: variant.priceInCents,
      items: {
        create: [
          {
            productId: product.id,
            variantId: variant.id,
            productName: product.name,
            variantName: variant.name,
            sku: variant.sku,
            unitPriceInCents: variant.priceInCents,
            quantity: 1,
            totalPriceInCents: variant.priceInCents,
          },
        ],
      },
    },
  });

  console.log("✅ Commande expédiée créée : ORD-20261127-DZ03 !");
  await prisma.$disconnect();
}

main().catch(console.error);
