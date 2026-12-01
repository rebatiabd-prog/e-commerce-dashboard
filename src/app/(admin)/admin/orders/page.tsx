import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { createWhatsAppConfirmationLink, formatDisplayPhone } from "@/lib/utils/phone";
import { getClientTrustScore } from "@/lib/services/blacklist.service";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { OrderCarrierActions } from "@/components/admin/order-carrier-actions";
import { ShoppingCart, CreditCard, Truck, Phone, MessageSquare, Building, ShieldAlert } from "lucide-react";
import { OrderStatus, PaymentMethod, Prisma } from "@prisma/client";

export const metadata: Metadata = {
  title: "Gestion des Commandes | Administration",
};

interface OrdersPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
  }>;
}

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  const { status, search } = await searchParams;

  const whereClause: Prisma.OrderWhereInput = {};

  if (status && Object.values(OrderStatus).includes(status as OrderStatus)) {
    whereClause.status = status as OrderStatus;
  }

  if (search) {
    whereClause.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      { customerEmail: { contains: search, mode: "insensitive" } },
      { customerName: { contains: search, mode: "insensitive" } },
    ];
  }

  const [orders, counts] = await Promise.all([
    db.order.findMany({
      where: whereClause,
      include: {
        items: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }).catch(() => []),
    Promise.all([
      db.order.count().catch(() => 0),
      db.order.count({ where: { status: "A_CONFIRMER" } }).catch(() => 0),
      db.order.count({ where: { status: "CONFIRMEE" } }).catch(() => 0),
      db.order.count({ where: { status: "EXPEDIEE" } }).catch(() => 0),
    ]),
  ]);

  const [totalCount, toConfirmCount, confirmedCount, shippedCount] = counts;

  // Calcul des scores de confiance anti-fraude pour tous les clients affichés
  const trustScores = await Promise.all(
    orders.map((o) => getClientTrustScore(o.customerPhone))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Gestion des Commandes COD
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            {totalCount} commande(s) au total — <span className="font-semibold text-amber-600 dark:text-amber-400">{toConfirmCount} à confirmer</span>, <span className="font-semibold text-emerald-600 dark:text-emerald-400">{confirmedCount} confirmée(s)</span>, {shippedCount} expédiée(s)
          </p>
        </div>
      </div>

      {/* Barre de Filtres de Statut */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        {[
          { key: "all", label: "Toutes" },
          { key: "A_CONFIRMER", label: "À confirmer" },
          { key: "INJOIGNABLE", label: "Injoignables" },
          { key: "CONFIRMEE", label: "Confirmées" },
          { key: "EN_PREPARATION", label: "En préparation" },
          { key: "EXPEDIEE", label: "Expédiées" },
          { key: "LIVREE", label: "Livrées" },
          { key: "RETOURNEE", label: "Retournées" },
          { key: "CANCELLED", label: "Annulées" },
        ].map((tab) => {
          const isActive = (!status && tab.key === "all") || status === tab.key;
          const href = tab.key === "all" ? "/admin/orders" : `/admin/orders?status=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              prefetch={true}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-75 active:scale-95 ${
                isActive
                  ? "bg-zinc-900 text-white shadow-2xs dark:bg-white dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Table des Commandes */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <ShoppingCart className="h-10 w-10 text-zinc-300 dark:text-zinc-600" />
            <h3 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">
              Aucune commande trouvée
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Les commandes passées sur la boutique apparaîtront ici automatiquement.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50/75 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider dark:border-zinc-800 dark:bg-zinc-800/50">
              <tr>
                <th className="px-5 py-3.5">Commande</th>
                <th className="px-5 py-3.5">Client & Confiance</th>
                <th className="px-5 py-3.5">Articles</th>
                <th className="px-5 py-3.5">Paiement</th>
                <th className="px-5 py-3.5">Montant</th>
                <th className="px-5 py-3.5">Statut</th>
                <th className="px-5 py-3.5 text-right">Actions & Suivi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {orders.map((order, idx) => {
                const totalItems = order.items.reduce((acc, it) => acc + it.quantity, 0);
                const trustScore = trustScores[idx] ?? "NEW";

                return (
                  <tr key={order.id} className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-3.5">
                      <span className="font-mono font-bold text-zinc-900 dark:text-white">
                        {order.orderNumber}
                      </span>
                      {order.trackingNumber && (
                        <div className="mt-1 flex items-center gap-1">
                          <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400">
                            <Truck className="h-2.5 w-2.5" />
                            {order.carrier || "YALIDINE"}: {order.trackingNumber}
                          </span>
                        </div>
                      )}
                      <p className="mt-0.5 text-[11px] text-zinc-400">
                        {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-zinc-900 dark:text-white">
                          {order.customerName}
                        </span>
                        {/* Score de confiance anti-fraude */}
                        {trustScore === "BLACKLISTED" && (
                          <span
                            title="Numéro présent dans la liste noire anti-fraude !"
                            className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-extrabold text-red-700 dark:bg-red-950 dark:text-red-400"
                          >
                            <ShieldAlert className="h-2.5 w-2.5" />
                            BLACKLISTÉ
                          </span>
                        )}
                        {trustScore === "TRUSTED" && (
                          <span
                            title="Client régulier vérifié"
                            className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          >
                            ✓ Vérifié
                          </span>
                        )}
                        {trustScore === "NEW" && (
                          <span
                            title="Premier achat"
                            className="inline-flex items-center gap-0.5 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[9px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                          >
                            Nouveau
                          </span>
                        )}
                        {order.customerPhone && (
                          <a
                            href={createWhatsAppConfirmationLink(order.customerPhone, {
                              customerName: order.customerName,
                              orderNumber: order.orderNumber,
                              totalFormatted: formatPrice(order.totalInCents),
                              wilayaName: order.wilaya,
                              deliveryType: order.deliveryType,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Confirmer sur WhatsApp"
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs hover:bg-emerald-600 transition-colors"
                          >
                            <MessageSquare className="h-3 w-3" />
                            WhatsApp
                          </a>
                        )}
                      </div>
                      {order.customerPhone ? (
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="mt-0.5 flex items-center gap-1 font-mono text-[11px] font-medium text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
                        >
                          <Phone className="h-3 w-3 text-zinc-400" />
                          {formatDisplayPhone(order.customerPhone)}
                        </a>
                      ) : (
                        <p className="text-[11px] text-zinc-400">{order.customerEmail}</p>
                      )}
                      <p className="text-[10px] text-zinc-400">
                        {order.wilaya ? (
                          <span className="inline-flex items-center gap-1">
                            {order.deliveryType === "DESK" ? (
                              <Building className="h-3 w-3 text-zinc-400" />
                            ) : (
                              <Truck className="h-3 w-3 text-zinc-400" />
                            )}
                            {order.wilaya} {order.commune ? `- ${order.commune}` : ""} ({order.deliveryType === "DESK" ? "Stop Desk" : "Domicile"})
                          </span>
                        ) : (
                          `${order.shippingCity || ""}, ${order.shippingCountry || "Algérie"}`
                        )}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {totalItems} article(s)
                      </span>
                      <p className="mt-0.5 max-w-[200px] truncate text-[11px] text-zinc-400">
                        {order.items.map((i) => `${i.productName} (x${i.quantity})`).join(", ")}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      {order.paymentMethod === PaymentMethod.CASH_ON_DELIVERY ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                          <Truck className="h-3 w-3" />
                          Livraison
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                          <CreditCard className="h-3 w-3" />
                          Carte
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-zinc-900 dark:text-white">
                        {formatPrice(order.totalInCents)}
                      </span>
                      {order.discountInCents > 0 && (
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400">
                          -{formatPrice(order.discountInCents)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <OrderStatusSelect orderId={order.id} initialStatus={order.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <OrderCarrierActions
                        orderId={order.id}
                        orderNumber={order.orderNumber}
                        customerPhone={order.customerPhone}
                        status={order.status}
                        carrier={order.carrier}
                        trackingNumber={order.trackingNumber}
                        isBlacklisted={trustScore === "BLACKLISTED"}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
