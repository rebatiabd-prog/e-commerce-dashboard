"use client";

import type { OrderStatus } from "@prisma/client";
import {
  FileText,
  PhoneCall,
  PackageCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

interface TrackingStepperProps {
  status: OrderStatus;
  carrier?: string | null;
  trackingNumber?: string | null;
}

interface StepItem {
  id: number;
  label: string;
  sublabel: string;
  icon: React.ElementType;
}

const STEPS: StepItem[] = [
  {
    id: 1,
    label: "Commande reçue",
    sublabel: "Enregistrée sur le site",
    icon: FileText,
  },
  {
    id: 2,
    label: "Confirmation",
    sublabel: "Appel de confirmation",
    icon: PhoneCall,
  },
  {
    id: 3,
    label: "Préparation",
    sublabel: "Atelier & Contrôle qualité",
    icon: PackageCheck,
  },
  {
    id: 4,
    label: "Expédition",
    sublabel: "Prise en charge transporteur",
    icon: Truck,
  },
  {
    id: 5,
    label: "Livraison",
    sublabel: "Remise du colis & Paiement",
    icon: CheckCircle2,
  },
];

export function TrackingStepper({ status, carrier, trackingNumber }: TrackingStepperProps) {
  // Détermination de l'étape active selon le statut
  let currentStep = 1;
  let isSpecialStatus = false;

  switch (status) {
    case "PENDING":
    case "A_CONFIRMER":
      currentStep = 1;
      break;
    case "INJOIGNABLE":
      currentStep = 2;
      isSpecialStatus = true;
      break;
    case "CONFIRMEE":
      currentStep = 2;
      break;
    case "EN_PREPARATION":
    case "PROCESSING":
      currentStep = 3;
      break;
    case "SHIPPED":
    case "EXPEDIEE":
      currentStep = 4;
      break;
    case "DELIVERED":
    case "LIVREE":
    case "PAID":
      currentStep = 5;
      break;
    case "CANCELLED":
    case "REFUNDED":
    case "RETOURNEE":
      currentStep = 0;
      isSpecialStatus = true;
      break;
    default:
      currentStep = 1;
  }

  if (status === "CANCELLED" || status === "REFUNDED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
        <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
        <div>
          <span className="font-bold">Commande annulée</span>
          <p className="mt-0.5 text-rose-600">
            Cette commande a été annulée. Contactez le service client pour toute question.
          </p>
        </div>
      </div>
    );
  }

  if (status === "RETOURNEE") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-800">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
        <div>
          <span className="font-bold">Colis retourné à l&apos;expéditeur</span>
          <p className="mt-0.5 text-amber-700">
            Le colis n&apos;a pas pu être remis au destinataire et a été retourné à notre entrepôt.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2">
      {/* Alerte client injoignable si applicable */}
      {status === "INJOIGNABLE" && (
        <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Numéro injoignable lors de la tentative d&apos;appel</span>
            <p className="mt-0.5 text-[11px] text-amber-700">
              Nos agents de confirmation ont essayé de vous joindre sans succès. Nous renouvellerons l&apos;appel sous peu pour valider l&apos;expédition de votre commande.
            </p>
          </div>
        </div>
      )}

      {/* Stepper visuel sur Desktop & Mobile */}
      <div className="relative">
        {/* Ligne d'arrière-plan */}
        <div className="absolute left-6 top-6 right-6 hidden sm:block h-0.5 bg-slate-200" />
        {/* Ligne de progression active */}
        <div
          className="absolute left-6 top-6 hidden sm:block h-0.5 bg-emerald-600 transition-all duration-500"
          style={{
            width: `${Math.max(0, ((currentStep - 1) / (STEPS.length - 1)) * 100)}%`,
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            let circleClass = "border-slate-200 bg-white text-slate-400";
            if (isCompleted) {
              circleClass = "border-emerald-600 bg-emerald-600 text-white";
            } else if (isCurrent) {
              circleClass = "border-emerald-600 bg-white text-emerald-600 ring-4 ring-emerald-100 shadow-sm";
            }

            return (
              <div
                key={step.id}
                className="relative flex sm:flex-col items-center gap-3.5 sm:gap-2 sm:text-center"
              >
                {/* Pastille circulaire */}
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition-all ${circleClass}`}
                >
                  <Icon className="h-5 w-5 stroke-[2]" />
                </div>

                {/* Libellés de l'étape */}
                <div>
                  <h4
                    className={`text-xs font-bold ${
                      isCurrent
                        ? "text-emerald-600"
                        : isCompleted
                        ? "text-slate-900"
                        : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    {step.sublabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
