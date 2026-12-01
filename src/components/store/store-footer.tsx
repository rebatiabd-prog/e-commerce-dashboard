import Link from "next/link";
import { Cpu } from "lucide-react";
import type { StoreSettingsData } from "@/lib/services/settings.service";

interface StoreFooterProps {
  settings?: StoreSettingsData;
}

export function StoreFooter({ settings }: StoreFooterProps) {
  const companyName = settings?.companyName || "TechZone PC Gaming";
  const logoUrl = settings?.logoUrl || null;
  const description =
    settings?.description ||
    "N°1 du PC Gaming, PC Portables et Composants Informatiques en Algérie. Livraison 58 Wilayas & Paiement à la livraison.";

  return (
    <footer className="border-t border-[#3f3d4b] bg-[#1b1a20] text-zinc-300">
      {/* Main Footer Links & Copyright */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div>
            <div className="flex items-center gap-2">
              <div className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-emerald-600 text-white shadow-2xs">
                {logoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoUrl}
                    alt={companyName}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Cpu className="h-4 w-4" />
                )}
              </div>
              <span className="text-sm font-black tracking-tight text-white">{companyName}</span>
            </div>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
            <Link href="/" className="hover:text-emerald-300 transition-colors">Accueil</Link>
            <Link href="/products" className="hover:text-emerald-300 transition-colors">Boutique</Link>
            <Link href="/configurateur" className="hover:text-emerald-300 transition-colors">Configurateur PC</Link>
            <Link href="/track" className="hover:text-emerald-300 transition-colors">Suivi de Commande</Link>
            <Link href="/account/orders" className="hover:text-emerald-300 transition-colors">Mes Commandes</Link>
          </div>
        </div>

        <div className="mt-8 border-t border-[#3f3d4b]/70 pt-6 text-center text-[11px] text-zinc-500">
          © {new Date().getFullYear()} {companyName}. Tous droits réservés &bull; Spécialiste PC Gamer &amp; Hardware Algérie.
        </div>
      </div>
    </footer>
  );
}
