import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getWilayasShipping } from "@/lib/services/shipping.service";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Paiement Sécurisé | TechZone PC Gaming",
  description: "Finalisez votre commande en toute sécurité avec paiement à la livraison partout en Algérie.",
};

export default async function CheckoutPage() {
  const [currentUser, wilayas] = await Promise.all([
    getCurrentUser(),
    getWilayasShipping(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Fil d'Ariane */}
      <nav className="mb-8 flex items-center gap-1.5 text-xs text-zinc-400">
        <Link href="/" className="hover:text-emerald-600 transition-colors">
          Accueil
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-emerald-600 transition-colors">
          Boutique
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-semibold text-white">
          Tunnel de commande sécurisé (COD)
        </span>
      </nav>

      <div className="mb-8">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          Finalisation de commande (Livraison 58 Wilayas)
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Paiement en espèces à la livraison &bull; Vérification du matériel à réception &bull; Expédition express
        </p>
      </div>

      <CheckoutView initialUser={currentUser} wilayas={wilayas} />
    </div>
  );
}
