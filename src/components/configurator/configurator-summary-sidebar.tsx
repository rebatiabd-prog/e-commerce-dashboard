"use client";

import { formatPrice } from "@/lib/utils";
import type {
  ComponentSlot,
  ConfiguratorPart,
  ConfiguratorPreset,
  SlotMeta,
} from "@/lib/services/configurator.service";
import {
  ShoppingCart,
  Zap,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Gamepad2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface ConfiguratorSummarySidebarProps {
  slots: SlotMeta[];
  selectedParts: Partial<Record<ComponentSlot, ConfiguratorPart>>;
  presets: ConfiguratorPreset[];
  onLoadPreset: (presetId: string) => void;
  onReset: () => void;
  onAddToCart: () => void;
  isAddingToCart?: boolean;
}

export function ConfiguratorSummarySidebar({
  slots,
  selectedParts,
  presets,
  onLoadPreset,
  onReset,
  onAddToCart,
  isAddingToCart = false,
}: ConfiguratorSummarySidebarProps) {
  const requiredSlots = slots.filter((s) => s.required);
  const selectedCount = Object.keys(selectedParts).length;
  const requiredFilledCount = requiredSlots.filter((s) => !!selectedParts[s.id]).length;
  const isComplete = requiredFilledCount === requiredSlots.length;

  // Calcul du prix total
  const totalPriceInCents = Object.values(selectedParts).reduce(
    (acc, part) => acc + (part?.priceInCents || 0),
    0
  );

  // Calcul de la puissance recommandée
  const cpuWattage = selectedParts.cpu?.specs.wattage || 65;
  const gpuWattage = selectedParts.gpu?.specs.wattage || 150;
  const baseOverhead = 100; // Carte mère, RAM, ventilateurs, SSD
  const estimatedWattage = cpuWattage + gpuWattage + baseOverhead;
  const recommendedPsu = Math.ceil((estimatedWattage * 1.3) / 50) * 50; // Marge 30% arrondie à 50W
  const selectedPsuWattage = selectedParts.psu?.specs.psuWattage;

  // Estimation des performances Gaming
  const has4K =
    selectedParts.gpu?.slug.includes("4080") ||
    selectedParts.gpu?.slug.includes("4090");
  const has1440p =
    selectedParts.gpu?.slug.includes("4070") ||
    selectedParts.gpu?.slug.includes("7800");

  let performanceTier = "Bureautique & Multimédia";
  let performanceColor = "text-slate-600 bg-slate-100";
  if (has4K) {
    performanceTier = "Gaming 4K Ultra & VR (120+ FPS)";
    performanceColor = "text-purple-700 bg-purple-50 border border-purple-200";
  } else if (has1440p) {
    performanceTier = "Gaming 1440p / 2K Ultra (144+ FPS)";
    performanceColor = "text-emerald-700 bg-emerald-50 border border-emerald-200";
  } else if (selectedParts.gpu) {
    performanceTier = "Gaming 1080p Ultra / E-Sport (160+ FPS)";
    performanceColor = "text-emerald-700 bg-emerald-50 border border-emerald-200";
  }

  // Vérification de compatibilité Socket
  const cpuSocket = selectedParts.cpu?.specs.socket;
  const mbSocket = selectedParts.motherboard?.specs.socket;
  const isSocketMismatch = cpuSocket && mbSocket && cpuSocket !== mbSocket;

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm sticky top-24">
      {/* En-tête */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
            Résumé de la configuration
          </span>
          <h3 className="text-base font-black text-slate-900">Votre PC Sur Mesure</h3>
        </div>
        {selectedCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-rose-600 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Réinitialiser
          </button>
        )}
      </div>

      {/* Presets rapides */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>Charger une configuration recommandée</span>
        </label>
        <div className="grid grid-cols-1 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLoadPreset(preset.id)}
              className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/60 p-2.5 text-left transition-all hover:border-emerald-500 hover:bg-emerald-50/40"
            >
              <div>
                <span className="block text-xs font-bold text-slate-900">
                  {preset.name}
                </span>
                <span className="block text-[10px] text-slate-500">
                  {preset.subtitle}
                </span>
              </div>
              <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 shrink-0 ml-2">
                {preset.targetResolution}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Barre de progression des composants */}
      <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-700">Composants requis</span>
          <span className={isComplete ? "text-emerald-600" : "text-emerald-600"}>
            {requiredFilledCount} / {requiredSlots.length}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full transition-all duration-300 ${
              isComplete ? "bg-emerald-500" : "bg-emerald-600"
            }`}
            style={{ width: `${(requiredFilledCount / requiredSlots.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Alerte d'incompatibilité */}
      {isSocketMismatch && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
          <div>
            <span className="font-bold">Incompatibilité détectée !</span>
            <p className="mt-0.5 text-[11px] text-rose-700">
              Le processeur ({cpuSocket}) n&apos;est pas compatible avec la carte mère sélectionnée ({mbSocket}).
            </p>
          </div>
        </div>
      )}

      {/* Métriques Alimentation & Performance */}
      <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-slate-600">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            Consommation estimée
          </span>
          <span className="font-bold text-slate-900">~{estimatedWattage} Watts</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-600">Alimentation conseillée</span>
          <span className="font-bold text-emerald-600">{recommendedPsu}W minimum</span>
        </div>

        {selectedPsuWattage && (
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Bloc choisi ({selectedPsuWattage}W) :</span>
            {selectedPsuWattage >= recommendedPsu ? (
              <span className="font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Optimale
              </span>
            ) : (
              <span className="font-bold text-amber-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Juste
              </span>
            )}
          </div>
        )}

        <div className="pt-2">
          <span className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
            <Gamepad2 className="h-3.5 w-3.5 text-slate-400" />
            Performance estimée :
          </span>
          <div className={`rounded-xl px-2.5 py-1.5 text-xs font-bold text-center ${performanceColor}`}>
            {performanceTier}
          </div>
        </div>
      </div>

      {/* Total & Bouton d'ajout */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-baseline justify-between mb-3">
          <span className="text-xs font-bold text-slate-500">Total configuration</span>
          <span className="text-xl font-black text-emerald-600">
            {formatPrice(totalPriceInCents)}
          </span>
        </div>

        <button
          type="button"
          disabled={!isComplete || isSocketMismatch || isAddingToCart}
          onClick={onAddToCart}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 px-4 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 disabled:opacity-50 disabled:pointer-events-none"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>
            {isAddingToCart
              ? "Ajout au panier..."
              : isComplete
              ? "Ajouter la Configuration au Panier"
              : `Compléter (${requiredFilledCount}/${requiredSlots.length} requis)`}
          </span>
        </button>

        {/* Garanties COD */}
        <div className="mt-4 flex flex-col gap-1.5 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Paiement à la livraison dans les 58 Wilayas</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Matériel 100% Neuf certifié &amp; Garanti atelier</span>
          </div>
        </div>
      </div>
    </div>
  );
}
