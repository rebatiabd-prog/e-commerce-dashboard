"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import { archiveProductAction, unarchiveProductAction } from "@/actions/product.actions";
import { Edit2, Archive, RotateCcw } from "lucide-react";

interface ProductRowActionsProps {
  productId: string;
  isPublished: boolean;
}

export function ProductRowActions({ productId, isPublished }: ProductRowActionsProps) {
  const [isPending, startTransition] = useTransition();

  // Mise à jour optimiste instantanée (0ms de latence au clic)
  const [optimisticPublished, setOptimisticPublished] = useOptimistic(
    isPublished,
    (_, nextStatus: boolean) => nextStatus
  );

  const handleToggleArchive = () => {
    const nextStatus = !optimisticPublished;
    startTransition(async () => {
      setOptimisticPublished(nextStatus);
      if (optimisticPublished) {
        await archiveProductAction(productId);
      } else {
        await unarchiveProductAction(productId);
      }
    });
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link
        href={`/admin/products/${productId}/edit`}
        prefetch={true}
        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-all hover:bg-zinc-50 active:scale-95 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        <Edit2 className="h-3 w-3" />
        Modifier
      </Link>

      <button
        type="button"
        onClick={handleToggleArchive}
        title={optimisticPublished ? "Archiver ce produit" : "Réactiver ce produit"}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-75 active:scale-90 ${
          isPending ? "opacity-70 cursor-wait" : ""
        } ${
          optimisticPublished
            ? "border-zinc-200 text-zinc-600 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-amber-900/40 dark:hover:bg-amber-950/40 dark:hover:text-amber-300"
            : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
        }`}
      >
        {optimisticPublished ? (
          <>
            <Archive className="h-3 w-3" />
            <span>Archiver</span>
          </>
        ) : (
          <>
            <RotateCcw className="h-3 w-3" />
            <span>Réactiver</span>
          </>
        )}
      </button>
    </div>
  );
}
