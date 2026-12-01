import { db } from "@/lib/db";
import { cache } from "react";

export type ComponentSlot =
  | "cpu"
  | "motherboard"
  | "ram"
  | "gpu"
  | "cooler"
  | "storage"
  | "case"
  | "psu"
  | "service";

export interface SlotMeta {
  id: ComponentSlot;
  label: string;
  shortName: string;
  description: string;
  iconName: string;
  required: boolean;
  order: number;
}

export interface ConfiguratorPart {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  brand: string;
  slot: ComponentSlot;
  priceInCents: number;
  image: string;
  stock: number;
  sku: string;
  specs: {
    socket?: "AM5" | "LGA1700";
    chipset?: string;
    ramType?: "DDR5" | "DDR4";
    wattage?: number;
    psuWattage?: number;
    format?: string;
    vram?: string;
    capacity?: string;
    speed?: string;
  };
}

export interface ConfiguratorPreset {
  id: string;
  name: string;
  subtitle: string;
  targetResolution: "1080p" | "1440p" | "4K";
  badge: string;
  description: string;
  slotSelections: Partial<Record<ComponentSlot, string>>; // slot -> product slug
}

export const CONFIGURATOR_SLOTS: SlotMeta[] = [
  {
    id: "cpu",
    label: "Processeur (CPU)",
    shortName: "Processeur",
    description: "Le cœur de calcul de votre machine gaming",
    iconName: "Cpu",
    required: true,
    order: 1,
  },
  {
    id: "motherboard",
    label: "Carte Mère",
    shortName: "Carte Mère",
    description: "La colonne vertébrale reliant vos composants",
    iconName: "CircuitBoard",
    required: true,
    order: 2,
  },
  {
    id: "ram",
    label: "Mémoire Vive (RAM)",
    shortName: "RAM",
    description: "Mémoire ultra-rapide pour fluidité et multitâche",
    iconName: "MemoryStick",
    required: true,
    order: 3,
  },
  {
    id: "gpu",
    label: "Carte Graphique (GPU)",
    shortName: "Carte Graphique",
    description: "La puissance graphique pour vos jeux et rendus 3D",
    iconName: "Layers",
    required: true,
    order: 4,
  },
  {
    id: "cooler",
    label: "Refroidissement CPU",
    shortName: "Refroidissement",
    description: "Ventirad ou Watercooling AIO pour garder le CPU au frais",
    iconName: "Fan",
    required: true,
    order: 5,
  },
  {
    id: "storage",
    label: "Disque SSD NVMe",
    shortName: "Stockage",
    description: "Démarrage instantané et chargement rapide de vos jeux",
    iconName: "HardDrive",
    required: true,
    order: 6,
  },
  {
    id: "case",
    label: "Boîtier PC",
    shortName: "Boîtier",
    description: "Esthétique, vue panoramique et flux d'air optimisé",
    iconName: "Box",
    required: true,
    order: 7,
  },
  {
    id: "psu",
    label: "Alimentation (PSU)",
    shortName: "Alimentation",
    description: "Courant certifié 80 PLUS pour la longévité de votre setup",
    iconName: "Zap",
    required: true,
    order: 8,
  },
  {
    id: "service",
    label: "Montage & Tests Atelier",
    shortName: "Montage Pro",
    description: "Assemblage soigné, câble management et tests de charge 1h",
    iconName: "Wrench",
    required: false,
    order: 9,
  },
];

