"use client";

import { useState } from "react";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD_IN_CENTS, STANDARD_SHIPPING_COST_IN_CENTS } from "@/lib/constants";
import type { CartItem, ValidatedCouponResult } from "@/types";
import { validatePromoCodeAction } from "@/actions/order.actions";
import { Tag, Check, X, Package } from "lucide-react";

interface CheckoutSummaryProps {
  items: CartItem[];
  appliedCoupon: ValidatedCouponResult | null;
  onCouponApplied: (coupon: ValidatedCouponResult | null) => void;
  selectedShippingCents?: number;
}

export function CheckoutSummary({
  items,
  appliedCoupon,
  onCouponApplied,
  selectedShippingCents,
}: CheckoutSummaryProps) {
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  const subtotalInCents = items.reduce(
    (acc, item) => acc + item.priceInCents * item.quantity,
    0
  );

  const discountInCents = appliedCoupon ? appliedCoupon.discountInCents : 0;
  const shippingInCents =
    subtotalInCents >= FREE_SHIPPING_THRESHOLD_IN_CENTS
      ? 0
      : selectedShippingCents !== undefined
      ? selectedShippingCents
      : STANDARD_SHIPPING_COST_IN_CENTS;
  const totalInCents = Math.max(0, subtotalInCents - discountInCents + shippingInCents);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError("");
    if (!promoInput.trim()) return;

    setIsValidating(true);
    const res = await validatePromoCodeAction(promoInput.trim(), subtotalInCents);
    setIsValidating(false);

    if (res.success && res.coupon) {
      onCouponApplied(res.coupon);
      setPromoInput("");
    } else {
      setPromoError(res.error || "Code promo invalide.");
    }
  };

  const handleRemoveCoupon = () => {
    onCouponApplied(null);
    setPromoError("");
  };

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-slate-200/90 bg-slate-50/70 p-6 shadow-xs sm:p-8">
      <h2 className="text-base font-bold text-slate-900">
        Récapitulatif de la commande ({items.length})
      </h2>

      {/* Liste des articles */}
      <div className="flex max-h-72 flex-col gap-4 overflow-y-auto pr-1">
        {items.map((item) => (
          <div key={item.variantId} className="flex items-center gap-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {item.image ? (
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <Package className="h-6 w-6 stroke-1" />
                </div>
              )}
              <span className="absolute right-0 top-0 rounded-bl-lg bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
                x{item.quantity}
              </span>
            </div>
            <div className="flex-1">
              <h4 className="line-clamp-1 text-xs font-semibold text-slate-900">
                {item.name}
              </h4>
              <p className="text-[11px] text-slate-500">{item.variantName}</p>
            </div>
            <div className="text-right text-xs font-bold text-slate-900">
              {formatPrice(item.priceInCents * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      {/* Code Promotionnel */}
      <div className="border-t border-slate-200/90 pt-4">
        {appliedCoupon ? (
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
            <div className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-emerald-600" />
              <span>Code &quot;{appliedCoupon.code}&quot; appliqué (-{formatPrice(appliedCoupon.discountInCents)})</span>
            </div>
            <button
              type="button"
              onClick={handleRemoveCoupon}
              className="text-emerald-600 hover:text-emerald-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Code promotionnel (ex: BIENVENUE10)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs uppercase text-slate-900 placeholder:normal-case focus:border-emerald-600 focus:outline-hidden"
              />
            </div>
            <button
              type="submit"
              disabled={isValidating || !promoInput.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
            >
              {isValidating ? "..." : "Appliquer"}
            </button>
          </form>
        )}
        {promoError && (
          <p className="mt-1.5 text-[11px] font-medium text-rose-600">{promoError}</p>
        )}
      </div>

      {/* Lignes Financières */}
      <div className="flex flex-col gap-2 border-t border-slate-200/90 pt-4 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Sous-total</span>
          <span className="font-semibold text-slate-900">
            {formatPrice(subtotalInCents)}
          </span>
        </div>

        {discountInCents > 0 && (
          <div className="flex justify-between text-emerald-600">
            <span>Réduction ({appliedCoupon?.code})</span>
            <span className="font-semibold">-{formatPrice(discountInCents)}</span>
          </div>
        )}

        <div className="flex justify-between text-slate-600">
          <span>Livraison</span>
          <span className="font-semibold text-slate-900">
            {shippingInCents === 0 ? "Offerte" : formatPrice(shippingInCents)}
          </span>
        </div>

        <div className="mt-2 flex justify-between border-t border-slate-200/90 pt-3 text-sm font-bold text-slate-900">
          <span>Total à régler</span>
          <span className="text-base font-black text-emerald-600">{formatPrice(totalInCents)}</span>
        </div>
      </div>
    </div>
  );
}
