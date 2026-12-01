import type { Metadata } from "next";
import { getWilayasShipping } from "@/lib/services/shipping.service";
import { WilayaShippingTable } from "@/components/admin/wilaya-shipping-table";
import { Truck, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Frais de Livraison par Wilaya | Administration",
};

export default async function AdminShippingPage() {
  const wilayas = await getWilayasShipping();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Truck className="h-4 w-4" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Livraison & 58 Wilayas
            </h1>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Configurez les frais de livraison à domicile et en point relais (Stop Desk / Bureau Yalidine/ZR) pour chaque wilaya.
          </p>
        </div>
      </div>

      <WilayaShippingTable initialWilayas={wilayas} />
    </div>
  );
}
