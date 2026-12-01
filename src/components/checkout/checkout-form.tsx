"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/lib/store/cart.store";
import { checkoutAction } from "@/actions/order.actions";
import type { ValidatedCouponResult } from "@/types";
import type { WilayaShippingData } from "@/lib/services/shipping.service";
import { formatPrice } from "@/lib/utils";
import {
  CreditCard,
  Truck,
  Building,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Lock,
  ChevronDown,
  Phone,
  MapPin,
} from "lucide-react";

interface CheckoutFormProps {
  initialUser?: { name?: string | null; email: string } | null;
  appliedCoupon: ValidatedCouponResult | null;
  wilayas?: WilayaShippingData[];
  onShippingChange?: (cents: number) => void;
}

export function CheckoutForm({
  initialUser,
  appliedCoupon,
  wilayas = [],
  onShippingChange,
}: CheckoutFormProps) {
  const { items } = useCartStore();

  const [customerName, setCustomerName] = useState(initialUser?.name || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState(initialUser?.email || "");
  const [selectedWilayaCode, setSelectedWilayaCode] = useState(
    wilayas.find((w) => w.code === "16")?.code || wilayas[0]?.code || "16"
  );
  const [deliveryType, setDeliveryType] = useState<"HOME" | "DESK">("HOME");
  const [commune, setCommune] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "CASH_ON_DELIVERY">("CASH_ON_DELIVERY");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const activeWilayas = wilayas.filter((w) => w.isActive);
  const selectedWilaya =
    activeWilayas.find((w) => w.code === selectedWilayaCode) || activeWilayas[0];

  // Met à jour les frais de port quand la wilaya ou le mode change
  useEffect(() => {
    if (selectedWilaya) {
      const cost =
        deliveryType === "DESK"
          ? selectedWilaya.deskPriceInCents
          : selectedWilaya.homePriceInCents;
      onShippingChange?.(cost);
    }
  }, [selectedWilaya, deliveryType, onShippingChange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (items.length === 0) {
      setErrorMessage("Votre panier est vide.");
      return;
    }

    if (!customerPhone.trim() || customerPhone.trim().length < 9) {
      setErrorMessage("Veuillez renseigner un numéro de téléphone valide pour la livraison.");
      return;
    }

    setIsLoading(true);

    const payload = {
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
      })),
      customerName,
      customerPhone,
      customerEmail: customerEmail || "client@ecommerce-senior.dz",
      wilaya: selectedWilaya
        ? `${selectedWilaya.code} - ${selectedWilaya.name}`
        : selectedWilayaCode,
      commune,
      deliveryType,
      shippingAddress: shippingAddress.trim() || `${commune}, ${selectedWilaya?.name}`,
      shippingCity: commune || selectedWilaya?.name || "Alger",
      shippingPostalCode: selectedWilaya?.code || "16000",
      shippingCountry: "Algérie",
      promoCode: appliedCoupon?.code,
      paymentMethod,
    };

    const res = await checkoutAction(payload);

    if (res.success) {
      window.location.href = res.redirectUrl;
    } else {
      setIsLoading(false);
      setErrorMessage(res.error || "Une erreur est survenue lors de la validation.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {/* 1. Informations de Livraison */}
      <div className="flex flex-col gap-4">
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">
          1. Coordonnées & Livraison (58 Wilayas)
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Nom complet */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              Nom & Prénom *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ex: Mohamed Benali"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>

          {/* Numéro de téléphone algérien */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              Numéro de téléphone portable * (Appel avant livraison)
            </label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ex: 0550 12 34 56 ou 06 / 07..."
                className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Choix de la Wilaya et Mode de livraison */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Sélecteur Wilaya */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              Wilaya de destination *
            </label>
            <div className="relative mt-1">
              <select
                value={selectedWilayaCode}
                onChange={(e) => setSelectedWilayaCode(e.target.value)}
                className="w-full appearance-none cursor-pointer rounded-xl border border-zinc-200 bg-white py-2.5 pl-3 pr-9 text-xs font-medium text-zinc-900 focus:border-zinc-900 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]"
              >
                {activeWilayas.map((w) => (
                  <option key={w.id} value={w.code}>
                    {w.code} - {w.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>

          {/* Commune */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              Commune / Ville *
            </label>
            <input
              type="text"
              required
              value={commune}
              onChange={(e) => setCommune(e.target.value)}
              placeholder="Ex: Bab Ezzouar, Hydra, Chéraga..."
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
        </div>

        {/* Sélection Domicile ou Stop Desk */}
        <div>
          <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
            Type de livraison
          </label>
          <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
            <div
              onClick={() => setDeliveryType("HOME")}
              className={`cursor-pointer rounded-xl border p-3 transition-all ${
                deliveryType === "HOME"
                  ? "border-zinc-900 bg-zinc-900 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-900"
                  : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  <span className="text-xs font-bold">À Domicile</span>
                </div>
                <span className="text-xs font-bold">
                  {selectedWilaya ? formatPrice(selectedWilaya.homePriceInCents) : "400 DA"}
                </span>
              </div>
              <p className="mt-1 text-[11px] opacity-75">
                Livré directement à votre adresse personnelle ou travail.
              </p>
            </div>

            <div
              onClick={() => setDeliveryType("DESK")}
              className={`cursor-pointer rounded-xl border p-3 transition-all ${
                deliveryType === "DESK"
                  ? "border-zinc-900 bg-zinc-900 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-900"
                  : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  <span className="text-xs font-bold">Bureau / Stop Desk</span>
                </div>
                <span className="text-xs font-bold">
                  {selectedWilaya ? formatPrice(selectedWilaya.deskPriceInCents) : "250 DA"}
                </span>
              </div>
              <p className="mt-1 text-[11px] opacity-75">
                Récupérez au bureau Yalidine / ZR Express de votre choix.
              </p>
            </div>
          </div>
        </div>

        {/* Adresse exacte */}
        <div>
          <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
            Adresse exacte ou point de repère *
          </label>
          <input
            type="text"
            required
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="Ex: Cité 500 logts, Bâtiment 4, Porte 12 (près de la mosquée)"
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-white p-2.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          />
        </div>
      </div>

      {/* 2. Méthode de paiement */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-bold text-zinc-900 dark:text-white">
          2. Méthode de paiement
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Paiement à la livraison (Par défaut) */}
          <div
            onClick={() => setPaymentMethod("CASH_ON_DELIVERY")}
            className={`cursor-pointer rounded-2xl border p-4 transition-all ${
              paymentMethod === "CASH_ON_DELIVERY"
                ? "border-emerald-600 bg-emerald-50/70 text-emerald-950 shadow-xs ring-2 ring-emerald-500/20"
                : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <Truck className={`h-5 w-5 ${paymentMethod === "CASH_ON_DELIVERY" ? "text-emerald-700" : "text-slate-500"}`} />
              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                Recommandé
              </span>
            </div>
            <h3 className="mt-3 text-xs font-bold">Paiement à la livraison (Cash on Delivery)</h3>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Payez en espèces à la réception de votre colis après vérification.
            </p>
          </div>

          {/* Carte Bancaire */}
          <div
            onClick={() => setPaymentMethod("CARD")}
            className={`cursor-pointer rounded-2xl border p-4 transition-all ${
              paymentMethod === "CARD"
                ? "border-emerald-600 bg-emerald-50/70 text-emerald-950 shadow-xs ring-2 ring-emerald-500/20"
                : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <CreditCard className={`h-5 w-5 ${paymentMethod === "CARD" ? "text-emerald-700" : "text-slate-500"}`} />
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                En ligne
              </span>
            </div>
            <h3 className="mt-3 text-xs font-bold">Carte Bancaire / CIB / Edahabia</h3>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Paiement chiffré et sécurisé en ligne.
            </p>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Bouton de confirmation */}
      <button
        type="submit"
        disabled={isLoading || items.length === 0}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 disabled:opacity-40 cursor-pointer active:scale-95"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Enregistrement de la commande...</span>
          </>
        ) : paymentMethod === "CASH_ON_DELIVERY" ? (
          <>
            <ShieldCheck className="h-4 w-4" />
            <span>Confirmer la commande (Paiement à la livraison)</span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            <span>Payer en ligne</span>
          </>
        )}
      </button>
    </form>
  );
}
