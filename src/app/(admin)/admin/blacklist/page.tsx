import type { Metadata } from "next";
import { getBlacklistedPhones } from "@/lib/services/blacklist.service";
import { BlacklistManager } from "@/components/admin/blacklist-manager";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Liste Noire Anti-Fraude | Administration",
};

export default async function AdminBlacklistPage() {
  const blacklisted = await getBlacklistedPhones();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Liste Noire Anti-Fraude (Téléphones)
            </h1>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Protégez votre boutique contre les fausses commandes et les récidivistes de refus de colis COD.
          </p>
        </div>
      </div>

      <BlacklistManager initialEntries={blacklisted} />
    </div>
  );
}