// Mapping des spécifications techniques par slug de produit
const PRODUCT_SPEC_MAP: Record<string, { slot: ComponentSlot; brand: string; specs: ConfiguratorPart["specs"] }> = {
  // CPUs
  "amd-ryzen-7-7800x3d": {
    slot: "cpu",
    brand: "AMD",
    specs: { socket: "AM5", wattage: 120, ramType: "DDR5", speed: "5.0 GHz (8C/16T)" },
  },
  "amd-ryzen-5-7600x": {
    slot: "cpu",
    brand: "AMD",
    specs: { socket: "AM5", wattage: 105, ramType: "DDR5", speed: "5.3 GHz (6C/12T)" },
  },
  "intel-core-i7-14700k": {
    slot: "cpu",
    brand: "Intel",
    specs: { socket: "LGA1700", wattage: 253, ramType: "DDR5", speed: "5.6 GHz (20C/28T)" },
  },
  "intel-core-i5-14600kf": {
    slot: "cpu",
    brand: "Intel",
    specs: { socket: "LGA1700", wattage: 181, ramType: "DDR5", speed: "5.3 GHz (14C/20T)" },
  },

  // Cartes Mères
  "msi-mag-b650-tomahawk-wifi": {
    slot: "motherboard",
    brand: "MSI",
    specs: { socket: "AM5", chipset: "AMD B650", ramType: "DDR5", format: "ATX" },
  },
  "asus-rog-strix-b760-f-wifi": {
    slot: "motherboard",
    brand: "ASUS ROG",
    specs: { socket: "LGA1700", chipset: "Intel B760", ramType: "DDR5", format: "ATX" },
  },
  "gigabyte-b650m-ds3h": {
    slot: "motherboard",
    brand: "Gigabyte",
    specs: { socket: "AM5", chipset: "AMD B650", ramType: "DDR5", format: "Micro-ATX" },
  },

  // RAM
  "corsair-vengeance-rgb-32gb-ddr5": {
    slot: "ram",
    brand: "Corsair",
    specs: { ramType: "DDR5", capacity: "32 Go (2x16 Go)", speed: "6000 MHz CL30" },
  },
  "kingston-fury-beast-16gb-ddr5": {
    slot: "ram",
    brand: "Kingston",
    specs: { ramType: "DDR5", capacity: "16 Go (2x8 Go)", speed: "5600 MHz" },
  },
  "gskill-trident-z5-rgb-64gb-ddr5": {
    slot: "ram",
    brand: "G.Skill",
    specs: { ramType: "DDR5", capacity: "64 Go (2x32 Go)", speed: "6400 MHz CL32" },
  },

  // GPUs
  "asus-tuf-rtx-4070-ti-super-16gb": {
    slot: "gpu",
    brand: "ASUS TUF",
    specs: { vram: "16 Go GDDR6X", wattage: 285 },
  },
  "msi-rtx-4060-ti-ventus-8gb": {
    slot: "gpu",
    brand: "MSI",
    specs: { vram: "8 Go GDDR6", wattage: 160 },
  },
  "gigabyte-rtx-4080-super-16gb": {
    slot: "gpu",
    brand: "Gigabyte",
    specs: { vram: "16 Go GDDR6X", wattage: 320 },
  },
  "sapphire-pulse-rx-7800-xt-16gb": {
    slot: "gpu",
    brand: "Sapphire",
    specs: { vram: "16 Go GDDR6", wattage: 260 },
  },

  // Cooling
  "nzxt-kraken-360-rgb": {
    slot: "cooler",
    brand: "NZXT",
    specs: { format: "Watercooling 360mm", speed: "Écran LCD RGB" },
  },
  "deepcool-ak620-digital": {
    slot: "cooler",
    brand: "DeepCool",
    specs: { format: "Ventirad Double Tour", speed: "Écran Digital Température" },
  },
  "thermalright-peerless-assassin-120": {
    slot: "cooler",
    brand: "Thermalright",
    specs: { format: "Ventirad Double Tour 120mm", speed: "Dual ARGB" },
  },

  // Stockage
  "ssd-samsung-990-pro-nvme-m2": {
    slot: "storage",
    brand: "Samsung",
    specs: { capacity: "1 To / 2 To", speed: "7 450 Mo/s (PCIe 4.0)" },
  },
  "kingston-nv2-1tb-nvme": {
    slot: "storage",
    brand: "Kingston",
    specs: { capacity: "1 To", speed: "3 500 Mo/s (PCIe 4.0)" },
  },

  // Boîtiers
  "lian-li-o11-dynamic-evo-noir": {
    slot: "case",
    brand: "Lian Li",
    specs: { format: "Moyen Tour ATX", capacity: "Verre Panoramique Noir" },
  },
  "lian-li-o11-dynamic-evo-blanc": {
    slot: "case",
    brand: "Lian Li",
    specs: { format: "Moyen Tour ATX", capacity: "Verre Panoramique Blanc" },
  },
  "nzxt-h5-flow-rgb-noir": {
    slot: "case",
    brand: "NZXT",
    specs: { format: "Mid-Tower Mesh", capacity: "2x 140mm RGB" },
  },
  "corsair-4000d-airflow-noir": {
    slot: "case",
    brand: "Corsair",
    specs: { format: "Moyen Tour ATX", capacity: "Airflow Verre Trempé" },
  },

  // Alimentations
  "corsair-rm850x-850w-gold": {
    slot: "psu",
    brand: "Corsair",
    specs: { psuWattage: 850, format: "100% Modulaire 80+ Gold" },
  },
  "msi-mag-a750gl-750w-gold": {
    slot: "psu",
    brand: "MSI",
    specs: { psuWattage: 750, format: "Modulaire 80+ Gold (PCIe 5.0)" },
  },
  "be-quiet-pure-power-12m-1000w": {
    slot: "psu",
    brand: "be quiet!",
    specs: { psuWattage: 1000, format: "100% Modulaire 80+ Gold ATX 3.0" },
  },

  // Service
  "service-montage-test-pc": {
    slot: "service",
    brand: "TechZone Atelier",
    specs: { capacity: "Montage + Câblage + Tests OCCT 1h" },
  },
};

