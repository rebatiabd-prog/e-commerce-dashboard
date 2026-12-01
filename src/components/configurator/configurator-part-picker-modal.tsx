"use client";

import { useState } from "react";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { SlotMeta, ConfiguratorPart } from "@/lib/services/configurator.service";
import { X, Search, Check, Plus, Package } from "lucide-react";

interface ConfiguratorPartPickerModalProps {
  slot: SlotMeta;
  availableParts: ConfiguratorPart[];
  currentPart?: ConfiguratorPart;
  onSelectPart: (part: ConfiguratorPart) => void;
  onClose: () => void;
}

export function ConfiguratorPartPickerModal({
  slot,
  availableParts,
  currentPart,
  onSelectPart,
  onClose,
}: ConfiguratorPartPickerModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredParts = availableParts.filter((part) => {
    const term = searchTerm.toLowerCase();
    return (
      part.name.toLowerCase().includes(term) ||
      part.brand.toLowerCase().includes(term) ||
      part.specs.socket?.toLowerCase().includes(term) ||
      part.specs.chipset?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* En-tête de la modale */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Composants disponibles
            </span>
            <h2 className="text-lg font-black text-slate-900 sm:text-xl">
              {slot.label}
            </h2>
            <p className="text-xs text-slate-500">{slot.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Barre de recherche interne */}
        <div className="border-b border-slate-100 p-4 bg-slate-50/50">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Rechercher un modèle de ${slot.shortName}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-hidden"
              autoFocus
            />
          </div>
        </div>

        {/* Liste des pièces */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filteredParts.length === 0 ? (
            <div className="py-12 text-center">
              <Package className="mx-auto h-10 w-10 text-slate-300 stroke-1" />
              <p className="mt-3 text-xs font-bold text-slate-700">
                Aucun composant correspondant trouvé
              </p>
              <p className="text-[11px] text-slate-400">
                Essayez d&apos;élargir vos termes de recherche.
              </p>
            </div>
          ) : (
            filteredParts.map((part) => {
              const isSelected = currentPart?.variantId === part.variantId;
              const priceDiff = currentPart
                ? part.priceInCents - currentPart.priceInCents
                : 0;

              return (
                <div
                  key={part.variantId}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/20"
                      : "border-slate-200/90 bg-white hover:border-emerald-300 hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      {part.image ? (
                        <Image
                          src={part.image}
                          alt={part.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <Package className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-slate-500">
                          {part.brand}
                        </span>
                        <span className="text-[10px] text-slate-400">&bull;</span>
                        <span className="text-[10px] font-semibold text-emerald-600">
                          {part.stock > 0 ? `${part.stock} en stock` : "Sur commande"}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                        {part.name}
                      </h4>

                      {/* Specs */}
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {part.specs.socket && (
                          <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            Socket {part.specs.socket}
                          </span>
                        )}
                        {part.specs.vram && (
                          <span className="rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700">
                            {part.specs.vram}
                          </span>
                        )}
                        {part.specs.wattage && (
                          <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                            ⚡ ~{part.specs.wattage}W
                          </span>
                        )}
                        {part.specs.psuWattage && (
                          <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            🔋 {part.specs.psuWattage}W 80+ Gold
                          </span>
                        )}
                        {part.specs.speed && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {part.specs.speed}
                          </span>
                        )}
                        {part.specs.format && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {part.specs.format}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Prix et bouton */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="block text-sm font-black text-slate-900">
                        {formatPrice(part.priceInCents)}
                      </span>
                      {currentPart && !isSelected && priceDiff !== 0 && (
                        <span
                          className={`block text-[10px] font-bold ${
                            priceDiff > 0 ? "text-amber-600" : "text-emerald-600"
                          }`}
                        >
                          {priceDiff > 0 ? `+${formatPrice(priceDiff)}` : formatPrice(priceDiff)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectPart(part);
                        onClose();
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-emerald-600 hover:text-white"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Sélectionné
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Choisir
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pied de la modale */}
        <div className="flex items-center justify-end border-t border-slate-100 p-4 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
