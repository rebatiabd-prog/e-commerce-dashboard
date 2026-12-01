"use client";

import { useState, useEffect, type ReactNode } from "react";
import Image from "next/image";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Menu, ShieldCheck, Sun, Moon } from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import type { StoreSettingsData } from "@/lib/services/settings.service";

interface AdminShellProps {
  user: AuthenticatedUser;
  settings?: StoreSettingsData;
  children: ReactNode;
}

export function AdminShell({ user, settings, children }: AdminShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  const companyName = settings?.companyName || "TechZone PC Gaming";
  const logoUrl = settings?.logoUrl || null;

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("admin_dashboard_theme") as "light" | "dark" | null;
    if (saved) {
      setTheme(saved);
    }
  }, []);

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    localStorage.setItem("admin_dashboard_theme", newTheme);
  };

  const isDark = mounted && theme === "dark";

  return (
    <div className={`flex min-h-screen transition-colors duration-150 ${isDark ? "dark bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"}`}>
      {/* Sidebar (Desktop + Mobile drawer) */}
      <AdminSidebar
        user={user}
        settings={settings}
        isOpenMobile={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col md:pl-64">
        {/* Mobile Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 md:hidden">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Ouvrir le menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
              {logoUrl ? (
                <Image src={logoUrl} alt={companyName} fill className="object-cover" unoptimized />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
            </div>
            <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
              {companyName}
            </span>
          </div>

          {/* Bouton bascule rapide thème mobile */}
          <button
            type="button"
            onClick={() => handleThemeChange(isDark ? "light" : "dark")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title={isDark ? "Passer en Version Claire" : "Passer en Version Sombre"}
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-zinc-600" />}
          </button>
        </header>

        {/* Desktop Top Bar (Clean & Épuré avec sélecteur 2 versions) */}
        <div className="hidden h-14 items-center justify-between border-b border-zinc-200/80 bg-white px-8 dark:border-zinc-800/80 dark:bg-zinc-900/50 md:flex">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span className="font-medium text-zinc-900 dark:text-white">Espace Administrateur</span>
            <span>/</span>
            <span className="capitalize">Tableau de bord</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Sélecteur 2 Versions : Claire / Sombre */}
            <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-800">
              <button
                type="button"
                onClick={() => handleThemeChange("light")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                  !isDark
                    ? "bg-white text-zinc-900 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Version Claire</span>
              </button>
              <button
                type="button"
                onClick={() => handleThemeChange("dark")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                  isDark
                    ? "bg-zinc-900 text-white shadow-xs dark:bg-white dark:text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                <Moon className="h-3.5 w-3.5 text-indigo-400" />
                <span>Version Sombre</span>
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Opérationnel
            </span>
          </div>
        </div>

        {/* Content Container */}
        <main className="flex-1 p-6 md:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
