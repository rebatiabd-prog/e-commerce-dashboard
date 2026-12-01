"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import type { ProductWithDetails } from "@/types";

interface ProductCarouselProps {
  products: ProductWithDetails[];
  badge?: string;
}

export function ProductCarousel({ products, badge = "Nouveau" }: ProductCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  const checkScrollState = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);

    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      setScrollProgress(Math.min(100, Math.max(0, (scrollLeft / maxScroll) * 100)));
    }
  }, []);

  useEffect(() => {
    checkScrollState();
    const el = containerRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScrollState, { passive: true });
    window.addEventListener("resize", checkScrollState);
    return () => {
      el.removeEventListener("scroll", checkScrollState);
      window.removeEventListener("resize", checkScrollState);
    };
  }, [checkScrollState, products.length]);

  const scroll = (direction: "left" | "right") => {
    const el = containerRef.current;
    if (!el) return;

    const cardWidth = el.firstElementChild
      ? (el.firstElementChild as HTMLElement).offsetWidth + 24
      : 320;
    const scrollAmount = direction === "left" ? -cardWidth * 2 : cardWidth * 2;

    el.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="relative group/carousel">
      {/* Contrôles Précédent & Suivant Flottants */}
      <div className="flex items-center justify-end gap-2 mb-4 sm:hidden">
        <button
          onClick={() => scroll("left")}
          disabled={!canScrollLeft}
          className={`flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition-all ${
            canScrollLeft
              ? "bg-white text-slate-800 shadow-sm hover:border-emerald-500 hover:text-emerald-600 active:scale-95 cursor-pointer"
              : "bg-slate-50 text-slate-300 cursor-not-allowed"
          }`}
          aria-label="Défiler vers la gauche"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          onClick={() => scroll("right")}
          disabled={!canScrollRight}
          className={`flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 transition-all ${
            canScrollRight
              ? "bg-white text-slate-800 shadow-sm hover:border-emerald-500 hover:text-emerald-600 active:scale-95 cursor-pointer"
              : "bg-slate-50 text-slate-300 cursor-not-allowed"
          }`}
          aria-label="Défiler vers la droite"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Bouton Gauche Desktop Flottant */}
      <button
        onClick={() => scroll("left")}
        disabled={!canScrollLeft}
        className={`hidden sm:flex absolute -left-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-emerald-500/40 bg-[#1e153d]/90 text-white shadow-xl backdrop-blur-md transition-all duration-200 ${
          canScrollLeft
            ? "opacity-100 hover:border-emerald-400 hover:bg-emerald-600 hover:scale-105 active:scale-95 cursor-pointer"
            : "opacity-0 pointer-events-none"
        }`}
        aria-label="Précédent"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Conteneur Défilant Horizontal Snap */}
      <div
        ref={containerRef}
        className="flex gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 pt-1 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[260px] sm:w-[290px] md:w-[310px] shrink-0 snap-start flex flex-col"
          >
            <ProductCard product={product} badge={badge} />
          </div>
        ))}
      </div>

      {/* Bouton Droite Desktop Flottant */}
      <button
        onClick={() => scroll("right")}
        disabled={!canScrollRight}
        className={`hidden sm:flex absolute -right-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full border border-emerald-500/40 bg-[#1e153d]/90 text-white shadow-xl backdrop-blur-md transition-all duration-200 ${
          canScrollRight
            ? "opacity-100 hover:border-emerald-400 hover:bg-emerald-600 hover:scale-105 active:scale-95 cursor-pointer"
            : "opacity-0 pointer-events-none"
        }`}
        aria-label="Suivant"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Barre de Progression Visuelle Subtile */}
      <div className="mt-3 flex items-center justify-center gap-3">
        <div className="h-1 w-32 sm:w-48 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-linear-to-r from-emerald-600 to-indigo-600 transition-all duration-150"
            style={{ width: `${Math.max(15, scrollProgress)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
