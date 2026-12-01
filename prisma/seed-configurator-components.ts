import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL est manquante dans l'environnement.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

interface ComponentData {
  name: string;
  slug: string;
  description: string;
  basePriceInCents: number;
  images: string[];
  variants: {
    sku: string;
    name: string;
    size?: string;
    color?: string;
    colorHex?: string;
    priceInCents: number;
    stock: number;
  }[];
}

async function main() {
  console.log("⚡ Début du peuplement des composants pour le Configurateur PC...");

  // 1. Récupération ou création de la catégorie "Composants PC"
  let catComponents = await prisma.category.findUnique({
    where: { slug: "composants" },
  });

  if (!catComponents) {
    catComponents = await prisma.category.create({
      data: {
        name: "Composants PC",
        slug: "composants",
        description: "Processeurs, cartes graphiques, cartes mères, RAM, SSD et boîtiers certifiés.",
        imageUrl: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800",
      },
    });
  }

  const components: ComponentData[] = [
    // --- PROCESSEURS ---
    {
      name: "AMD Ryzen 5 7600X (6C/12T, 5.3 GHz, AM5)",
      slug: "amd-ryzen-5-7600x",
      description: "Processeur gaming 6 cœurs / 12 threads sur architecture Zen 4, socket AM5. TDP 105W. Idéal pour configurations gaming équilibrées.",
      basePriceInCents: 4200000, // 42 000 DA
      images: ["https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CPU-R5-7600X",
          name: "Boîte Officielle AM5",
          size: "Socket AM5",
          color: "Gris Titane",
          colorHex: "#e2e8f0",
          priceInCents: 4200000,
          stock: 18,
        },
      ],
    },
    {
      name: "Intel Core i7-14700K (20C/28T, 5.6 GHz, LGA1700)",
      slug: "intel-core-i7-14700k",
      description: "Processeur hybride 20 cœurs (8 Performance + 12 Efficient), boost jusqu'à 5.6 GHz, socket LGA1700. Puissance extrême pour le gaming 4K et la création.",
      basePriceInCents: 8200000, // 82 000 DA
      images: ["https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CPU-I7-14700K",
          name: "Boîte Officielle LGA1700",
          size: "Socket LGA1700",
          color: "Bleu Intel",
          colorHex: "#0284c7",
          priceInCents: 8200000,
          stock: 10,
        },
      ],
    },
    {
      name: "Intel Core i5-14600KF (14C/20T, 5.3 GHz, LGA1700)",
      slug: "intel-core-i5-14600kf",
      description: "Processeur gaming 14 cœurs / 20 threads débloqué pour overclocking, socket LGA1700. Excellent rapport performances/prix.",
      basePriceInCents: 5400000, // 54 000 DA
      images: ["https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CPU-I5-14600KF",
          name: "Boîte Officielle LGA1700",
          size: "Socket LGA1700",
          color: "Bleu Intel",
          colorHex: "#0284c7",
          priceInCents: 5400000,
          stock: 14,
        },
      ],
    },

    // --- CARTES MÈRES ---
    {
      name: "MSI MAG B650 TOMAHAWK WIFI (Socket AM5, ATX)",
      slug: "msi-mag-b650-tomahawk-wifi",
      description: "Carte mère gaming ATX haut de gamme avec chipset AMD B650, VRM 14+2+1 phases, DDR5, Wi-Fi 6E, Bluetooth 5.3 et ports M.2 PCIe 4.0 renforcés.",
      basePriceInCents: 4600000, // 46 000 DA
      images: ["https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "MB-MSI-B650-TOMAHAWK",
          name: "Format ATX / DDR5",
          size: "Socket AM5",
          color: "Noir Militaire",
          colorHex: "#1e293b",
          priceInCents: 4600000,
          stock: 12,
        },
      ],
    },
    {
      name: "ASUS ROG STRIX B760-F GAMING WIFI (LGA1700, ATX)",
      slug: "asus-rog-strix-b760-f-wifi",
      description: "Carte mère gaming ROG pour processeurs Intel 13e & 14e génération, DDR5, PCIe 5.0, Wi-Fi 6E, éclairage Aura Sync RGB.",
      basePriceInCents: 4800000, // 48 000 DA
      images: ["https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "MB-ROG-B760F-WIFI",
          name: "Format ATX / DDR5",
          size: "Socket LGA1700",
          color: "Noir ROG",
          colorHex: "#0f172a",
          priceInCents: 4800000,
          stock: 9,
        },
      ],
    },
    {
      name: "Gigabyte B650M DS3H (Socket AM5, Micro-ATX)",
      slug: "gigabyte-b650m-ds3h",
      description: "Carte mère compacte Micro-ATX pour processeurs AMD Ryzen 7000/8000/9000, 4 slots DDR5, double M.2 PCIe 4.0 et réseau 2.5 GbE.",
      basePriceInCents: 3200000, // 32 000 DA
      images: ["https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "MB-GB-B650M-DS3H",
          name: "Format Micro-ATX",
          size: "Socket AM5",
          color: "Noir",
          colorHex: "#111827",
          priceInCents: 3200000,
          stock: 15,
        },
      ],
    },

    // --- CARTES GRAPHIQUES (GPU) ---
    {
      name: "MSI GeForce RTX 4060 Ti Ventus 2X Black 8GB OC",
      slug: "msi-rtx-4060-ti-ventus-8gb",
      description: "Carte graphique NVIDIA GeForce RTX 4060 Ti 8GB GDDR6, architecture Ada Lovelace, DLSS 3 et Ray Tracing haute vitesse. Consommation 160W.",
      basePriceInCents: 8800000, // 88 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "GPU-MSI-4060TI-8G",
          name: "8 Go GDDR6 OC",
          size: "8 Go GDDR6",
          color: "Noir",
          colorHex: "#1f2937",
          priceInCents: 8800000,
          stock: 14,
        },
      ],
    },
    {
      name: "Gigabyte GeForce RTX 4080 Super Gaming OC 16GB",
      slug: "gigabyte-rtx-4080-super-16gb",
      description: "Monstre de puissance graphique NVIDIA RTX 4080 Super 16GB GDDR6X, système de refroidissement Windforce 3X avec anneau RGB. Gaming 4K Ultra 120 FPS.",
      basePriceInCents: 24500000, // 245 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "GPU-GB-4080S-16G",
          name: "16 Go GDDR6X Gaming OC",
          size: "16 Go GDDR6X",
          color: "Noir & RGB",
          colorHex: "#0f172a",
          priceInCents: 24500000,
          stock: 6,
        },
      ],
    },
    {
      name: "Sapphire Pulse AMD Radeon RX 7800 XT 16GB",
      slug: "sapphire-pulse-rx-7800-xt-16gb",
      description: "Carte graphique AMD Radeon RX 7800 XT 16GB GDDR6, architecture RDNA 3, technologie FSR 3 et AMD HYPR-RX. Excellente pour le 1440p sans compromis.",
      basePriceInCents: 12800000, // 128 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "GPU-SAPH-7800XT-16G",
          name: "16 Go GDDR6 Pulse",
          size: "16 Go GDDR6",
          color: "Noir & Rouge Pulse",
          colorHex: "#991b1b",
          priceInCents: 12800000,
          stock: 8,
        },
      ],
    },

    // --- MÉMOIRE VIVE (RAM) ---
    {
      name: "Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz CL30",
      slug: "corsair-vengeance-rgb-32gb-ddr5",
      description: "Kit mémoire double canal 32 Go (2 x 16 Go) DDR5 cadencé à 6000 MHz CL30 optimisé AMD EXPO et Intel XMP 3.0 avec barre lumineuse RGB panoramique.",
      basePriceInCents: 2800000, // 28 000 DA
      images: ["https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "RAM-COR-32G-6000-RGB",
          name: "32 Go (2x16 Go) 6000MHz",
          size: "32 Go (2x16 Go)",
          color: "Noir RGB",
          colorHex: "#18181b",
          priceInCents: 2800000,
          stock: 20,
        },
      ],
    },
    {
      name: "Kingston Fury Beast 16GB (2x8GB) DDR5 5600MHz",
      slug: "kingston-fury-beast-16gb-ddr5",
      description: "Kit mémoire DDR5 16 Go (2 x 8 Go) 5600 MHz CL36 avec dissipateur thermique profil bas noir mat. Fiable, performant et économique.",
      basePriceInCents: 1600000, // 16 000 DA
      images: ["https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "RAM-KF-16G-5600",
          name: "16 Go (2x8 Go) 5600MHz",
          size: "16 Go (2x8 Go)",
          color: "Noir Mat",
          colorHex: "#27272a",
          priceInCents: 1600000,
          stock: 25,
        },
      ],
    },
    {
      name: "G.Skill Trident Z5 RGB 64GB (2x32GB) DDR5 6400MHz CL32",
      slug: "gskill-trident-z5-rgb-64gb-ddr5",
      description: "Kit mémoire ultra haute capacité et fréquence 64 Go (2 x 32 Go) DDR5 6400 MHz CL32 avec radiateur en aluminium brossé et bande RGB dynamique.",
      basePriceInCents: 5200000, // 52 000 DA
      images: ["https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "RAM-GSK-64G-6400-RGB",
          name: "64 Go (2x32 Go) 6400MHz",
          size: "64 Go (2x32 Go)",
          color: "Argent Métallisé",
          colorHex: "#e2e8f0",
          priceInCents: 5200000,
          stock: 7,
        },
      ],
    },

    // --- REFROIDISSEMENT CPU (COOLING) ---
    {
      name: "Watercooling NZXT Kraken 360 RGB Noir (AIO 360mm)",
      slug: "nzxt-kraken-360-rgb",
      description: "Kit de refroidissement liquide tout-en-un 360mm avec écran LCD personnalisable 1.54 pouces et 3 ventilateurs F120 RGB Core silencieux.",
      basePriceInCents: 4400000, // 44 000 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "AIO-NZXT-360-RGB",
          name: "Radiateur 360mm / Écran LCD",
          size: "360mm",
          color: "Noir Mat",
          colorHex: "#18181b",
          priceInCents: 4400000,
          stock: 8,
        },
      ],
    },
    {
      name: "DeepCool AK620 Digital (Ventirad Double Tour avec Écran)",
      slug: "deepcool-ak620-digital",
      description: "Ventirad double tour haute performance avec écran numérique affichant en temps réel la température et l'usage CPU. Capacité de dissipation 260W TDP.",
      basePriceInCents: 1800000, // 18 000 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "COOL-DC-AK620-DIGI",
          name: "Double Tour 120mm Digital",
          size: "Double Tour",
          color: "Noir",
          colorHex: "#1e293b",
          priceInCents: 1800000,
          stock: 12,
        },
      ],
    },
    {
      name: "Thermalright Peerless Assassin 120 SE ARGB",
      slug: "thermalright-peerless-assassin-120",
      description: "Le ventirad au rapport refroidissement/prix le plus impressionnant du marché. 6 caloducs en cuivre, double ventilateur PWM ARGB.",
      basePriceInCents: 950000, // 9 500 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "COOL-TR-PA120-ARGB",
          name: "Double Tour ARGB",
          size: "Double Tour 120mm",
          color: "Gris & ARGB",
          colorHex: "#475569",
          priceInCents: 950000,
          stock: 20,
        },
      ],
    },

    // --- STOCKAGE SSD ---
    {
      name: "SSD Kingston NV2 NVMe M.2 1 To (3500 Mo/s)",
      slug: "kingston-nv2-1tb-nvme",
      description: "SSD M.2 2280 NVMe PCIe 4.0 1 To, vitesse de lecture jusqu'à 3 500 Mo/s. Parfait pour une configuration gaming véloce et abordable.",
      basePriceInCents: 1250000, // 12 500 DA
      images: ["https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "SSD-KNV2-1TB",
          name: "1 To NVMe PCIe 4.0",
          size: "1 To",
          color: "Bleu Kingston",
          colorHex: "#1e40af",
          priceInCents: 1250000,
          stock: 30,
        },
      ],
    },

    // --- BOÎTIERS PC (CASE) ---
    {
      name: "Lian Li O11 Dynamic EVO RGB Verre Trempé (Noir)",
      slug: "lian-li-o11-dynamic-evo-noir",
      description: "Boîtier PC gamer emblématique à double chambre avec vue panoramique sans montant frontal, 2 bandes LED ARGB intégrées et espace pour 3 radiateurs 360mm.",
      basePriceInCents: 3600000, // 36 000 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CASE-LL-O11D-RGB-BLK",
          name: "Verre Panoramique Noir",
          size: "Moyen Tour ATX",
          color: "Noir Anodisé",
          colorHex: "#18181b",
          priceInCents: 3600000,
          stock: 8,
        },
      ],
    },
    {
      name: "Lian Li O11 Dynamic EVO RGB Verre Trempé (Blanc Neige)",
      slug: "lian-li-o11-dynamic-evo-blanc",
      description: "Édition Blanche immaculée du O11 Dynamic EVO RGB. Idéal pour les setups modernes 'White Gaming' avec gestion de câbles invisible.",
      basePriceInCents: 3750000, // 37 500 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CASE-LL-O11D-RGB-WHT",
          name: "Verre Panoramique Blanc",
          size: "Moyen Tour ATX",
          color: "Blanc Neige",
          colorHex: "#ffffff",
          priceInCents: 3750000,
          stock: 6,
        },
      ],
    },
    {
      name: "NZXT H5 Flow RGB ATX Mid-Tower Noir",
      slug: "nzxt-h5-flow-rgb-noir",
      description: "Boîtier compact optimisé pour le flux d'air avec panneau avant en mesh perforé, 2 ventilateurs RGB 140mm et ventilateur dédié pour carte graphique.",
      basePriceInCents: 2100000, // 21 000 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CASE-NZXT-H5-FLOW",
          name: "Mid-Tower Mesh Noir",
          size: "Moyen Tour ATX",
          color: "Noir Mat",
          colorHex: "#27272a",
          priceInCents: 2100000,
          stock: 12,
        },
      ],
    },
    {
      name: "Corsair 4000D Airflow Tempered Glass Noir",
      slug: "corsair-4000d-airflow-noir",
      description: "Le boîtier ATX le plus populaire, réputé pour son flux d'air exceptionnel, son système de câblage RapidRoute et sa vitre latérale en verre trempé.",
      basePriceInCents: 1950000, // 19 500 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "CASE-COR-4000D-BLK",
          name: "Airflow Verre Trempé",
          size: "Moyen Tour ATX",
          color: "Noir",
          colorHex: "#111827",
          priceInCents: 1950000,
          stock: 15,
        },
      ],
    },

    // --- ALIMENTATIONS (PSU) ---
    {
      name: "Corsair RM850x 850W 80+ Gold Modulaire ATX 3.0",
      slug: "corsair-rm850x-850w-gold",
      description: "Alimentation 850 Watts 100% modulaire certifiée 80 PLUS Gold avec condensateurs 105°C 100% japonais et connecteur PCIe 5.0 12VHPWR natif pour RTX 40.",
      basePriceInCents: 2900000, // 29 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "PSU-COR-RM850X",
          name: "850W 80+ Gold Modulaire",
          size: "850 Watts",
          color: "Noir",
          colorHex: "#18181b",
          priceInCents: 2900000,
          stock: 16,
        },
      ],
    },
    {
      name: "MSI MAG A750GL 750W 80+ Gold PCIe 5.0",
      slug: "msi-mag-a750gl-750w-gold",
      description: "Alimentation 750 Watts 80 PLUS Gold entièrement modulaire, prête pour cartes graphiques RTX série 40 avec câble jaune bicolore sécurisé.",
      basePriceInCents: 2200000, // 22 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "PSU-MSI-A750GL",
          name: "750W 80+ Gold Modulaire",
          size: "750 Watts",
          color: "Noir",
          colorHex: "#1f2937",
          priceInCents: 2200000,
          stock: 20,
        },
      ],
    },
    {
      name: "be quiet! Pure Power 12 M 1000W 80+ Gold",
      slug: "be-quiet-pure-power-12m-1000w",
      description: "Alimentation surpuissante 1000 Watts certifiée 80 PLUS Gold, compatibilité ATX 3.0 et PCIe 5.0, ventilation be quiet! ultra silencieuse 120mm.",
      basePriceInCents: 3900000, // 39 000 DA
      images: ["https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "PSU-BQ-1000W-GOLD",
          name: "1000W 80+ Gold Modulaire",
          size: "1000 Watts",
          color: "Noir",
          colorHex: "#18181b",
          priceInCents: 3900000,
          stock: 8,
        },
      ],
    },

    // --- SERVICE MONTAGE & TEST ---
    {
      name: "Montage Professionnel & Test de Stabilité Atelier",
      slug: "service-montage-test-pc",
      description: "Assemblage soigné des composants par nos techniciens certifiés : câble management sur mesure, mise à jour du dernier BIOS, tests de charge OCCT 1h et optimisation des courbes de ventilation.",
      basePriceInCents: 350000, // 3 500 DA
      images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800"],
      variants: [
        {
          sku: "SRV-MONTAGE-PC-PRO",
          name: "Montage Pro + Câblage + Tests OCCT",
          size: "Atelier Alger",
          color: "Service Certifié",
          colorHex: "#2563eb",
          priceInCents: 350000,
          stock: 999,
        },
      ],
    },
  ];

  for (const comp of components) {
    const existing = await prisma.product.findUnique({
      where: { slug: comp.slug },
      include: { variants: true },
    });

    if (existing) {
      console.log(`Produit ${comp.slug} existe déjà, mise à jour...`);
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: comp.name,
          description: comp.description,
          basePriceInCents: comp.basePriceInCents,
          images: comp.images,
          categoryId: catComponents.id,
          isPublished: true,
        },
      });
      // S'assurer que les variantes existent
      for (const variantData of comp.variants) {
        const vExisting = existing.variants.find((v) => v.sku === variantData.sku);
        if (!vExisting) {
          await prisma.productVariant.create({
            data: {
              ...variantData,
              productId: existing.id,
              isAvailable: true,
            },
          });
        }
      }
    } else {
      console.log(`Création du produit ${comp.slug}...`);
      await prisma.product.create({
        data: {
          name: comp.name,
          slug: comp.slug,
          description: comp.description,
          basePriceInCents: comp.basePriceInCents,
          images: comp.images,
          categoryId: catComponents.id,
          isPublished: true,
          variants: {
            create: comp.variants.map((v) => ({
              ...v,
              isAvailable: true,
            })),
          },
        },
      });
    }
  }

  console.log("✅ Tous les composants ont été enregistrés avec succès !");
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error("❌ Erreur pendant le seed :", err);
  process.exit(1);
});
