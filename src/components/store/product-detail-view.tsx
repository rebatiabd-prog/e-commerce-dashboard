"use client";

import { useState } from "react";
import Image from "next/image";
import { useCartStore } from "@/lib/store/cart.store";
import { formatPrice } from "@/lib/utils";
import type { ProductWithDetails, ProductVariant } from "@/types";
import {
  ShoppingBag,
  Check,
  AlertCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
  Minus,
  Plus,
  Package,
} from "lucide-react";

interface ProductDetailViewProps {
  product: ProductWithDetails;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { addItem } = useCartStore();

  // Variante par défaut : première variante en stock, ou première variante
  const initialVariant =
    product.variants.find((v) => v.stock > 0) || product.variants[0] || null;

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(initialVariant);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const images = product.images.length > 0 ? product.images : [];
  const currentImage = images[selectedImageIndex] || null;

  const currentPriceInCents = selectedVariant
    ? selectedVariant.priceInCents
    : product.basePriceInCents;
  const currentStock = selectedVariant ? selectedVariant.stock : 0;
  const isOutOfStock = currentStock === 0;
  const isLowStock = currentStock > 0 && currentStock <= 5;

  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedVariant(variant);
    if (quantity > variant.stock && variant.stock > 0) {
      setQuantity(variant.stock);
    } else if (variant.stock === 0) {
      setQuantity(1);
    }
  };

  const handleAddToCart = () => {
    if (!selectedVariant || isOutOfStock) return;

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      variantName: [selectedVariant.size, selectedVariant.color].filter(Boolean).join(" - ") || "Standard",
      sku: selectedVariant.sku,
      priceInCents: selectedVariant.priceInCents,
      image: images[0],
      quantity,
      stockAvailable: selectedVariant.stock,
    });

    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Galerie Photos */}
      <div className="flex flex-col gap-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800/60">
          {currentImage ? (
            <Image
              src={currentImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-zinc-300 dark:text-zinc-600">
              <Package className="h-20 w-20 stroke-[1.2]" />
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  selectedImageIndex === idx
                    ? "border-zinc-900 shadow-xs dark:border-white"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img} alt="" fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Détails Produit & Sélecteur de Déclinaisons */}
      <div className="flex flex-col">
        {product.category && (
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
            {product.category.name}
          </span>
        )}

        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          {product.name}
        </h1>

        {/* Prix Réactif */}
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-3xl font-black tracking-tight text-emerald-600">
            {formatPrice(currentPriceInCents)}
          </span>
          <span className="text-xs font-semibold text-slate-400">TTC &bull; En espèces à la livraison</span>
        </div>

        {/* Indicateur de Stock Réactif */}
        <div className="mt-4 flex items-center gap-2">
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Rupture de stock sur cette variante
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Stock limité : plus que {currentStock} article{currentStock > 1 ? "s" : ""} !
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              En stock ({currentStock} disponibles)
            </span>
          )}
        </div>

        <p className="mt-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {product.description}
        </p>

        {/* Sélecteur de Variantes */}
        {product.variants.length > 0 && (
          <div className="mt-8 border-t border-zinc-200/80 pt-6 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                Choisir une variante
              </span>
              {selectedVariant && (
                <span className="text-xs text-zinc-400">Réf: {selectedVariant.sku}</span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {product.variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                const vOutOfStock = v.stock === 0;

                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVariant(v)}
                    className={`relative flex flex-col items-start rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/80 text-emerald-950 shadow-xs ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                    } ${vOutOfStock ? "opacity-60" : ""}`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-bold">
                        {[v.size, v.color].filter(Boolean).join(" / ") || "Unique"}
                      </span>
                      {v.colorHex && (
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20 shadow-2xs"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                    </div>
                    <span className={`mt-1 text-[11px] ${isSelected ? "text-emerald-700 font-semibold" : "text-slate-500"}`}>
                      {formatPrice(v.priceInCents)} &bull; {vOutOfStock ? "Épuisé" : `${v.stock} dispo`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sélecteur Quantité & Bouton Ajouter */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 items-center rounded-xl border border-slate-200 bg-white">
            <button
              type="button"
              disabled={quantity <= 1 || isOutOfStock}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center text-xs font-bold text-slate-900">{quantity}</span>
            <button
              type="button"
              disabled={quantity >= currentStock || isOutOfStock}
              onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
              className="px-3.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={isOutOfStock || !selectedVariant}
            onClick={handleAddToCart}
            className={`flex flex-1 h-12 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isOutOfStock
                ? "cursor-not-allowed bg-slate-200 text-slate-400"
                : addedAnimation
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                : "bg-emerald-600 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-700 hover:shadow-lg active:scale-95"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            {isOutOfStock
              ? "Article indisponible"
              : addedAnimation
              ? "Ajouté au panier !"
              : `Ajouter au panier • ${formatPrice(currentPriceInCents * quantity)}`}
          </button>
        </div>

        {/* Engagements Réassurance */}
        <div className="mt-8 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-6 text-center text-[11px] text-slate-500">
          <div className="flex flex-col items-center gap-1">
            <Truck className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">58 Wilayas</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">Paiement livraison</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <RotateCcw className="h-4 w-4 text-amber-600" />
            <span className="font-semibold text-slate-700">Garanti Neuf</span>
          </div>
        </div>
      </div>
    </div>
  );
}