export const CONFIGURATOR_PRESETS: ConfiguratorPreset[] = [
  {
    id: "preset-esport",
    name: "Setup E-Sport & 1080p Compétitif",
    subtitle: "Fluidité maximale sur CS2, Valorant, Warzone & Fortnite",
    targetResolution: "1080p",
    badge: "Budget Équilibré",
    description: "Le combo idéal pour jouer à plus de 160 FPS en 1080p/1440p sans se ruiner.",
    slotSelections: {
      cpu: "amd-ryzen-5-7600x",
      motherboard: "gigabyte-b650m-ds3h",
      ram: "kingston-fury-beast-16gb-ddr5",
      gpu: "msi-rtx-4060-ti-ventus-8gb",
      cooler: "thermalright-peerless-assassin-120",
      storage: "kingston-nv2-1tb-nvme",
      case: "nzxt-h5-flow-rgb-noir",
      psu: "msi-mag-a750gl-750w-gold",
      service: "service-montage-test-pc",
    },
  },
  {
    id: "preset-gamer-2k",
    name: "Setup Gamer Pro 2K / 1440p Ultra",
    subtitle: "Le combo ultime Ryzen 7 7800X3D + RTX 4070 Ti Super",
    targetResolution: "1440p",
    badge: "Recommandé Gamers",
    description: "Des graphismes au maximum avec Ray Tracing et DLSS 3 dans tous les titres récents.",
    slotSelections: {
      cpu: "amd-ryzen-7-7800x3d",
      motherboard: "msi-mag-b650-tomahawk-wifi",
      ram: "corsair-vengeance-rgb-32gb-ddr5",
      gpu: "asus-tuf-rtx-4070-ti-super-16gb",
      cooler: "deepcool-ak620-digital",
      storage: "ssd-samsung-990-pro-nvme-m2",
      case: "lian-li-o11-dynamic-evo-noir",
      psu: "corsair-rm850x-850w-gold",
      service: "service-montage-test-pc",
    },
  },
  {
    id: "preset-ultimate-4k",
    name: "Setup Beast 4K Ultra & Streaming",
    subtitle: "RTX 4080 Super 16GB • Watercooling 360mm • 64GB DDR5",
    targetResolution: "4K",
    badge: "Puissance Maximale",
    description: "Station ultime pour le jeu 4K sans compromis, le rendu 3D lourd et le montage vidéo 4K/8K.",
    slotSelections: {
      cpu: "intel-core-i7-14700k",
      motherboard: "asus-rog-strix-b760-f-wifi",
      ram: "gskill-trident-z5-rgb-64gb-ddr5",
      gpu: "gigabyte-rtx-4080-super-16gb",
      cooler: "nzxt-kraken-360-rgb",
      storage: "ssd-samsung-990-pro-nvme-m2",
      case: "lian-li-o11-dynamic-evo-blanc",
      psu: "be-quiet-pure-power-12m-1000w",
      service: "service-montage-test-pc",
    },
  },
];

