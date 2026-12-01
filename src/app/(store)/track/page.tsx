import type { Metadata } from "next";
import Link from "next/link";
import { getOrderByTrackingQuery } from "@/lib/services/order.service";
import { OrderTrackingView } from "@/components/store/order-tracking-view";
import { ChevronRight, Truck, ShieldCheck, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Suivi de Commande en Direct | TechZone Algérie",
  description:
    "Suivez l'état d'avancement de votre commande en direct : confirmation d'appel, préparation en atelier, prise en charge par le transporteur et livraison dans votre Wilaya.",
};

interface TrackPageProps {
  searchParams: Promise<{
    query?: string;
    order?: string;
    phone?: string;
  }>;
}

export default async function TrackOrderPage({ searchParams }: TrackPageProps) {
  const resolved = await searchParams;
  const initialSearch = (resolved.order || resolved.query || resolved.phone || "").trim();

  let initialOrder = null;
  if (initialSearch) {
    initialOrder = await getOrderByTrackingQuery(initialSearch);
  }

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
          Suivi de Commande
        </span>
      </nav>

      {/* En-tête */}
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
          Suivez votre Commande
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
          Saisissez votre numéro de commande ou votre numéro de téléphone pour consulter en temps réel l&apos;acheminement de votre colis.
        </p>
      </div>

      {/* Contenu principal */}
      <div className="mx-auto max-w-4xl">
        <OrderTrackingView
          initialQuery={initialSearch}
          initialOrder={initialOrder}
        />
      </div>
    </div>
  );
}
