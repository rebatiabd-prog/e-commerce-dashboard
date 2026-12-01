import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/services/settings.service";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getStoreSettings(),
  ]);

  // SÉCURITÉ ADMIN NON-NÉGOCIABLE : Layout vérifie la BDD en plus du middleware
  if (!user || user.role !== "ADMIN") {
    redirect("/login?error=admin_required");
  }

  return <AdminShell user={user} settings={settings}>{children}</AdminShell>;
}
