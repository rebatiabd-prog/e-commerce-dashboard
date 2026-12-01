import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export interface BentoItem {
  id: string;
  category: string;
  title: string;
  price: string;
  image: string;
  href: string;
  index?: string;
  badge?: string;
}

interface BentoShowcaseProps {
  heroItem?: BentoItem;
  subItems?: BentoItem[];
}

const DEFAULT_HERO: BentoItem = {
  id: "hero-rtx-5090",
  category: "Cartes Graphiques Nvidia",
  badge: "Le Choix du Jour",
  title: "Gigabyte RTX 5090 Aorus Master OC 32GB Black",
  price: "2 400 000 DA",
  image: "/images/bento/gpu-hero.jpg",
  href: "/products?search=5090",
};

const DEFAULT_SUB_ITEMS: BentoItem[] = [
  {
    id: "item-1",
    index: "01",
    category: "Mouse",
    title: "Mouse Attack Shark X11 Pro Black & White",
    price: "9 500 DA",
    image: "/images/bento/mouse-studio.png",
    href: "/products?search=shark",
  },
  {
    id: "item-2",
    index: "02",
    category: "Cartes Graphiques Nvidia",
    title: "Gigabyte RTX 5080 Windforce SFF 16GB GDDR7 Black",
    price: "509 000 DA",
    image: "/images/bento/rtx-5080.png",
    href: "/products?search=5080",
  },
  {
    id: "item-3",
    index: "03",
    category: "Cartes Graphiques Nvidia",
    title: "Gigabyte RTX 5070 Aero 12GB GDDR7",
    price: "289 900 DA",
    image: "/images/bento/rtx-5070.png",
    href: "/products?search=5070",
  },
  {
    id: "item-4",
    index: "04",
    category: "Keyboard",
    title: "Keyboard Havit KB-903L RGB Light White + Bleu / Red Switch",
    price: "5 800 DA",
    image: "/images/bento/keyboard-studio.jpg",
    href: "/products?search=havit",
  },
];

export function BentoShowcase({
  heroItem = DEFAULT_HERO,
  subItems = DEFAULT_SUB_ITEMS,
}: BentoShowcaseProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Carte Vedette Gauche (Hero Bento Card - Image Plein Cadre) */}
      <Link
        href={heroItem.href}
        className="group relative flex min-h-[340px] sm:min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl border border-[#3f3d4b] bg-[#1c1b22] p-6 sm:p-8 lg:col-span-7 transition-all duration-300 hover:border-emerald-500/60 hover:shadow-2xl"
      >
        <Image
          src={heroItem.image}
          alt={heroItem.title}
          fill
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 60vw"
          priority
        />

        {/* Dégradé sombre pour garantir la lisibilité */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

        <div className="relative z-10 flex h-full flex-col justify-between">
          {/* Badges du haut */}
          <div className="flex flex-wrap items-center gap-2">
            {heroItem.badge && (
              <span className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-[10px] sm:text-xs font-black uppercase tracking-wider text-white shadow-md">
                {heroItem.badge}
              </span>
            )}
            <span className="inline-flex items-center rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-md">
              {heroItem.category}
            </span>
          </div>

          {/* Contenu bas */}
          <div className="mt-auto pt-16 max-w-xl">
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-black uppercase tracking-tight text-white leading-tight drop-shadow-md">
              {heroItem.title}
            </h3>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {heroItem.price}
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/50 px-4 py-2 text-xs sm:text-sm font-bold text-white backdrop-blur-md transition-colors group-hover:border-emerald-400 group-hover:bg-emerald-600">
                <span>Voir le produit</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Grille 2x2 Droite (Sub-cards satellites - Images Plein Cadre) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
        {subItems.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group relative flex min-h-[200px] sm:min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-[#3f3d4b] bg-[#1c1b22] p-5 transition-all duration-300 hover:border-emerald-500/60 hover:shadow-xl"
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 320px"
            />

            {/* Dégradé sombre pour la lisibilité */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/25" />

            {/* Barre haute : Catégorie */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-md">
                {item.category}
              </span>
            </div>

            {/* Barre basse : Titre + Prix + Bouton flèche */}
            <div className="relative z-10 mt-auto flex items-end justify-between gap-3 pt-10">
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-black uppercase tracking-tight text-white line-clamp-2 leading-tight group-hover:text-emerald-300 transition-colors">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs sm:text-sm font-black text-white">
                  {item.price}
                </p>
              </div>

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-all duration-200 group-hover:border-emerald-400 group-hover:bg-emerald-600 group-hover:scale-110">
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
