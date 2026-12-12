"use client";

import { Suspense, useMemo, useState } from "react";
import { CropImage } from "@/components/crop-image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, History, Package } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { OrderProgress } from "@/components/order-progress";
import { PriceBreakdownPanel } from "@/components/price-breakdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Loader } from "@/components/ui/loader";
import { advanceOrder } from "@/lib/api";
import { breakdownForOrder, nextOrderStatus } from "@/lib/api/pricing";
import { formatBDT, formatDateTime, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { OrderStatus } from "@/types";

const STATUS_TONES: Record<OrderStatus, "info" | "warning" | "accent" | "success"> = {
  confirmed: "info",
  collected: "warning",
  in_transit: "accent",
  delivered: "success",
};

function OrderDetail() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id;
  const { t, user, language } = useApp();
  const { store, refresh } = useStoreData();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const order = useMemo(
    () => store.orders.find((item) => item.id === orderId),
    [store.orders, orderId],
  );

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          title={t("orders.notFound")}
          description={t("orders.notFoundBody")}
          action={
            <Link href="/orders" className="mt-2">
              <Button>
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {t("orders.backToOrders")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const breakdown = breakdownForOrder(order);
  const next = nextOrderStatus(order.status);
  const isParty =
    !!user && (user.id === order.farmerId || user.id === order.buyerId);

  function statusLabel(status: OrderStatus) {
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

  function advance() {
    if (!order) return;
    setBusy(true);
    setError(null);
    const result = advanceOrder(order.id);
    setBusy(false);
    if (result.status === "error") {
      setError(result.message);
      return;
    }
    refresh();
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("orders.backToOrders")}
      </Link>

      <DemoBanner />

      <Card className="overflow-hidden">
        <div className="relative aspect-[16/9] w-full bg-forest-100 sm:aspect-[21/9]">
          <CropImage
            src={order.photoUrl}
            alt={displayCropName(order.cropName, language)}
            width={1200}
            height={600}
            sizes="(max-width: 1024px) 100vw, 900px"
            className="h-full w-full object-cover"
            iconClassName="h-14 w-14"
          />
        </div>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
                {displayCropName(order.cropName, language)}
              </h1>
              <p className="mt-1 text-sm text-forest-900/70">
                {t("orders.orderId")}: <span className="break-all">{order.id}</span>
              </p>
            </div>
            <Badge tone={STATUS_TONES[order.status]}>
              {statusLabel(order.status)}
            </Badge>
          </div>

          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-forest-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-forest-900/60">
                {t("common.quantity")}
              </dt>
              <dd className="text-sm font-bold text-forest-900">
                {formatQuantity(order.quantity, order.unit, language)}
              </dd>
            </div>
            <div className="rounded-xl bg-forest-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-forest-900/60">
                {t("orders.farmer")}
              </dt>
              <dd className="text-sm font-bold text-forest-900">
                {order.farmerName}
              </dd>
            </div>
            <div className="rounded-xl bg-forest-50 px-3 py-2.5">
              <dt className="text-xs font-medium text-forest-900/60">
                {t("orders.buyer")}
              </dt>
              <dd className="text-sm font-bold text-forest-900">
                {order.buyerName}
              </dd>
            </div>
          </dl>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-forest-900/10 bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-900/55">
                {t("delivery.pickup")}
              </p>
              <p className="mt-1 text-sm font-semibold text-forest-900">
                {order.pickupLocation || store.listings.find((l) => l.id === order.listingId)?.location || order.farmerName}
              </p>
            </div>
            <div className="rounded-xl border border-forest-900/10 bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-900/55">
                {t("delivery.destination")}
              </p>
              {order.deliveryAddress ? (
                <div className="mt-1 space-y-1 text-sm text-forest-900">
                  <p className="font-semibold">
                    {t("delivery.recipientName")}: {order.deliveryAddress.recipientName}
                  </p>
                  <p>
                    {t("delivery.phone")}: <span dir="ltr">{order.deliveryAddress.phone}</span>
                  </p>
                  <p>
                    {[order.deliveryAddress.village, order.deliveryAddress.upazila, order.deliveryAddress.district]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="text-forest-900/75">{order.deliveryAddress.addressLine}</p>
                </div>
              ) : (
                <p className="mt-1 text-sm font-medium text-amber-800">
                  {t("delivery.notProvided")}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center gap-2">
          <Package className="h-5 w-5 text-forest-700" aria-hidden />
          <CardTitle>{t("orders.timeline")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <OrderProgress order={order} />

          {error ? (
            <div
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800"
              role="alert"
            >
              {error}
            </div>
          ) : null}

          {next ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="lg" loading={busy} onClick={advance} disabled={!isParty}>
                {t("orders.nextStage")}: {statusLabel(next)}
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Button>
              <Link href="/orders">
                <Button variant="outline" size="lg">
                  {t("orders.backToOrders")}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-leaf-600/30 bg-leaf-100 px-4 py-3 text-sm font-semibold text-leaf-900">
              {t("orders.status.delivered")}
            </div>
          )}

          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {t("orders.simulatedNote")}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <PriceBreakdownPanel breakdown={breakdown} />

        <Card>
          <CardHeader className="flex-row items-center gap-2">
            <History className="h-5 w-5 text-forest-700" aria-hidden />
            <CardTitle>{t("orders.timeline")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3">
              {[...order.history].reverse().map((event, index) => (
                <li
                  key={`${event.status}-${event.at}-${index}`}
                  className="flex items-start gap-3"
                >
                  <span
                    className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-forest-600"
                    aria-hidden
                  />
                  <div>
                    <p className="text-sm font-bold text-forest-900">
                      {statusLabel(event.status)}
                    </p>
                    <p className="text-xs text-forest-900/60">
                      {event.note}
                    </p>
                    <p className="text-xs text-forest-900/50">
                      {formatDateTime(event.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-forest-900/10 pt-3">
              <Link href={`/marketplace/${order.listingId}`}>
                <Button variant="outline" size="md">
                  {t("product.details")}
                </Button>
              </Link>
              {order.offerId ? (
                <Link href="/buyer/offers">
                  <Button variant="ghost" size="md">
                    {t("offer.myTitle")}
                  </Button>
                </Link>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-center text-xs font-medium text-forest-900/55">
        {t("common.demoNote")} · {formatBDT(order.buyerTotal, language)}
      </p>
    </div>
  );
}

/**
 * `useParams()` needs runtime URL data, so the detail view is wrapped in a
 * Suspense boundary to keep the route prerenderable.
 */
export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <Loader label="Loading order..." />
        </div>
      }
    >
      <OrderDetail />
    </Suspense>
  );
}
