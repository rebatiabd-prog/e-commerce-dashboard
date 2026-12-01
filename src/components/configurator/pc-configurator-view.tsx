"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/store/cart.store";
import type {
  SlotMeta,
  ConfiguratorPart,
  ConfiguratorPreset,
  ComponentSlot,
} from "@/lib/services/configurator.service";
import type { CartItem } from "@/types";
import { ConfiguratorSlotCard } from "@/components/configurator/configurator-slot-card";
import { ConfiguratorPartPickerModal } from "@/components/configurator/configurator-part-picker-modal";
import { ConfiguratorSummarySidebar } from "@/components/configurator/configurator-summary-sidebar";
import { Sparkles, Check, SlidersHorizontal } from "lucide-react";

interface PcConfiguratorViewProps {
  slots: SlotMeta[];
  partsBySlot: Record<ComponentSlot, ConfiguratorPart[]>;
  presets: ConfiguratorPreset[];
}

export function PcConfiguratorView({
  slots,
  partsBySlot,
  presets,
}: PcConfiguratorViewProps) {
  const { addItems, openCart } = useCartStore();

  // Initialisation avec le preset gamer 2K par défaut
  const defaultPreset = presets.find((p) => p.id === "preset-gamer-2k") || presets[0];
  const initialParts: Partial<Record<ComponentSlot, ConfiguratorPart>> = {};

  if (defaultPreset) {
    Object.entries(defaultPreset.slotSelections).forEach(([slotKey, productSlug]) => {
      const slot = slotKey as ComponentSlot;
      const found = partsBySlot[slot]?.find((p) => p.slug === productSlug);
      if (found) {
        initialParts[slot] = found;
      }
    });
  }

  const [selectedParts, setSelectedParts] =
    useState<Partial<Record<ComponentSlot, ConfiguratorPart>>>(initialParts);
  const [activePickerSlot, setActivePickerSlot] = useState<SlotMeta | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectPart = (part: ConfiguratorPart) => {
    setSelectedParts((prev) => ({
      ...prev,
      [part.slot]: part,
    }));
    showToast(`Composant "${part.name}" sélectionné !`);
  };

  const handleRemovePart = (slotId: ComponentSlot) => {
    setSelectedParts((prev) => {
      const copy = { ...prev };
      delete copy[slotId];
      return copy;
    });
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = presets.find((p) => p.id === presetId);
    if (!preset) return;

    const newSelections: Partial<Record<ComponentSlot, ConfiguratorPart>> = {};
    Object.entries(preset.slotSelections).forEach(([slotKey, productSlug]) => {
      const slot = slotKey as ComponentSlot;
      const found = partsBySlot[slot]?.find((p) => p.slug === productSlug);
      if (found) {
        newSelections[slot] = found;
      }
    });

    setSelectedParts(newSelections);
    showToast(`Configuration "${preset.name}" chargée avec succès !`);
  };

  const handleReset = () => {
    setSelectedParts({});
    showToast("Configuration réinitialisée.");
  };

  const handleAddToCart = () => {
    const itemsToAdd: CartItem[] = Object.values(selectedParts)
      .filter((part): part is ConfiguratorPart => !!part)
      .map((part) => ({
        productId: part.productId,
        variantId: part.variantId,
        name: part.name,
        variantName: `${part.slot.toUpperCase()} • ${part.sku}`,
        sku: part.sku,
        priceInCents: part.priceInCents,
        image: part.image,
        quantity: 1,
        stockAvailable: part.stock || 10,
      }));

    if (itemsToAdd.length === 0) return;

    setIsAdding(true);
    addItems(itemsToAdd);
    setIsAdding(false);
    openCart();
    showToast("Configuration ajoutée au panier !");
  };

  // Compatibilité CPU / Carte Mère
  const cpuSocket = selectedParts.cpu?.specs.socket;
  const mbSocket = selectedParts.motherboard?.specs.socket;
  const isSocketMismatch = cpuSocket && mbSocket && cpuSocket !== mbSocket;

  return (
    <div className="relative">
      {/* Toast de confirmation */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl animate-fade-in">
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Grille principale : Composants à gauche, Résumé sticky à droite */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Liste des slots à configurer (8 colonnes) */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          <div className="space-y-3.5">
            {slots.map((slot) => {
              const selectedPart = selectedParts[slot.id];
              const hasIncompat =
                (slot.id === "cpu" || slot.id === "motherboard") && isSocketMismatch;

              return (
                <ConfiguratorSlotCard
                  key={slot.id}
                  slot={slot}
                  selectedPart={selectedPart}
                  onOpenPicker={(slotId) => {
                    const targetSlot = slots.find((s) => s.id === slotId);
                    if (targetSlot) setActivePickerSlot(targetSlot);
                  }}
                  onRemovePart={handleRemovePart}
                  hasIncompatibility={hasIncompat}
                />
              );
            })}
          </div>
        </div>

        {/* Résumé dynamique Sticky (4 colonnes) */}
        <div className="lg:col-span-5 xl:col-span-4">
          <ConfiguratorSummarySidebar
            slots={slots}
            selectedParts={selectedParts}
            presets={presets}
            onLoadPreset={handleLoadPreset}
            onReset={handleReset}
            onAddToCart={handleAddToCart}
            isAddingToCart={isAdding}
          />
        </div>
      </div>

      {/* Modale de sélection de pièces */}
      {activePickerSlot && (
        <ConfiguratorPartPickerModal
          slot={activePickerSlot}
          availableParts={partsBySlot[activePickerSlot.id] || []}
          currentPart={selectedParts[activePickerSlot.id]}
          onSelectPart={handleSelectPart}
          onClose={() => setActivePickerSlot(null)}
        />
      )}
    </div>
  );
}
