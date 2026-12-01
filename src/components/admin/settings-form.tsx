"use client";

import { useState, useRef, useTransition } from "react";
import { updateStoreSettingsAction } from "@/actions/settings.actions";
import type { StoreSettingsData } from "@/lib/services/settings.service";
import { processImageFile } from "@/lib/utils/image";
import {
  Building2,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  Truck,
  Sparkles,
  Upload,
  Trash2,
} from "lucide-react";

interface SettingsFormProps {
  initialSettings: StoreSettingsData;
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState(initialSettings.companyName);
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl || "");
  const [imgError, setImgError] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail || "");
  const [contactPhone, setContactPhone] = useState(initialSettings.contactPhone || "");
  const [description, setDescription] = useState(initialSettings.description || "");
  const [freeShippingEuros, setFreeShippingEuros] = useState(
    (initialSettings.freeShippingInCents / 100).toString()
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Veuillez sélectionner un fichier image valide (PNG, JPG, WebP, SVG).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("L'image sélectionnée ne doit pas dépasser 5 Mo.");
      return;
    }

    setIsProcessingFile(true);
    setErrorMsg(null);
    setFileName(file.name);

    try {
      const optimized = await processImageFile(file, 512);
      setLogoUrl(optimized);
      setImgError(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur lors du traitement de l'image.");
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleRemoveLogo = () => {
    setLogoUrl("");
    setFileName(null);
    setImgError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const shippingCents = Math.round(parseFloat(freeShippingEuros || "0") * 100);

    startTransition(async () => {
      const res = await updateStoreSettingsAction({
        companyName,
        logoUrl: logoUrl.trim() || null,
        contactEmail: contactEmail.trim() || null,
        contactPhone: contactPhone.trim() || null,
        description: description.trim() || null,
        freeShippingInCents: shippingCents,
      });

      if (!res.success) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg("Paramètres de l'entreprise enregistrés avec succès !");
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Identité de l'Entreprise (Nom + Photo / Logo) */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2.5 border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
              Identité de l&apos;entreprise
            </h2>
            <p className="text-xs text-zinc-500">
              Personnalisez le nom et la photo/logo visibles sur le site et l&apos;administration.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {/* Nom de l'entreprise */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Nom de l&apos;entreprise *
            </label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="ex: TechZone PC Gaming, Informatique Alger..."
              className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>

          {/* Photo / Logo de l'entreprise avec Téléversement de fichier direct */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Photo ou Logo de l&apos;entreprise
            </label>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
              {/* Carré de Prévisualisation */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50 shadow-2xs dark:border-zinc-700 dark:bg-zinc-800">
                {logoUrl.trim() && !imgError ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={logoUrl.trim()}
                    alt="Aperçu du logo"
                    className="h-full w-full object-cover"
                    suppressHydrationWarning
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-2 text-center text-zinc-400">
                    <ImageIcon className="h-6 w-6" />
                    <span className="mt-1 text-[9px] font-medium">{imgError ? "Invalide" : "Aucun"}</span>
                  </div>
                )}
              </div>

              {/* Bouton de Téléversement Direct */}
              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isProcessingFile}
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 shadow-2xs transition-all hover:bg-zinc-50 hover:border-zinc-400 active:scale-95 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  >
                    {isProcessingFile ? (
                      <Loader2 className="h-4 w-4 animate-spin text-zinc-500" />
                    ) : (
                      <Upload className="h-4 w-4 text-zinc-500" />
                    )}
                    {logoUrl ? "Changer de fichier..." : "Choisir un fichier..."}
                  </button>

                  {logoUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/50 px-3 py-2 text-xs font-semibold text-red-600 transition-all hover:bg-red-100 hover:text-red-700 active:scale-95 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-900/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Supprimer la photo
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                  <span>PNG, JPG, WebP ou SVG (max. 5 Mo). Optimisé automatiquement.</span>
                  {fileName && (
                    <span className="truncate rounded-md bg-zinc-100 px-2 py-0.5 font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {fileName}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Slogan / Description */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Slogan ou courte description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ex: Marque d'excellence et prêt-à-porter éco-conçu"
              className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Coordonnées & Livraison */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
          Contact & Paramètres de livraison
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Email de contact
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="contact@boutique.fr"
                className="block w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Téléphone
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+33 1 23 45 67 89"
                className="block w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Livraison offerte dès (DA)
            </label>
            <div className="relative mt-1.5">
              <Truck className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="number"
                min="0"
                step="0.01"
                value={freeShippingEuros}
                onChange={(e) => setFreeShippingEuros(e.target.value)}
                placeholder="50"
                className="block w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bouton de sauvegarde */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-75 active:scale-95 hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Enregistrer les paramètres</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
