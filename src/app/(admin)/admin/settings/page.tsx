import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/services/settings.service";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = {
  title: "Paramètres de l'Entreprise | Administration",
};

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Paramètres Généraux
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          Gérez le nom de votre marque, la photo ou le logo de votre entreprise, ainsi que vos informations de contact.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}
