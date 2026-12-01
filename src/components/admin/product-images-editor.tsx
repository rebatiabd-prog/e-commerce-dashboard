"use client";

import Image from "next/image";
import { Plus, Trash2, ImageIcon } from "lucide-react";

interface ProductImagesEditorProps {
  imageUrls: string[];
  onChange: (urls: string[]) => void;
}

export function ProductImagesEditor({ imageUrls, onChange }: ProductImagesEditorProps) {
  const handleAdd = () => {
    onChange([...imageUrls, ""]);
  };

  const handleUpdate = (index: number, value: string) => {
    const updated = [...imageUrls];
    updated[index] = value;
    onChange(updated);
  };

  const handleRemove = (index: number) => {
    if (imageUrls.length <= 1) return;
    onChange(imageUrls.filter((_, i) => i !== index));
  };

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
            Galerie de photos ({imageUrls.filter(Boolean).length})
          </h2>
          <p className="text-xs text-zinc-400">
            Ajoutez plusieurs photos. La première sera l&apos;image principale.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-2xs hover:bg-zinc-50 active:scale-95 transition-all dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter une photo
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {imageUrls.map((url, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
              {url ? (
                <Image src={url} alt={`Photo ${idx + 1}`} fill className="object-cover" />
              ) : (
                <ImageIcon className="h-4 w-4 text-zinc-400" />
              )}
            </div>
            <input
              type="url"
              required
              placeholder="https://images.unsplash.com/photo-..."
              value={url}
              onChange={(e) => handleUpdate(idx, e.target.value)}
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 transition-colors focus:border-zinc-900 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-zinc-500"
            />
            {idx === 0 && (
              <span className="rounded-md bg-zinc-100 px-2 py-1 text-[10px] font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                Principale
              </span>
            )}
            {imageUrls.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                title="Supprimer cette photo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
