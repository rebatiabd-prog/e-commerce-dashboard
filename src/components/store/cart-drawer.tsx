"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/store/cart.store";
import { formatPrice } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD_IN_CENTS } from "@/lib/constants";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    getSubtotalInCents,
    getTotalItems,
    hasHydrated,
  } = useCartStore();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fermeture lors de l'appui sur Echap
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, closeCart]);

  if (!mounted || !hasHydrated) return null;

  const subtotalInCents = getSubtotalInCents();
  const totalItems = getTotalItems();
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_IN_CENTS - subtotalInCents
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalInCents / FREE_SHIPPING_THRESHOLD_IN_CENTS) * 100)
  );

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-visibility duration-300 ${
        isOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop avec fondu fluide */}
      <div
        className={`fixed inset-0 bg-zinc-950/60 backdrop-blur-xs transition-opacity duration-300 ease-out ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div
          className={`flex w-screen max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-zinc-900 ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Header */}
          <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 text-zinc-900 dark:text-white" />
              <h2 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                Mon Panier
              </h2>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {totalItems}
              </span>
            </div>
            <button
              onClick={closeCart}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
              aria-label="Fermer le panier"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Jauge Livraison Gratuite */}
          <div className="border-b border-zinc-100 bg-zinc-50/70 p-4 dark:border-zinc-800/80 dark:bg-zinc-800/40">
            <div className="flex items-center justify-between text-xs font-medium">
              <span>
                {remainingForFreeShipping === 0 ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    🎉 Félicitations ! Livraison standard offerte
                  </span>
                ) : (
                  <span>
                    Plus que <strong className="text-zinc-900 dark:text-white">{formatPrice(remainingForFreeShipping)}</strong> pour la livraison offerte
                  </span>
                )}
              </span>
              <span className="text-[11px] text-zinc-400">{freeShippingProgress}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Liste des articles */}
          <div className="flex-1 overflow-y-auto p-6">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
                  <ShoppingBag className="h-8 w-8 text-zinc-400" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  Votre panier est vide
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Explorez nos PC Portables, configurations gamer et composants.
                </p>
                <Link
                  href="/products"
                  onClick={closeCart}
                  className="group mt-5 inline-flex items-center gap-2 rounded-xl border border-emerald-500 border-b-[3px] border-b-emerald-800 bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-150 hover:bg-emerald-500 active:translate-y-[1px] active:border-b"
                >
                  <span>Accéder à la Boutique</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.variantId}
                    className="flex gap-4 rounded-xl border border-zinc-200/80 p-3.5 dark:border-zinc-800"
                  >
                    {item.image ? (
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-100">
                        <ShoppingBag className="h-6 w-6 text-zinc-400" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-bold text-zinc-900 dark:text-white line-clamp-1">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeItem(item.variantId)}
                            className="text-zinc-400 hover:text-red-600"
                            title="Supprimer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-500">{item.variantName}</p>
                        <p className="mt-1 text-xs font-bold text-zinc-900 dark:text-white">
                          {formatPrice(item.priceInCents * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="p-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            disabled={item.quantity >= item.stockAvailable}
                            className="p-1 text-zinc-600 hover:text-zinc-900 disabled:opacity-30 dark:text-zinc-300"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-[10px] text-zinc-400">
                          {formatPrice(item.priceInCents)} / u
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Subtotal & Checkout */}
          {items.length > 0 && (
            <div className="border-t border-zinc-200 p-6 dark:border-zinc-800">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Sous-total</span>
                <span className="text-base font-bold text-zinc-900 dark:text-white">
                  {formatPrice(subtotalInCents)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                Frais de livraison calculés à l&apos;étape suivante.
              </p>

              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95"
              >
                Passer la commande ({formatPrice(subtotalInCents)})
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Paiement en espèces à la livraison (Cash-on-Delivery)</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
