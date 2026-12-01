import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getOrderByOrderNumber,
  getOrderByStripeSessionId,
} from "@/lib/services/order.service";
import { OrderSuccessView } from "@/components/checkout/order-success-view";

export const metadata: Metadata = {
  title: "Commande Confirmée | TechZone PC Gaming",
  description: "Merci pour votre achat sur TechZone. Retrouvez le récapitulatif de votre commande.",
};

interface SuccessPageProps {
  searchParams: Promise<{
    orderNumber?: string;
    session_id?: string;
  }>;
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const resolved = await searchParams;

  let order = null;

  if (resolved.session_id) {
    order = await getOrderByStripeSessionId(resolved.session_id);
  } else if (resolved.orderNumber) {
    order = await getOrderByOrderNumber(resolved.orderNumber);
  }

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <OrderSuccessView order={order} />
    </div>
  );
}
