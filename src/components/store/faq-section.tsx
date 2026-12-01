"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    id: "livraison",
    question: "Comment se passe la livraison dans les 58 Wilayas et quels sont les délais ?",
    answer:
      "Nous assurons la livraison rapide partout en Algérie (les 58 Wilayas) à domicile ou en point relais Stop Desk via nos partenaires logistiques Yalidine Express et ZR Express. Le délai moyen est de 24h à 48h selon votre localisation.",
  },
  {
    id: "paiement",
    question: "Le paiement à la livraison (Cash on Delivery) est-il disponible ?",
    answer:
      "Oui, absolument ! Vous ne payez qu'à la réception de votre matériel. Vous pouvez vérifier l'état extérieur de votre colis avant de régler en espèces (Dinars algériens) directement auprès du livreur.",
  },
  {
    id: "garantie",
    question: "Le matériel est-il neuf, scellé et garanti ?",
    answer:
      "Tous nos composants, PC portables et périphériques sont 100% neufs, d'origine officielle constructeur et sous emballage scellé d'usine. Chaque produit bénéficie d'une garantie matérielle de 12 à 24 mois avec facture officielle de notre boutique.",
  },
  {
    id: "montage",
    question: "Le montage et les tests des configurations PC sont-ils offerts ?",
    answer:
      "Oui ! Si vous créez votre tour personnalisée via notre Configurateur PC, notre atelier réalise gratuitement le montage professionnel, le câble-management soigné, la mise à jour du BIOS carte mère et une série de stress-tests de stabilité (CPU/GPU) avant expédition.",
  },
  {
    id: "suivi",
    question: "Comment puis-je suivre l'état de ma commande ?",
    answer:
      "Dès confirmation de votre commande, vous recevez un numéro de suivi. Vous pouvez consulter en direct l'avancement (Validation, Préparation en atelier, Expédition, Livré) depuis notre page dédiée « Suivi de Commande » avec votre numéro de commande et téléphone.",
  },
  {
    id: "compatibilite",
    question: "Comment être sûr que les composants choisis sont compatibles ?",
    answer:
      "Notre Configurateur PC intègre un vérificateur automatique de compatibilité matérielle (socket processeur, génération de RAM DDR4/DDR5, puissance de l'alimentation en Watts). De plus, nos techniciens revérifient systématiquement chaque commande avant montage.",
  },
];

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>("livraison");

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Colonne Gauche : Titre Questions Fréquentes */}
        <div className="lg:col-span-4 lg:sticky lg:top-28">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
            Questions Fréquentes
          </h2>
        </div>

        {/* Colonne Droite : Liste Accordéon FAQ */}
        <div className="lg:col-span-8 space-y-3 sm:space-y-4">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? "border-zinc-500/60 bg-[#2c2a35] shadow-xl"
                    : "border-[#3f3d4b] bg-[#2c2a35]/70 hover:border-zinc-500/50 hover:bg-[#2c2a35]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer transition-colors"
                >
                  <span className="text-sm sm:text-base font-bold text-white leading-snug">
                    {faq.question}
                  </span>
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? "border-zinc-400 bg-zinc-700 text-white rotate-180"
                        : "border-[#3f3d4b] bg-[#222128] text-zinc-300"
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-0 animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="border-t border-[#3f3d4b] pt-4">
                      <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
