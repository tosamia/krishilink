"use client";

import { useMemo, useState } from "react";
import { CropImage } from "@/components/crop-image";
import Link from "next/link";
import { PackageCheck, Truck } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { OrderProgress } from "@/components/order-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

import { formatBDT, formatDateTime, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { OrderStatus } from "@/types";

function statusTone(status: OrderStatus) {
  switch (status) {
    case "confirmed":
      return "info" as const;
    case "collected":
      return "warning" as const;
    case "in_transit":
      return "accent" as const;
    case "delivered":
      return "success" as const;
  }
}

function statusLabel(t: (key: "orders.status.confirmed" | "orders.status.collected" | "orders.status.in_transit" | "orders.status.delivered") => string, status: OrderStatus) {
  switch (status) {
    case "confirmed":
      return t("orders.status.confirmed");
    case "collected":
      return t("orders.status.collected");
    case "in_transit":
      return t("orders.status.in_transit");
    case "delivered":
      return t("orders.status.delivered");
  }
}

/**
 * Combined order list.
 *
 * Shows the orders where the signed-in user is the farmer or the buyer. The
 * list is filtered by role so each side only sees its own side of the trade.
 */
export default function OrdersPage() {
  const { t, user, role, language } = useApp();
  const { store } = useStoreData();
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const userId = user?.id ?? (role === "farmer" ? "farmer-rahim" : "buyer-asha");

  const orders = useMemo(() => {
    const scoped = store.orders
      .filter((order) => (role === "farmer" ? order.farmerId === userId : order.buyerId === userId))
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (filter === "all") return scoped;
    return scoped.filter((order) => order.status === filter);
  }, [role, userId, filter, store.orders]);

  const allScoped = useMemo(
    () =>
      store.orders.filter((order) =>
        role === "farmer" ? order.farmerId === userId : order.buyerId === userId,
      ),
    [role, userId, store.orders],
  );

  const filterOptions: { value: string; label: string }[] = [
    { value: "all", label: t("common.all") },
    { value: "confirmed", label: t("orders.status.confirmed") },
    { value: "collected", label: t("orders.status.collected") },
    { value: "in_transit", label: t("orders.status.in_transit") },
    { value: "delivered", label: t("orders.status.delivered") },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("orders.title")}
        </h1>
        <p className="mt-2 text-sm text-forest-900/70 sm:text-base">
          {t("orders.subtitle")}
        </p>
      </div>

      <DemoBanner />

      <div className="flex flex-wrap items-center gap-2">
        {filterOptions.map((option) => {
          const active = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value as "all" | OrderStatus)}
              aria-pressed={active}
              className={[
                "min-h-11 rounded-xl px-4 text-sm font-semibold transition",
                active
                  ? "bg-forest-700 text-white"
                  : "bg-white text-forest-800 ring-1 ring-forest-900/10 hover:bg-forest-50",
              ].join(" ")}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<PackageCheck className="h-7 w-7" aria-hidden />}
          title={allScoped.length === 0 ? t("orders.empty") : t("marketplace.empty")}
          action={
            <Link href="/marketplace" className="mt-2">
              <Button variant="outline" size="lg">
                <Truck className="h-5 w-5" aria-hidden />
                {t("home.browseCrops")}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Link href={`/marketplace/${order.listingId}`} className="block h-16 w-24 shrink-0 overflow-hidden rounded-xl" aria-label={displayCropName(order.cropName, language)}>
                      <CropImage
                        src={order.photoUrl}
                        alt={displayCropName(order.cropName, language)}
                        width={120}
                        height={80}
                        sizes="120px"
                        className="h-16 w-24 object-cover"
                        iconClassName="h-6 w-6"
                      />
                    </Link>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-bold text-forest-900">
                        <Link href={`/marketplace/${order.listingId}`} className="hover:underline">
                          {displayCropName(order.cropName, language)}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-sm text-forest-900/65">
                        {role === "farmer"
                          ? `${t("orders.buyer")}: ${order.buyerName}`
                          : `${t("orders.farmer")}: ${order.farmerName}`}
                      </p>
                      <p className="mt-1 text-xs text-forest-900/60">
                        {formatQuantity(order.quantity, order.unit, language)} ·{" "}
                        {formatDateTime(order.createdAt, language)}
                      </p>
                      <p className="mt-0.5 break-all text-[11px] text-forest-900/45">
                        {t("orders.orderId")}: {order.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <Badge tone={statusTone(order.status)}>
                      {statusLabel(t, order.status)}
                    </Badge>
                    <p className="text-lg font-extrabold text-forest-800">
                      {formatBDT(order.buyerTotal, language)}
                    </p>
                    <p className="text-[11px] font-medium text-amber-700">
                      {t("common.demoNote")}
                    </p>
                  </div>
                </div>

                <OrderProgress order={order} />

                <div className="flex flex-wrap gap-2 border-t border-forest-900/10 pt-3">
                  <Link href={`/orders/${order.id}`}>
                    <Button size="lg">
                      {t("common.viewDetails")}
                    </Button>
                  </Link>
                  <Link href={`/marketplace/${order.listingId}`}>
                    <Button variant="outline" size="lg">
                      {t("product.details")}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
        {t("orders.simulatedNote")}
      </p>
    </div>
  );
}
