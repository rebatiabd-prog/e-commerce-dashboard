import "dotenv/config";
import { PrismaClient, Role, DiscountType, OrderStatus, PaymentMethod } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { scryptSync, randomBytes } from "crypto";
import { ALGERIA_WILAYAS } from "../src/lib/data/algeria-wilayas.ts";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL est manquante dans l'environnement pour le seed.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Début de l'initialisation de la base de données (Seed Informatique & PC)...");

  // Nettoyage préalable dans l'ordre relationnel
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.wilayaShipping.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Base de données nettoyée.");

  // 1. Utilisateurs
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@ecommerce-senior.fr",
      name: "Lead Admin",
      role: Role.ADMIN,
      passwordHash: hashPassword("Admin123!"),
    },
  });

  const customerUser = await prisma.user.create({
    data: {
      email: "client@ecommerce-senior.fr",
      name: "Amine Zerrouki",
      role: Role.CUSTOMER,
      passwordHash: hashPassword("Password123!"),
    },
  });

  console.log("👤 Utilisateurs créés :", { admin: adminUser.email, client: customerUser.email });

  // 2. Catégories Informatique & PC
  const catLaptops = await prisma.category.create({
    data: {
      name: "PC Portables & Laptops",
      slug: "pc-portables",
      description: "Laptops Gaming, Ultrabooks et stations mobiles haute performance.",
      imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=800",
    },
  });

  const catDesktops = await prisma.category.create({
    data: {
      name: "PC Gamer & Fixes",
      slug: "pc-gamer",
      description: "Tours gamer assemblées, stations de travail et mini-PC.",
      imageUrl: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800",
    },
  });

  const catComponents = await prisma.category.create({
    data: {
      name: "Composants PC",
      slug: "composants",
      description: "Cartes graphiques RTX, Processeurs AMD/Intel, Cartes mères, RAM et SSD.",
      imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800",
    },
  });

  const catScreens = await prisma.category.create({
    data: {
      name: "Écrans & Moniteurs",
      slug: "ecrans",
      description: "Moniteurs Gaming 144Hz/240Hz, dalles IPS/OLED 2K et 4K.",
      imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=800",
    },
  });

  const catPeripherals = await prisma.category.create({
    data: {
      name: "Périphériques & Setup",
      slug: "peripheriques",
      description: "Claviers mécaniques, souris gamer légères, casques et tapis.",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=800",
    },
  });

  console.log("📁 5 Catégories PC créées avec succès.");

  // 3. Produits & Variantes PC
  // --- PC PORTABLE 1 : ASUS ROG Strix G16
  const asusRog = await prisma.product.create({
    data: {
      name: "ASUS ROG Strix G16 (2026)",
      slug: "asus-rog-strix-g16",
      description:
        "PC Portable Gaming surpuissant avec processeur Intel Core i7-13650HX, carte graphique NVIDIA GeForce RTX 4060 8GB GDDR6 et écran 16 pouces FHD+ 165Hz IPS. Clavier rétroéclairé RGB par touche.",
      images: [
        "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=800",
        "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 26500000, // 265 000 DA
      categoryId: catLaptops.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "ROG-G16-16G-512",
            name: "16 Go DDR5 / 512 Go SSD",
            size: "16 Go / 512 Go",
            color: "Noir Eclipse",
            colorHex: "#1f2937",
            priceInCents: 26500000, // 265 000 DA
            stock: 8,
            isAvailable: true,
          },
          {
            sku: "ROG-G16-32G-1TB",
            name: "32 Go DDR5 / 1 To SSD",
            size: "32 Go / 1 To",
            color: "Noir Eclipse",
            colorHex: "#1f2937",
            priceInCents: 29500000, // 295 000 DA
            stock: 5,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- PC PORTABLE 2 : Lenovo Legion Pro 5
  const lenovoLegion = await prisma.product.create({
    data: {
      name: "Lenovo Legion Pro 5 Gen 8",
      slug: "lenovo-legion-pro-5",
      description:
        "Équipé du processeur AMD Ryzen 7 7745HX et de la carte NVIDIA GeForce RTX 4070 8GB TGP 140W. Écran 16 pouces 2.5K (2560x1600) 240Hz 500 nits 100% sRGB.",
      images: [
        "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 34000000, // 340 000 DA
      categoryId: catLaptops.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "LEG-P5-16G-1TB",
            name: "16 Go DDR5 / 1 To SSD",
            size: "16 Go / 1 To",
            color: "Gris Onyx",
            colorHex: "#4b5563",
            priceInCents: 34000000, // 340 000 DA
            stock: 6,
            isAvailable: true,
          },
          {
            sku: "LEG-P5-32G-2TB",
            name: "32 Go DDR5 / 2 To SSD",
            size: "32 Go / 2 To",
            color: "Gris Onyx",
            colorHex: "#4b5563",
            priceInCents: 38000000, // 380 000 DA
            stock: 3,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- PC PORTABLE 3 : Apple MacBook Pro 14" M3 Pro
  const macbook = await prisma.product.create({
    data: {
      name: "Apple MacBook Pro 14\" M3 Pro",
      slug: "apple-macbook-pro-14-m3-pro",
      description:
        "Puce Apple M3 Pro (CPU 11 cœurs, GPU 14 cœurs), superbe écran Liquid Retina XDR 120Hz ProMotion et jusqu'à 18 heures d'autonomie. Châssis unibody aluminium.",
      images: [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 42000000, // 420 000 DA
      categoryId: catLaptops.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "MBP-14-18G-512",
            name: "18 Go RAM / 512 Go SSD",
            size: "18 Go / 512 Go",
            color: "Noir Sidéral",
            colorHex: "#111827",
            priceInCents: 42000000, // 420 000 DA
            stock: 4,
            isAvailable: true,
          },
          {
            sku: "MBP-14-36G-1TB",
            name: "36 Go RAM / 1 To SSD",
            size: "36 Go / 1 To",
            color: "Noir Sidéral",
            colorHex: "#111827",
            priceInCents: 51000000, // 510 000 DA
            stock: 2,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- PC FIXE GAMER : Custom Apex Beast
  const pcFixeGamer = await prisma.product.create({
    data: {
      name: "PC Gamer Apex Beast RTX 4080 Super",
      slug: "pc-gamer-apex-beast-rtx-4080",
      description:
        "Configuration ultime montée par nos techniciens : Processeur Intel Core i9-14900KF, Carte graphique NVIDIA GeForce RTX 4080 Super 16GB, Watercooling 360mm ARGB, Alimentation 850W Gold modulaire, Boîtier verre trempé panoramique.",
      images: [
        "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 52000000, // 520 000 DA
      categoryId: catDesktops.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "PCG-APX-32G-2TB",
            name: "32 Go DDR5 / 2 To NVMe",
            size: "32 Go / 2 To",
            color: "Verre RGB",
            colorHex: "#18181b",
            priceInCents: 52000000, // 520 000 DA
            stock: 3,
            isAvailable: true,
          },
          {
            sku: "PCG-APX-64G-4TB",
            name: "64 Go DDR5 / 4 To NVMe",
            size: "64 Go / 4 To",
            color: "Verre RGB",
            colorHex: "#18181b",
            priceInCents: 59000000, // 590 000 DA
            stock: 2,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- COMPOSANT 1 : ASUS TUF RTX 4070 Ti Super
  const gpuRtx = await prisma.product.create({
    data: {
      name: "ASUS TUF Gaming GeForce RTX 4070 Ti Super 16GB OC",
      slug: "asus-tuf-rtx-4070-ti-super-16gb",
      description:
        "Architecture NVIDIA Ada Lovelace, 16 Go GDDR6X, DLSS 3 et Ray Tracing de 3ème génération. Refroidissement massif 3 ventilateurs axiaux en aluminium brossé.",
      images: [
        "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 18500000, // 185 000 DA
      categoryId: catComponents.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "GPU-RTX-4070TIS-16G",
            name: "16 Go GDDR6X OC",
            size: "16 Go GDDR6X",
            color: "Gris Métal",
            colorHex: "#374151",
            priceInCents: 18500000, // 185 000 DA
            stock: 12,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- COMPOSANT 2 : AMD Ryzen 7 7800X3D
  const cpuRyzen = await prisma.product.create({
    data: {
      name: "Processeur AMD Ryzen 7 7800X3D (8C/16T, 104MB Cache)",
      slug: "amd-ryzen-7-7800x3d",
      description:
        "Le meilleur processeur gaming au monde grâce à la technologie 3D V-Cache d'AMD. 8 cœurs, 16 threads, fréquence jusqu'à 5.0 GHz sur socket AM5.",
      images: [
        "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 7500000, // 75 000 DA
      categoryId: catComponents.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "CPU-R7-7800X3D",
            name: "Boîte Officielle AM5",
            size: "Socket AM5",
            color: "Original Box",
            colorHex: "#d97706",
            priceInCents: 7500000, // 75 000 DA
            stock: 15,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- COMPOSANT 3 : SSD Samsung 990 PRO NVMe M.2
  const ssdSamsung = await prisma.product.create({
    data: {
      name: "SSD NVMe M.2 Samsung 990 PRO (7450 Mo/s)",
      slug: "ssd-samsung-990-pro-nvme-m2",
      description:
        "Vitesse de lecture séquentielle jusqu'à 7 450 Mo/s en interface PCIe 4.0. Idéal pour PS5 et PC Gaming ultra-rapide.",
      images: [
        "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 2200000, // 22 000 DA
      categoryId: catComponents.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "SSD-990PRO-1TB",
            name: "1 To PCIe 4.0",
            size: "1 To",
            color: "Noir",
            colorHex: "#111827",
            priceInCents: 2200000, // 22 000 DA
            stock: 25,
            isAvailable: true,
          },
          {
            sku: "SSD-990PRO-2TB",
            name: "2 To PCIe 4.0 Heatsink",
            size: "2 To",
            color: "Noir",
            colorHex: "#111827",
            priceInCents: 3800000, // 38 000 DA
            stock: 18,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- ÉCRAN : Samsung Odyssey G7 240Hz 2K
  const screenSamsung = await prisma.product.create({
    data: {
      name: "Écran Gamer Samsung Odyssey G7 27\" 240Hz 1ms 2K",
      slug: "samsung-odyssey-g7-27-240hz-2k",
      description:
        "Dalle QLED VA 2560x1440, courbure immersive 1000R, taux de rafraîchissement 240Hz, temps de réponse 1ms et certification HDR600. Compatible G-Sync & FreeSync Premium Pro.",
      images: [
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 8900000, // 89 000 DA
      categoryId: catScreens.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "SCR-ODY-G7-27",
            name: "27 pouces 240Hz 2K",
            size: "27 pouces",
            color: "Noir Mat",
            colorHex: "#18181b",
            priceInCents: 8900000, // 89 000 DA
            stock: 10,
            isAvailable: true,
          },
          {
            sku: "SCR-ODY-G7-32",
            name: "32 pouces 240Hz 2K",
            size: "32 pouces",
            color: "Noir Mat",
            colorHex: "#18181b",
            priceInCents: 11500000, // 115 000 DA
            stock: 5,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- PÉRIPHÉRIQUE 1 : Clavier Logitech G915 TKL
  const keyboardLogitech = await prisma.product.create({
    data: {
      name: "Clavier Mécanique Sans Fil Logitech G915 LIGHTSPEED TKL",
      slug: "logitech-g915-lightspeed-tkl",
      description:
        "Switches GL mécaniques ultra-plats haute performance, technologie sans fil LIGHTSPEED 1ms pro-grade, rétroéclairage RVB LIGHTSYNC et autonomie de 40 heures.",
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 3200000, // 32 000 DA
      categoryId: catPeripherals.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "KB-G915-TAC-BLK",
            name: "GL Tactile / Noir Carbone",
            size: "Format TKL",
            color: "Noir Carbone",
            colorHex: "#18181b",
            priceInCents: 3200000, // 32 000 DA
            stock: 20,
            isAvailable: true,
          },
          {
            sku: "KB-G915-LIN-WHT",
            name: "GL Linear / Blanc Pur",
            size: "Format TKL",
            color: "Blanc Pur",
            colorHex: "#f9fafb",
            priceInCents: 3400000, // 34 000 DA
            stock: 15,
            isAvailable: true,
          },
        ],
      },
    },
  });

  // --- PÉRIPHÉRIQUE 2 : Souris Logitech G Pro X Superlight 2
  const mouseLogitech = await prisma.product.create({
    data: {
      name: "Souris Gaming Sans Fil Logitech G Pro X Superlight 2",
      slug: "logitech-g-pro-x-superlight-2",
      description:
        "Poids plume de seulement 60 grammes, capteur optique HERO 2 jusqu'à 32 000 DPI, switches hybrides LIGHTFORCE et polling rate 4000Hz. L'icône de l'e-sport mondial.",
      images: [
        "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=800",
      ],
      basePriceInCents: 2450000, // 24 500 DA
      categoryId: catPeripherals.id,
      isPublished: true,
      variants: {
        create: [
          {
            sku: "MOU-GPX2-BLK",
            name: "Noir Carbone / 60g",
            size: "60g",
            color: "Noir Carbone",
            colorHex: "#111827",
            priceInCents: 2450000, // 24 500 DA
            stock: 25,
            isAvailable: true,
          },
          {
            sku: "MOU-GPX2-WHT",
            name: "Blanc Pur / 60g",
            size: "60g",
            color: "Blanc Pur",
            colorHex: "#f9fafb",
            priceInCents: 2450000, // 24 500 DA
            stock: 20,
            isAvailable: true,
          },
        ],
      },
    },
  });

  console.log("💻 10 Produits PC & Composants créés avec succès !");

  // 4. Codes Promo
  const couponWelcome = await prisma.coupon.create({
    data: {
      code: "GAMING10",
      description: "10% de réduction immédiate pour votre setup PC",
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderAmountInCents: 2000000, // Dès 20 000 DA
      maxUses: 500,
      isActive: true,
    },
  });

  const couponFixed = await prisma.coupon.create({
    data: {
      code: "SETUP5000",
      description: "5 000 DA offerts dès 100 000 DA d'achat",
      discountType: DiscountType.FIXED_AMOUNT,
      discountValue: 500000, // 5 000 DA
      minOrderAmountInCents: 10000000, // 100 000 DA
      maxUses: 100,
      isActive: true,
    },
  });

  console.log("🎟️ Coupons créés :", [couponWelcome.code, couponFixed.code]);

  // 5. Initialisation des 58 Wilayas d'Algérie
  await prisma.wilayaShipping.createMany({
    data: ALGERIA_WILAYAS.map((w) => ({
      id: w.id,
      code: w.code,
      name: w.name,
      homePriceInCents: w.homePriceInCents,
      deskPriceInCents: w.deskPriceInCents,
      isActive: true,
    })),
  });
  console.log("🚚 58 Wilayas d'Algérie initialisées avec succès.");

  // 6. Commandes d'exemple COD Algérie sur les produits PC
  const rogVariant = await prisma.productVariant.findFirst({ where: { sku: "ROG-G16-16G-512" } });
  const mouseVariant = await prisma.productVariant.findFirst({ where: { sku: "MOU-GPX2-BLK" } });

  if (rogVariant && mouseVariant) {
    // Commande 1 : À confirmer (Souris Gamer)
    await prisma.order.create({
      data: {
        orderNumber: "ORD-20261127-DZ01",
        customerName: "Mohamed Benali",
        customerEmail: "m.benali@gmail.com",
        customerPhone: "0550123456",
        shippingAddress: "Cité 500 logts, Bâtiment 4, Porte 12",
        wilaya: "16 - Alger",
        commune: "Bab Ezzouar",
        deliveryType: "HOME",
        status: OrderStatus.A_CONFIRMER,
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
        subtotalInCents: 2450000, // 24 500 DA
        discountInCents: 0,
        shippingInCents: 40000, // 400 DA (Alger Domicile)
        totalInCents: 2490000, // 24 900 DA
        items: {
          create: [
            {
              productId: mouseLogitech.id,
              variantId: mouseVariant.id,
              productName: mouseLogitech.name,
              variantName: mouseVariant.name,
              sku: mouseVariant.sku,
              unitPriceInCents: 2450000,
              quantity: 1,
              totalPriceInCents: 2450000,
            },
          ],
        },
      },
    });

    // Commande 2 : Confirmée (PC Portable ASUS ROG)
    await prisma.order.create({
      data: {
        orderNumber: "ORD-20261127-DZ02",
        customerName: "Amine Zerrouki",
        customerEmail: "amine.zerrouki@yahoo.fr",
        customerPhone: "0661223344",
        shippingAddress: "Bureau Yalidine Express Es-Senia",
        wilaya: "31 - Oran",
        commune: "Es-Senia",
        deliveryType: "DESK",
        status: OrderStatus.CONFIRMEE,
        paymentMethod: PaymentMethod.CASH_ON_DELIVERY,
        subtotalInCents: 26500000, // 265 000 DA
        discountInCents: 0,
        shippingInCents: 35000, // 350 DA (Oran Stop Desk)
        totalInCents: 26535000, // 265 350 DA
        items: {
          create: [
            {
              productId: asusRog.id,
              variantId: rogVariant.id,
              productName: asusRog.name,
              variantName: rogVariant.name,
              sku: rogVariant.sku,
              unitPriceInCents: 26500000,
              quantity: 1,
              totalPriceInCents: 26500000,
            },
          ],
        },
      },
    });

    console.log("📦 2 Commandes COD créées pour test WhatsApp et statuts.");
  }

  console.log("✅ Seed Informatique & PC terminé avec succès !");
}

main()
  .catch((e) => {
    console.error("❌ Erreur pendant le seed :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
