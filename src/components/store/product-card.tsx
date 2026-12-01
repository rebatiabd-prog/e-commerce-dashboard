import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { ProductWithDetails } from "@/types";
import { Package } from "lucide-react";

interface ProductCardProps {
  product: ProductWithDetails;
  badge?: string;
}

export function ProductCard({ product, badge }: ProductCardProps) {
  const minPrice = product.variants.length > 0
    ? Math.min(...product.variants.map((v) => v.priceInCents))
    : product.basePriceInCents;

  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
  const isOutOfStock = product.variants.length > 0 ? totalStock === 0 : false;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  const mainImage = product.images[0] || null;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#1c1437]/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:shadow-2xl hover:shadow-emerald-950/60"
    >
      {/* Zone Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#130d26]">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-emerald-400/40">
            <Package className="h-12 w-12 stroke-[1.2]" />
          </div>
        )}

        {/* Badges État / Stock */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5 z-10">
          {badge && (
            <span className="rounded-full bg-linear-to-r from-emerald-600 to-indigo-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs">
              {badge}
            </span>
          )}
          {product.category && (
            <span className="rounded-full border border-emerald-400/30 bg-emerald-950/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 shadow-2xs backdrop-blur-xs">
              {product.category.name}
            </span>
          )}
        </div>

        {/* Badge Disponibilité */}
        <div className="absolute bottom-3 right-3">
          {isOutOfStock ? (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              Épuisé
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              Plus que {totalStock} en stock
            </span>
          ) : (
            <span className="rounded-full bg-emerald-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
              En stock
            </span>
          )}
        </div>
      </div>

      {/* Contenu Description & Prix */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-white transition-colors group-hover:text-emerald-300">
            {product.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-emerald-500/15 pt-3">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/60">
              {product.variants.length > 1 ? "À partir de" : "Prix"}
            </span>
            <p className="text-base font-black text-emerald-300 sm:text-lg">
              {formatPrice(minPrice)}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
