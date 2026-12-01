"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart.store";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { CheckoutSummary } from "@/components/checkout/checkout-summary";
import type { ValidatedCouponResult } from "@/types";
import type { WilayaShippingData } from "@/lib/services/shipping.service";
import { ShoppingBag, ArrowLeft } from "lucide-react";

interface CheckoutViewProps {
  initialUser?: { name?: string | null; email: string } | null;
  wilayas?: WilayaShippingData[];
}

export function CheckoutView({ initialUser, wilayas = [] }: CheckoutViewProps) {
  const { items, hasHydrated } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<ValidatedCouponResult | null>(null);
  const [shippingCents, setShippingCents] = useState<number>(40000); // 400 DA par défaut (Alger)

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !hasHydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="text-xs text-zinc-400 animate-pulse">Chargement du tunnel...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <ShoppingBag className="h-8 w-8 stroke-[1.5]" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Votre panier est vide
        </h2>
        <p className="mt-2 text-xs text-slate-500">
          Ajoutez des articles à votre panier avant de finaliser votre commande.
        </p>
        <Link
          href="/products"
          className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-500 border-b-[3px] border-b-emerald-800 bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-150 hover:bg-emerald-500 active:translate-y-[1px] active:border-b"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Accéder à toute la Boutique</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <CheckoutForm
          initialUser={initialUser}
          appliedCoupon={appliedCoupon}
          wilayas={wilayas}
          onShippingChange={setShippingCents}
        />
      </div>
      <div className="lg:col-span-5">
        <CheckoutSummary
          items={items}
          appliedCoupon={appliedCoupon}
          onCouponApplied={setAppliedCoupon}
          selectedShippingCents={shippingCents}
        />
      </div>
    </div>
  );
}
