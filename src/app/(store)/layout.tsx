import type { ReactNode } from "react";
import { getStoreSettings } from "@/lib/services/settings.service";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter } from "@/components/store/store-footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { FloatingWhatsAppButton } from "@/components/store/floating-whatsapp";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const settings = await getStoreSettings();

  return (
    <div className="flex min-h-screen flex-col bg-[#222128] text-zinc-100">
      <StoreHeader settings={settings} />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <StoreFooter settings={settings} />
      <FloatingWhatsAppButton phone={settings.contactPhone} />
    </div>
  );
}
