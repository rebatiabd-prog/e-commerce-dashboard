import { db } from "@/lib/db";
import type { UpdateStoreSettingsInput } from "@/validations/settings";

export interface StoreSettingsData {
  id: string;
  companyName: string;
  logoUrl: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  freeShippingInCents: number;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const DEFAULT_SETTINGS: StoreSettingsData = {
  id: "default",
  companyName: "TechZone PC Gaming",
  logoUrl: null,
  contactEmail: "contact@techzone-dz.com",
  contactPhone: "0550 12 34 56",
  freeShippingInCents: 1000000,
  description: "N°1 du PC Gaming, PC Portables et Composants Informatiques en Algérie. Livraison 58 Wilayas & Paiement à la livraison.",
  createdAt: new Date(),
  updatedAt: new Date(),
};

/**
 * Récupère les paramètres de l'entreprise depuis la base de données.
 * Si aucun enregistrement n'existe encore, retourne la configuration par défaut avec résilience.
 */
export async function getStoreSettings(): Promise<StoreSettingsData> {
  try {
    if (!db.storeSettings) {
      return DEFAULT_SETTINGS;
    }

    return await db.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        companyName: DEFAULT_SETTINGS.companyName,
        logoUrl: DEFAULT_SETTINGS.logoUrl,
        contactEmail: DEFAULT_SETTINGS.contactEmail,
        contactPhone: DEFAULT_SETTINGS.contactPhone,
        freeShippingInCents: DEFAULT_SETTINGS.freeShippingInCents,
        description: DEFAULT_SETTINGS.description,
      },
    });
  } catch (error) {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Met à jour les paramètres de l'entreprise via upsert sur le singleton 'default'.
 */
export async function updateStoreSettings(data: UpdateStoreSettingsInput): Promise<StoreSettingsData> {
  if (!db.storeSettings) {
    return {
      id: "default",
      companyName: data.companyName,
      logoUrl: data.logoUrl || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      freeShippingInCents: data.freeShippingInCents,
      description: data.description || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  return db.storeSettings.upsert({
    where: { id: "default" },
    update: {
      companyName: data.companyName,
      logoUrl: data.logoUrl || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      freeShippingInCents: data.freeShippingInCents,
      description: data.description || null,
    },
    create: {
      id: "default",
      companyName: data.companyName,
      logoUrl: data.logoUrl || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      freeShippingInCents: data.freeShippingInCents,
      description: data.description || null,
    },
  });
}
