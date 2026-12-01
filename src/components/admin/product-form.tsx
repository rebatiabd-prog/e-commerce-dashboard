"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createProductAction, updateProductAction } from "@/actions/product.actions";
import { ProductImagesEditor } from "@/components/admin/product-images-editor";
import {
  ProductVariantsEditor,
  type VariantFormData,
} from "@/components/admin/product-variants-editor";
import { Save, AlertCircle, ArrowLeft, ChevronDown } from "lucide-react";
import Link from "next/link";
import type { Category, ProductWithDetails } from "@/types";

interface ProductFormProps {
  categories: Category[];
  initialProduct?: ProductWithDetails | null;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const isEditMode = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name || "");
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId || categories[0]?.id || ""
  );
  const [imageUrls, setImageUrls] = useState<string[]>(
    initialProduct?.images?.length
      ? initialProduct.images
      : ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800"]
  );

  const [variants, setVariants] = useState<VariantFormData[]>(
    initialProduct?.variants?.length
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          name: v.name,
          sku: v.sku,
          size: v.size || "",
          color: v.color || "",
          colorHex: v.colorHex || "#111827",
          priceEuros: (v.priceInCents / 100).toFixed(2),
          stock: v.stock,
        }))
      : [
          {
            name: "Noir / M",
            sku: "PROD-VAR-01",
            size: "M",
            color: "Noir",
            colorHex: "#111827",
            priceEuros: "29.90",
            stock: 20,
          },
        ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validImages = imageUrls.filter((url) => url.trim().length > 0);
    if (validImages.length === 0) {
      setError("Au moins une photo est requise.");
      return;
    }

    const firstPriceEuros = parseFloat(variants[0]?.priceEuros || "0");
    const basePriceInCents = Math.round(firstPriceEuros * 100);

    const payload = {
      name,
      description,
      categoryId,
      isPublished: initialProduct ? initialProduct.isPublished : true,
      images: validImages,
      basePriceInCents,
      variants: variants.map((v) => ({
        id: v.id,
        name: v.name.trim() || `${v.color} / ${v.size}`,
        sku: v.sku.trim().toUpperCase(),
        size: v.size.trim() || undefined,
        color: v.color.trim() || undefined,
        colorHex: v.colorHex || undefined,
        priceInCents: Math.round(parseFloat(v.priceEuros || "0") * 100),
        stock: Number(v.stock),
        isAvailable: true,
        images: [],
      })),
    };

    startTransition(async () => {
      const result = isEditMode && initialProduct
        ? await updateProductAction(initialProduct.id, payload)
        : await createProductAction(payload);

      if (!result.success) {
        setError(result.error || "Une erreur est survenue lors de l'enregistrement.");
      } else {
        router.push("/admin/products");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Formulaire Général */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">Informations Générales</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Nom du produit</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex: Hoodie Lourd 450g Français"
              className="mt-1 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Catégorie</label>
            <div className="relative mt-1">
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="block w-full appearance-none cursor-pointer rounded-lg border border-zinc-200 bg-white py-2 pl-3.5 pr-10 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 [color-scheme:light] dark:[color-scheme:dark]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description détaillée du produit, composition et coupe..."
              className="mt-1 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Éditeur de Photos Multiples */}
      <ProductImagesEditor imageUrls={imageUrls} onChange={setImageUrls} />

      {/* Éditeur de Variantes Multiples (SKU, Prix, Stock) */}
      <ProductVariantsEditor variants={variants} onChange={setVariants} />

      {/* Boutons d'Action */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Annuler
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-xs font-medium text-white shadow-xs transition-all active:scale-95 hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900"
        >
          <Save className="h-3.5 w-3.5" />
          {isPending
            ? "Enregistrement..."
            : isEditMode
            ? "Mettre à jour le produit"
            : "Créer le produit"}
        </button>
      </div>
    </form>
  );
}
