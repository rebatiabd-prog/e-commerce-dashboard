"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cart.store";
import { ShoppingBag, Menu, X, User, Cpu, Search, Truck } from "lucide-react";
import type { StoreSettingsData } from "@/lib/services/settings.service";

interface StoreHeaderProps {
  settings?: StoreSettingsData;
}

export function StoreHeader({ settings }: StoreHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const companyName = settings?.companyName || "TechZone PC Gaming";
  const logoUrl = settings?.logoUrl || null;
  const { openCart, getTotalItems, hasHydrated } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalItems = mounted && hasHydrated ? getTotalItems() : 0;

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/products");
      return;
    }
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/products", label: "Boutique" },
    { href: "/configurateur", label: "Configurateur PC", featured: true },
    { href: "/track", label: "Suivi" },
    { href: "/account/orders", label: "Commandes" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#16151b]/75 backdrop-blur-xl shadow-lg">
      {/* Bandeau d'annonce au-dessus de la navbar */}
      <div className="bg-emerald-600 px-4 py-1.5 text-center text-[11px] font-bold tracking-wide text-white">
        <span className="inline-flex items-center justify-center gap-1.5">
          <Truck className="h-3.5 w-3.5" />
          <span>Livraison Express 58 Wilayas &bull; Paiement à la livraison (COD)</span>
        </span>
      </div>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl border border-white/15 border-b-[2px] border-b-black/40 bg-white/10 p-2 text-zinc-100 transition-all hover:bg-white/15 active:translate-y-[1px]"
            aria-label="Ouvrir le menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Brand Logo - Compact & Raffiné */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative flex h-8 w-8 sm:h-8.5 sm:w-8.5 items-center justify-center overflow-hidden rounded-xl bg-linear-to-tr from-emerald-600 via-indigo-600 to-sky-500 text-white shadow-md border border-white/20 transition-transform duration-300 group-hover:scale-105">
            {logoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoUrl}
                alt={companyName}
                className="h-full w-full object-cover"
              />
            ) : (
              <Cpu className="h-4 w-4" />
            )}
          </div>
          <div>
            <span className="block text-xs sm:text-sm font-black tracking-tight text-white transition-colors">
              {companyName}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1.5 lg:flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            if (link.featured) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all duration-150 active:translate-y-[1px] ${
                    active
                      ? "border-emerald-500 border-b-[3px] border-b-emerald-800 bg-emerald-600 text-white"
                      : "border-white/15 border-b-[3px] border-b-black/40 bg-white/10 text-zinc-100 hover:border-emerald-400/50 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <Cpu className={`h-3.5 w-3.5 ${active ? "text-emerald-100" : "text-emerald-400"}`} />
                  <span>{link.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex items-center px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                  active
                    ? "text-white font-bold"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                <span>{link.label}</span>
                {active && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-emerald-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Barre de recherche rapide + Actions (Compte & Panier) */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un GPU, CPU..."
              aria-label="Rechercher un produit"
              className="h-9 w-48 lg:w-56 rounded-xl border border-white/15 bg-white/10 pl-8 pr-3 text-xs text-white placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white/15 focus:outline-none transition-colors"
            />
          </form>

          <Link
            href="/account/orders"
            className="rounded-xl border border-white/15 border-b-[2px] border-b-black/40 bg-white/10 p-2 text-zinc-200 transition-all hover:border-emerald-400/50 hover:bg-white/15 hover:text-white active:translate-y-[1px]"
            title="Mon Compte & Commandes"
          >
            <User className="h-4 w-4" />
          </Link>

          {/* Bouton Panier Tactile avec Badge Réactif */}
          <button
            onClick={openCart}
            className="relative flex items-center justify-center rounded-xl border border-emerald-500 border-b-[2px] border-b-emerald-800 bg-emerald-600 p-2 text-white shadow-sm transition-all hover:bg-emerald-500 active:translate-y-[1px] cursor-pointer"
            aria-label="Voir le panier"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-black text-zinc-950 shadow-xs">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="mx-auto max-w-7xl px-4 pb-3 lg:hidden">
          <div className="rounded-2xl border border-[#3f3d4b] bg-[#2c2a35] p-3 text-white shadow-xl">
            <form onSubmit={handleSearch} className="relative mb-2 md:hidden">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un GPU, CPU..."
                aria-label="Rechercher un produit"
                className="h-9 w-full rounded-xl border border-[#3f3d4b] bg-[#222128] pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </form>
            <nav className="space-y-1">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      active
                        ? "bg-emerald-600/30 text-white border border-emerald-400/40"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
