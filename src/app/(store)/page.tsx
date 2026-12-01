import Link from "next/link";
import Image from "next/image";
import { getPublishedProducts } from "@/lib/services/product.service";
import { getAllCategories } from "@/lib/services/category.service";
import { ProductCard } from "@/components/store/product-card";
import { ProductCarousel } from "@/components/store/product-carousel";
import { BentoShowcase } from "@/components/store/bento-showcase";
import { FAQSection } from "@/components/store/faq-section";
import { HomeBackground } from "@/components/store/home-background";
import {
  ArrowRight,
  Cpu,
  ShoppingBag,
} from "lucide-react";

export const revalidate = 60; // ISR 60 secondes

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getPublishedProducts().catch(() => []),
    getAllCategories().catch(() => []),
  ]);

  const newArrivals = products.slice(0, 10);
  const popularProducts = products.length > 6 ? products.slice(6, 12) : products.slice(0, 6);

  return (
    <div className="relative flex flex-col bg-[#222128] text-zinc-100 overflow-hidden">
      <HomeBackground />

      {/* Contenu principal démarrant par une petite bannière puis les Nouveautés */}
      <div className="relative z-10 flex flex-col gap-12 sm:gap-16 pt-6 sm:pt-8 pb-16 sm:pb-24">
        {/* Petite Bannière d'Accueil Compacte */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <div className="relative flex min-h-[170px] sm:min-h-[200px] items-center justify-between overflow-hidden rounded-2xl border border-[#3f3d4b] bg-[#1c1b22] px-6 py-6 sm:px-10 shadow-xl">
            <Image
              src="/images/bento/gpu-hero.jpg"
              alt="Hardware & PC Gamer TechZone"
              fill
              className="object-cover object-center opacity-55"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14131a]/95 via-[#14131a]/75 to-transparent" />

            <div className="relative z-10 max-w-xl">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                TechZone Algérie &bull; Livraison 58 Wilayas
              </p>
              <h2 className="mt-1 text-lg sm:text-2xl font-black tracking-tight text-white">
                PC Gamer, Composants &amp; Périphériques Certifiés
              </h2>
              <div className="mt-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-500 border-b-[3px] border-b-blue-800 bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all duration-150 hover:bg-blue-500 active:translate-y-[1px] active:border-b"
                >
                  <span>Explorer la Boutique</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section NOUVEAUTÉS - SIMPLE & OUVERTE */}
        <section id="nouveautes" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                Les Nouveautés Gaming &amp; Hardware
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                Dernières cartes graphiques RTX série 40, processeurs AMD Ryzen 7000/Intel 14e Gen et composants d&apos;exception fraîchement réceptionnés.
              </p>
            </div>
            <Link
              href="/products?sort=newest"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#4a4759] border-b-[3px] border-b-[#18171f] bg-[#343240] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-zinc-100 shadow-sm transition-all duration-150 hover:bg-[#3d3a4b] hover:border-blue-500/50 hover:text-white active:translate-y-[1px] active:border-b shrink-0"
            >
              <span>Voir toutes les nouveautés</span>
              <ArrowRight className="h-3.5 w-3.5 text-blue-400 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ProductCarousel products={newArrivals} badge="Nouveau" />
        </section>

        {/* Bannière Interactive Configurateur PC */}
        <section id="catalogue" className="mx-auto w-full max-w-[1536px] px-3 sm:px-6 lg:px-8">
          <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-800/80 bg-slate-950 p-5 sm:p-7 md:p-8 text-white shadow-2xl min-h-[180px] sm:min-h-[210px] md:min-h-[230px] flex items-center">
            {/* Image de fond avec le setup PC gaming */}
            <Image
              src="/images/configurator-banner.jpg"
              alt="Configuration PC Gamer sur mesure"
              fill
              className="object-cover object-right md:object-center transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 1536px) 100vw, 1536px"
              priority
            />

            {/* Dégradé sombre pour garantir une lisibilité optimale du texte */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/30 sm:to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent sm:hidden" />

            <div className="relative z-10 max-w-2xl">
              <h2 className="text-xl font-black tracking-tight sm:text-2xl md:text-3xl text-white drop-shadow-md leading-tight">
                Configurez votre PC Gamer idéal pièce par pièce
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed drop-shadow-sm max-w-xl">
                Choisissez votre processeur AMD/Intel, carte graphique RTX, RAM DDR5 et boîtier. Calcul automatique de puissance en Watts, vérification de compatibilité garantie et montage atelier offert !
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href="/configurateur"
                  className="inline-flex items-center gap-2.5 rounded-xl border border-blue-500 border-b-[3px] border-b-blue-800 bg-blue-600 px-6 py-3 sm:px-8 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-md transition-all duration-150 hover:bg-blue-500 active:translate-y-[1px] active:border-b"
                >
                  <Cpu className="h-4 w-4 sm:h-5 sm:w-5" />
                  Lancer le Configurateur PC
                </Link>
              </div>
            </div>
          </div>
        </section>

      {/* Bento Grid - Le Choix des Experts & Showroom */}
      <section id="categories" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Sélection Élite &bull; Matériel Recommandé
            </span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
              Le Choix de l&apos;Atelier &amp; Setup Gaming
            </h2>
          </div>
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-xl border border-[#4a4759] border-b-[3px] border-b-[#18171f] bg-[#2c2a35] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-zinc-100 shadow-sm transition-all duration-150 hover:bg-[#363342] hover:border-blue-500/50 hover:text-white active:translate-y-[1px] active:border-b shrink-0"
          >
            <span>Accéder à toute la Boutique</span>
            <ArrowRight className="h-3.5 w-3.5 text-blue-400 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <BentoShowcase />
      </section>

      {/* Sélection de Produits Mis en Avant */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Top Ventes & Sélections
            </span>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
              Configurations & Composants Populaires
            </h2>
          </div>
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-xl border border-[#4a4759] border-b-[3px] border-b-[#18171f] bg-[#2c2a35] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-zinc-100 shadow-sm transition-all duration-150 hover:bg-[#363342] hover:border-blue-500/50 hover:text-white active:translate-y-[1px] active:border-b shrink-0"
          >
            <span>Accéder à toute la Boutique</span>
            <ArrowRight className="h-3.5 w-3.5 text-blue-400 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Grand Bouton CTA Tactile Mécanique - Accéder à toute la Boutique */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/products"
            className="group inline-flex items-center gap-3 rounded-xl border border-blue-500 border-b-[4px] border-b-blue-800 bg-blue-600 px-7 py-3.5 text-xs sm:text-sm font-extrabold text-white shadow-lg transition-all duration-150 hover:bg-blue-500 active:translate-y-[2px] active:border-b cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-blue-100" />
            <span className="tracking-wide">Accéder à toute la Boutique</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* Foire Aux Questions (FAQ) */}
      <FAQSection />
      </div>
    </div>
  );
}
