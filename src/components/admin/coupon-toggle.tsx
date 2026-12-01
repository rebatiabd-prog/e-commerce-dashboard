"use client";

import { useState, useTransition } from "react";
import { toggleCouponActiveAction } from "@/actions/coupon.actions";
import { Loader2 } from "lucide-react";

interface CouponToggleProps {
  couponId: string;
  initialActive: boolean;
}

export function CouponToggle({ couponId, initialActive }: CouponToggleProps) {
  const [isActive, setIsActive] = useState(initialActive);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const nextVal = !isActive;
    setIsActive(nextVal);
    startTransition(async () => {
      const res = await toggleCouponActiveAction(couponId);
      if (!res.success) {
        setIsActive(initialActive); // Rollback
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={isActive ? "Désactiver le coupon" : "Activer le coupon"}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
        isActive ? "bg-emerald-500" : "bg-zinc-300 dark:bg-zinc-700"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
          isActive ? "translate-x-5" : "translate-x-0"
        }`}
      >
        {isPending && (
          <Loader2 className="h-3 w-3 animate-spin text-zinc-400 absolute top-1 left-1" />
        )}
      </span>
    </button>
  );
}
