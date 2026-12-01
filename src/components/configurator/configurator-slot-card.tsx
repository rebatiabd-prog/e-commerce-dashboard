"use client";

import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import type { SlotMeta, ConfiguratorPart } from "@/lib/services/configurator.service";
import {
  Cpu,
  CircuitBoard,
  Layers,
  Fan,
  HardDrive,
  Box,
  Zap,
  Wrench,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";

interface ConfiguratorSlotCardProps {
  slot: SlotMeta;
  selectedPart?: ConfiguratorPart;
  onOpenPicker: (slotId: SlotMeta["id"]) => void;
  onRemovePart: (slotId: SlotMeta["id"]) => void;
  hasIncompatibility?: boolean;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Cpu,
  CircuitBoard,
  MemoryStick: CircuitBoard,
  Layers,
  Fan,
  HardDrive,
  Box,
  Zap,
  Wrench,
};

export function ConfiguratorSlotCard({
  slot,
  selectedPart,
  onOpenPicker,
  onRemovePart,
  hasIncompatibility = false,
}: ConfiguratorSlotCardProps) {
  const IconComponent = ICON_MAP[slot.iconName] || Cpu;

  if (!selectedPart) {
    return (
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-slate-200 bg-white p-4 sm:p-5 transition-all hover:border-emerald-400 hover:bg-emerald-50/20">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <IconComponent className="h-6 w-6 stroke-[1.8]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Étape {slot.order}
              </span>
              {slot.required ? (
                <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded-md">
                  Requis
                </span>
              ) : (
                <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                  Optionnel
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-slate-900">{slot.label}</h3>
            <p className="text-xs text-slate-500">{slot.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenPicker(slot.id)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-600 transition-all hover:bg-emerald-600 hover:text-white"
        >
          <Plus className="h-4 w-4" />
          Choisir {slot.shortName}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 transition-all bg-white shadow-2xs ${
        hasIncompatibility
          ? "border-rose-400 ring-2 ring-rose-100"
          : "border-slate-200/90 hover:border-emerald-300"
      }`}
    >
      <div className="flex items-center gap-3.5 flex-1 min-w-0">
        {/* Visuel du composant */}
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {selectedPart.image ? (
            <Image
              src={selectedPart.image}
              alt={selectedPart.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <IconComponent className="h-6 w-6" />
            </div>
          )}
          <span className="absolute bottom-0 right-0 rounded-tl-md bg-emerald-600 p-0.5 text-white">
            <CheckCircle2 className="h-3 w-3" />
          </span>
        </div>

        {/* Détails et specs */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
              {slot.label}
            </span>
            <span className="text-[10px] text-slate-400">&bull;</span>
            <span className="text-[10px] font-bold text-slate-600">
              {selectedPart.brand}
            </span>
          </div>

          <h4 className="truncate text-xs sm:text-sm font-bold text-slate-900">
            {selectedPart.name}
          </h4>

          {/* Badges de specs */}
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {selectedPart.specs.socket && (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                Socket {selectedPart.specs.socket}
              </span>
            )}
            {selectedPart.specs.vram && (
              <span className="rounded-md bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700">
                {selectedPart.specs.vram}
              </span>
            )}
            {selectedPart.specs.wattage && (
              <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                ⚡ ~{selectedPart.specs.wattage}W
              </span>
            )}
            {selectedPart.specs.psuWattage && (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                🔋 {selectedPart.specs.psuWattage}W 80+ Gold
              </span>
            )}
            {selectedPart.specs.speed && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {selectedPart.specs.speed}
              </span>
            )}
            {selectedPart.specs.format && (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {selectedPart.specs.format}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Prix & Actions */}
      <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
        <div className="text-left sm:text-right">
          <span className="block text-xs sm:text-sm font-black text-emerald-600">
            {formatPrice(selectedPart.priceInCents)}
          </span>
          <span className="block text-[10px] text-slate-400">TTC • En stock</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpenPicker(slot.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            title="Changer de composant"
          >
            <RefreshCw className="h-3 w-3 text-slate-500" />
            <span className="hidden sm:inline">Changer</span>
          </button>

          <button
            type="button"
            onClick={() => onRemovePart(slot.id)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            title="Retirer ce composant"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
