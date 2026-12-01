"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/actions/auth.actions";
import {
  BarChart3,
  Package,
  ShoppingCart,
  Tag,
  ShieldCheck,
  ExternalLink,
  LogOut,
  X,
  Settings,
  Truck,
  ShieldAlert,
  Layers,
} from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import type { StoreSettingsData } from "@/lib/services/settings.service";

interface AdminSidebarProps {
  user: AuthenticatedUser;
  settings?: StoreSettingsData;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

const navItems = [
  { href: "/admin", label: "Vue d'ensemble", icon: BarChart3, exact: true },
  { href: "/admin/products", label: "Produits & Variantes", icon: Package, exact: false },
  { href: "/admin/categories", label: "Catégories", icon: Layers, exact: false },
  { href: "/admin/orders", label: "Commandes", icon: ShoppingCart, exact: false },
  { href: "/admin/shipping", label: "Livraison & Wilayas", icon: Truck, exact: false },
  { href: "/admin/blacklist", label: "Anti-Fraude (Blacklist)", icon: ShieldAlert, exact: false },
  { href: "/admin/coupons", label: "Codes Promo", icon: Tag, exact: false },
];

export function AdminSidebar({ user, settings, isOpenMobile, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const companyName = settings?.companyName || "TechZone PC Gaming";
  const logoUrl = settings?.logoUrl || null;

  const isLinkActive = (itemHref: string, exact: boolean) => {
    if (exact) return pathname === itemHref;
    return pathname.startsWith(itemHref);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-zinc-900">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-zinc-900 text-white shadow-xs dark:bg-white dark:text-zinc-900">
              {logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoUrl}
                  alt={companyName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
                {companyName}
              </span>
              <span className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Administration
              </span>
            </div>
          </Link>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 md:hidden dark:hover:bg-zinc-800"
              aria-label="Fermer le menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation items */}
        <nav className="space-y-1.5 px-3 py-4">
          {navItems.map((item) => {
            const active = isLinkActive(item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all active:scale-[0.98] ${
                  active
                    ? "bg-zinc-900 text-white shadow-xs dark:bg-white dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-white dark:text-zinc-900" : "text-zinc-400"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile & Logout */}
      <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
        {/* Profil Administrateur (Lead Admin) */}
        <div className="mb-2 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/60">
          <div className="flex items-center justify-between">
            <span className="truncate text-xs font-semibold text-zinc-900 dark:text-white">
              {user.name || user.email}
            </span>
            <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
              ADMIN
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-zinc-400">{user.email}</p>
        </div>

        {/* Paramètres déplacé en dessous de Lead Admin */}
        <Link
          href="/admin/settings"
          prefetch={true}
          onClick={onCloseMobile}
          className={`mb-3 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all active:scale-[0.98] ${
            isLinkActive("/admin/settings", false)
              ? "bg-zinc-900 text-white shadow-xs dark:bg-white dark:text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          }`}
        >
          <Settings className={`h-4 w-4 ${isLinkActive("/admin/settings", false) ? "text-white dark:text-zinc-900" : "text-zinc-400"}`} />
          Paramètres
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Boutique
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              title="Se déconnecter"
              className="flex items-center justify-center rounded-lg border border-zinc-200 p-2 text-zinc-600 transition-colors hover:bg-red-50 hover:text-red-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-red-950/40 dark:hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-zinc-200 dark:border-zinc-800 md:block">
        {navContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-zinc-900/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Mobile Drawer Off-Canvas */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 transform shadow-2xl transition-transform duration-200 ease-in-out md:hidden ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {navContent}
      </div>
    </>
  );
}
