import type { Metadata } from "next";
import Link from "next/link";
import { getConfiguratorCatalog } from "@/lib/services/configurator.service";
import { PcConfiguratorView } from "@/components/configurator/pc-configurator-view";
import { ChevronRight, Cpu, Sparkles, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Configurateur PC Gamer sur Mesure | TechZone Algérie",
  description:
    "Assemblez et personnalisez votre PC Gamer pièce par pièce. Compatibilité vérifiée, montage expert offert, garantie atelier et livraison 58 Wilayas COD.",
};

export default async function ConfiguratorPage() {
  const { slots, partsBySlot, presets } = await getConfiguratorCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Fil d'Ariane */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-emerald-600 transition-colors">
          Accueil
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-emerald-600 transition-colors">
          Boutique
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-white">
          Configurateur PC Sur Mesure
        </span>
      </nav>

      {/* En-tête de la page */}
      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
          Configurateur PC Gamer &amp; Station de Travail
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-zinc-400 max-w-3xl leading-relaxed">
          Choisissez chaque composant selon vos besoins et votre budget. Calcul automatique de puissance, vérification de compatibilité en temps réel et expédition dans les 58 Wilayas avec paiement à la livraison (COD).
        </p>
      </div>

      {/* Vue interactive du configurateur */}
      <PcConfiguratorView
        slots={slots}
        partsBySlot={partsBySlot}
        presets={presets}
      />
    </div>
  );
}