const FALLBACK_COMPONENTS: Array<{
  slug: string;
  name: string;
  priceInCents: number;
  image: string;
  sku: string;
}> = [
  // CPUs
  { slug: "amd-ryzen-5-7600x", name: "AMD Ryzen 5 7600X (6C/12T, 5.3 GHz, AM5)", priceInCents: 4200000, image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=800", sku: "CPU-R5-7600X" },
  { slug: "amd-ryzen-7-7800x3d", name: "AMD Ryzen 7 7800X3D (8C/16T, 3D V-Cache, AM5)", priceInCents: 6800000, image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=800", sku: "CPU-R7-7800X3D" },
  { slug: "intel-core-i7-14700k", name: "Intel Core i7-14700K (20C/28T, 5.6 GHz, LGA1700)", priceInCents: 8200000, image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800", sku: "CPU-I7-14700K" },
  { slug: "intel-core-i5-14600kf", name: "Intel Core i5-14600KF (14C/20T, 5.3 GHz, LGA1700)", priceInCents: 4900000, image: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&q=80&w=800", sku: "CPU-I5-14600KF" },

  // Cartes Mères
  { slug: "msi-mag-b650-tomahawk-wifi", name: "MSI MAG B650 TOMAHAWK WIFI (DDR5, AM5)", priceInCents: 3600000, image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800", sku: "MB-MSI-B650-TOM" },
  { slug: "asus-rog-strix-b760-f-wifi", name: "ASUS ROG STRIX B760-F GAMING WIFI (LGA1700)", priceInCents: 4400000, image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800", sku: "MB-ASUS-B760F" },
  { slug: "gigabyte-b650m-ds3h", name: "Gigabyte B650M DS3H (Micro-ATX, AM5)", priceInCents: 2450000, image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800", sku: "MB-GIGA-B650M" },

  // RAM
  { slug: "corsair-vengeance-rgb-32gb-ddr5", name: "Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz", priceInCents: 2150000, image: "https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800", sku: "RAM-CORSAIR-32GB" },
  { slug: "kingston-fury-beast-16gb-ddr5", name: "Kingston Fury Beast 16GB (2x8GB) DDR5 5600MHz", priceInCents: 1190000, image: "https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800", sku: "RAM-KINGSTON-16GB" },
  { slug: "gskill-trident-z5-rgb-64gb-ddr5", name: "G.Skill Trident Z5 RGB 64GB (2x32GB) DDR5 6400MHz", priceInCents: 3950000, image: "https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&q=80&w=800", sku: "RAM-GSKILL-64GB" },

  // GPUs
  { slug: "msi-rtx-4060-ti-ventus-8gb", name: "MSI GeForce RTX 4060 Ti Ventus 2X Black 8GB", priceInCents: 7800000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "GPU-MSI-4060TI" },
  { slug: "asus-tuf-rtx-4070-ti-super-16gb", name: "ASUS TUF Gaming GeForce RTX 4070 Ti SUPER 16GB", priceInCents: 16500000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "GPU-ASUS-4070TIS" },
  { slug: "gigabyte-rtx-4080-super-16gb", name: "Gigabyte GeForce RTX 4080 SUPER Gaming OC 16GB", priceInCents: 21500000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "GPU-GIGA-4080S" },
  { slug: "sapphire-pulse-rx-7800-xt-16gb", name: "Sapphire Pulse AMD Radeon RX 7800 XT 16GB", priceInCents: 10900000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "GPU-SAPH-7800XT" },

  // Cooling
  { slug: "thermalright-peerless-assassin-120", name: "Thermalright Peerless Assassin 120 SE ARGB", priceInCents: 690000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "COOL-THERMALRIGHT-PA120" },
  { slug: "deepcool-ak620-digital", name: "DeepCool AK620 Digital (Affichage Température)", priceInCents: 1250000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "COOL-DEEPCOOL-AK620D" },
  { slug: "nzxt-kraken-360-rgb", name: "NZXT Kraken 360 RGB Watercooling AIO (Écran LCD)", priceInCents: 3750000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "COOL-NZXT-KRAKEN360" },

  // Stockage
  { slug: "kingston-nv2-1tb-nvme", name: "SSD Kingston NV2 1 To NVMe PCIe 4.0 M.2", priceInCents: 980000, image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=800", sku: "SSD-KINGSTON-1TB" },
  { slug: "ssd-samsung-990-pro-nvme-m2", name: "SSD Samsung 990 PRO 2 To NVMe M.2 (7450 Mo/s)", priceInCents: 2650000, image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&q=80&w=800", sku: "SSD-SAMSUNG-990PRO-2TB" },

  // Boîtiers
  { slug: "nzxt-h5-flow-rgb-noir", name: "Boîtier NZXT H5 Flow RGB Noir (Verre Trempé)", priceInCents: 1590000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "CASE-NZXT-H5-NOIR" },
  { slug: "corsair-4000d-airflow-noir", name: "Boîtier Corsair 4000D Airflow Noir", priceInCents: 1650000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "CASE-CORSAIR-4000D-NOIR" },
  { slug: "lian-li-o11-dynamic-evo-noir", name: "Boîtier Lian Li O11 Dynamic EVO Noir", priceInCents: 2650000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "CASE-LIANLI-O11-NOIR" },
  { slug: "lian-li-o11-dynamic-evo-blanc", name: "Boîtier Lian Li O11 Dynamic EVO Blanc", priceInCents: 2750000, image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&q=80&w=800", sku: "CASE-LIANLI-O11-BLANC" },

  // Alimentations
  { slug: "msi-mag-a750gl-750w-gold", name: "Alimentation MSI MAG A750GL 750W 80+ Gold PCIe 5.0", priceInCents: 1690000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "PSU-MSI-750W-GOLD" },
  { slug: "corsair-rm850x-850w-gold", name: "Alimentation Corsair RM850x 850W 80+ Gold Modulaire", priceInCents: 2250000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "PSU-CORSAIR-850W-GOLD" },
  { slug: "be-quiet-pure-power-12m-1000w", name: "Alimentation be quiet! Pure Power 12 M 1000W 80+ Gold", priceInCents: 2950000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "PSU-BEQUIET-1000W-GOLD" },

  // Service
  { slug: "service-montage-test-pc", name: "Prestation Montage Expert + Câblage + Tests OCCT 1h", priceInCents: 450000, image: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&q=80&w=800", sku: "SRV-MONTAGE-PC" },
];

/**
 * Récupère l'ensemble des composants disponibles en base et les classe par slot.
 * En cas d'indisponibilité temporaire de la base de données, utilise le catalogue de secours.
 */
export const getConfiguratorCatalog = cache(async (): Promise<{
  slots: SlotMeta[];
  partsBySlot: Record<ComponentSlot, ConfiguratorPart[]>;
  presets: ConfiguratorPreset[];
}> => {
  const partsBySlot: Record<ComponentSlot, ConfiguratorPart[]> = {
    cpu: [],
    motherboard: [],
    ram: [],
    gpu: [],
    cooler: [],
    storage: [],
    case: [],
    psu: [],
    service: [],
  };

  let products: Array<{
    id: string;
    slug: string;
    name: string;
    images: string[];
    variants: Array<{
      id: string;
      priceInCents: number;
      stock: number;
      sku: string;
      isAvailable: boolean;
    }>;
  }> = [];

  try {
    products = await db.product.findMany({
      where: {
        isPublished: true,
        slug: {
          in: Object.keys(PRODUCT_SPEC_MAP),
        },
      },
      include: {
        variants: {
          where: {
            isAvailable: true,
          },
          orderBy: {
            priceInCents: "asc",
          },
        },
      },
    });
  } catch (error) {
    console.warn("Notice: Base de données inaccessible pour le configurateur, activation du catalogue autonome:", error);
  }

  // Si des produits existent en base, on les charge
  if (products.length > 0) {
    for (const product of products) {
      const meta = PRODUCT_SPEC_MAP[product.slug];
      if (!meta) continue;

      for (const variant of product.variants) {
        const part: ConfiguratorPart = {
          productId: product.id,
          variantId: variant.id,
          slug: product.slug,
          name: product.name,
          brand: meta.brand,
          slot: meta.slot,
          priceInCents: variant.priceInCents,
          image: product.images[0] || "",
          stock: variant.stock,
          sku: variant.sku,
          specs: meta.specs,
        };

        partsBySlot[meta.slot].push(part);
      }
    }
  } else {
    // Catalogue de secours autonome pour assurer une disponibilité 100% sans interruption
    for (const comp of FALLBACK_COMPONENTS) {
      const meta = PRODUCT_SPEC_MAP[comp.slug];
      if (!meta) continue;

      const part: ConfiguratorPart = {
        productId: `fallback-${comp.slug}`,
        variantId: `fallback-var-${comp.slug}`,
        slug: comp.slug,
        name: comp.name,
        brand: meta.brand,
        slot: meta.slot,
        priceInCents: comp.priceInCents,
        image: comp.image,
        stock: 15,
        sku: comp.sku,
        specs: meta.specs,
      };

      partsBySlot[meta.slot].push(part);
    }
  }

  // Tri par prix croissant au sein de chaque slot
  Object.keys(partsBySlot).forEach((slot) => {
    partsBySlot[slot as ComponentSlot].sort((a, b) => a.priceInCents - b.priceInCents);
  });

  return {
    slots: CONFIGURATOR_SLOTS,
    partsBySlot,
    presets: CONFIGURATOR_PRESETS,
  };
});
