"use client";

import { Plus, Trash2 } from "lucide-react";

export interface VariantFormData {
  id?: string;
  name: string;
  sku: string;
  size: string;
  color: string;
  colorHex: string;
  priceEuros: string;
  stock: number;
}

interface ProductVariantsEditorProps {
  variants: VariantFormData[];
  onChange: (variants: VariantFormData[]) => void;
}

function toValidColorHex(hex?: string | null): string {
  if (!hex) return "#111827";
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toLowerCase();
  }
  return "#111827";
}

export function ProductVariantsEditor({ variants, onChange }: ProductVariantsEditorProps) {
  const handleAdd = () => {
    const nextIndex = variants.length + 1;
    onChange([
      ...variants,
      {
        name: "",
        sku: `SKU-${Date.now().toString().slice(-4)}-${nextIndex}`,
        size: "M",
        color: "Noir",
        colorHex: "#111827",
        priceEuros: variants[0]?.priceEuros || "29.90",
        stock: 10,
      },
    ]);
  };

  const handleUpdate = (index: number, field: keyof VariantFormData, value: unknown) => {
    const updated = [...variants];
    const val = field === "colorHex" && typeof value === "string" ? value.toLowerCase() : value;
    updated[index] = { ...updated[index], [field]: val };
    onChange(updated);
  };

  const handleRemove = (index: number) => {
    if (variants.length <= 1) return;
    onChange(variants.filter((_, i) => i !== index));
  };

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
            Déclinaisons & Variantes ({variants.length})
          </h2>
          <p className="text-xs text-zinc-400">
            Chaque variante possède son propre SKU, prix spécifique et stock séparé.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-2xs hover:bg-zinc-50 active:scale-95 transition-all dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter une déclinaison
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {variants.map((variant, idx) => (
          <div
            key={variant.id || idx}
            className="flex flex-wrap items-center gap-2.5 rounded-xl border border-zinc-200/70 bg-zinc-50/40 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/40"
          >
            {/* SKU */}
            <div className="w-32">
              <span className="block text-[10px] font-medium text-zinc-400 uppercase">SKU</span>
              <input
                type="text"
                required
                placeholder="SKU"
                value={variant.sku}
                onChange={(e) => handleUpdate(idx, "sku", e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>

            {/* Taille */}
            <div className="w-24">
              <span className="block text-[10px] font-medium text-zinc-400 uppercase">Taille</span>
              <input
                type="text"
                placeholder="S, M, L..."
                value={variant.size}
                onChange={(e) => handleUpdate(idx, "size", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>

            {/* Couleur */}
            <div className="w-28">
              <span className="block text-[10px] font-medium text-zinc-400 uppercase">Couleur</span>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="color"
                  value={toValidColorHex(variant.colorHex)}
                  onChange={(e) => handleUpdate(idx, "colorHex", e.target.value.toLowerCase())}
                  className="h-7 w-7 cursor-pointer rounded-md border border-zinc-200 bg-transparent p-0 dark:border-zinc-700"
                  title="Sélectionner la couleur"
                />
                <input
                  type="text"
                  placeholder="Noir"
                  value={variant.color}
                  onChange={(e) => handleUpdate(idx, "color", e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                />
              </div>
            </div>

            {/* Prix en Dinars */}
            <div className="w-24">
              <span className="block text-[10px] font-medium text-zinc-400 uppercase">Prix (DA)</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={variant.priceEuros}
                onChange={(e) => handleUpdate(idx, "priceEuros", e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>

            {/* Stock */}
            <div className="w-20">
              <span className="block text-[10px] font-medium text-zinc-400 uppercase">Stock</span>
              <input
                type="number"
                min="0"
                required
                value={variant.stock}
                onChange={(e) => handleUpdate(idx, "stock", parseInt(e.target.value, 10) || 0)}
                className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              />
            </div>

            {/* Supprimer */}
            {variants.length > 1 && (
              <div className="flex h-12 items-end pb-1">
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  title="Supprimer cette déclinaison"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
