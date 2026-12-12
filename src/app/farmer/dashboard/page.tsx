"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Handshake,
  PackageCheck,
  Plus,
  Sprout,
  Wallet,
} from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { OrderProgress } from "@/components/order-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatBDT, formatDate, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";

export default function FarmerDashboardPage() {
  const { t, user, language } = useApp();
  const { store } = useStoreData();

  const farmerId = user?.role === "farmer" ? user.id : "farmer-rahim";

  const myListings = useMemo(
    () => store.listings.filter((listing) => listing.farmerId === farmerId),
    [farmerId, store.listings],
  );

  const activeListings = useMemo(
    () => myListings.filter((listing) => listing.status === "active"),
    [myListings],
  );

  const orders = useMemo(
    () =>
      store.orders
        .filter((order) => order.farmerId === farmerId)
        .slice(0, 4),
    [farmerId, store.orders],
  );

  const pendingOffers = useMemo(
    () =>
      store.offers.filter(
        (offer) =>
          offer.status === "pending" &&
          myListings.some((listing) => listing.id === offer.listingId),
      ),
    [myListings, store.offers],
  );

  const stats = useMemo(() => {
    const myOrders = store.orders.filter((order) => order.farmerId === farmerId);
    return {
      activeListings: activeListings.length,
      pendingOffers: pendingOffers.length,
      confirmedOrders: myOrders.length,
      totalEarnings: myOrders.reduce((sum, order) => sum + order.farmerNet, 0),
    };
  }, [activeListings.length, farmerId, pendingOffers.length, store.orders]);

  const statCards = [
    {
      label: t("dashboard.activeListings"),
      value: String(stats.activeListings),
      icon: Sprout,
      tone: "bg-leaf-100 text-leaf-700",
    },
    {
      label: t("dashboard.pendingOffers"),
      value: String(stats.pendingOffers),
      icon: Handshake,
      tone: "bg-amber-100 text-amber-700",
    },
    {
      label: t("dashboard.confirmedOrders"),
      value: String(stats.confirmedOrders),
      icon: PackageCheck,
      tone: "bg-sky-100 text-sky-700",
    },
    {
      label: t("dashboard.totalEarnings"),
      value: formatBDT(stats.totalEarnings, language),
      icon: Wallet,
      tone: "bg-forest-100 text-forest-700",
    },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest-900/60">
            {t("dashboard.welcome")}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
            {t("dashboard.title")}
          </h1>
        </div>
        <Link href="/farmer/crops/new">
          <Button size="lg">
            <Plus className="h-5 w-5" aria-hidden />
            {t("nav.addCrop")}
          </Button>
        </Link>
      </div>

      <DemoBanner />

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-5">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-forest-900/60">
                    {card.label}
                  </p>
                  <p className="truncate text-xl font-extrabold text-forest-900">
                    {card.value}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{t("dashboard.recentOrders")}</CardTitle>
            <Link href="/orders">
              <Button variant="ghost" size="sm">
                {t("nav.orders")}
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {orders.length === 0 ? (
              <EmptyState
                title={t("empty.generic")}
                description={t("orders.empty")}
              />
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-forest-900/10 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-forest-900">{displayCropName(order.cropName, language)}</p>
                    <Badge
                      tone={
                        order.status === "delivered" ? "success" : "info"
                      }
                    >
                      {t(
                        `orders.status.${order.status}` as
                          | "orders.status.confirmed"
                          | "orders.status.collected"
                          | "orders.status.in_transit"
                          | "orders.status.delivered",
                      )}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-forest-900/60">
                    {t("orders.buyer")}: {order.buyerName} ·{" "}
                    {formatQuantity(order.quantity, order.unit, language)} ·{" "}
                    {formatBDT(order.offeredPrice, language)}
                  </p>
                  <p className="text-xs text-forest-900/60">
                    {formatDate(order.createdAt, language)}
                  </p>
                  <div className="mt-3">
                    <OrderProgress order={order} />
                  </div>
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" size="sm" className="mt-3">
                      {t("offer.viewOrder")}
                    </Button>
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Quick actions + pending offers */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{t("dashboard.quickActions")}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <Link href="/farmer/crops/new">
                <Button variant="secondary" size="lg" fullWidth>
                  <Plus className="h-5 w-5" aria-hidden />
                  {t("nav.addCrop")}
                </Button>
              </Link>
              <Link href="/farmer/crops">
                <Button variant="outline" size="lg" fullWidth>
                  <Sprout className="h-5 w-5" aria-hidden />
                  {t("nav.myCrops")}
                </Button>
              </Link>
              <Link href="/farmer/offers">
                <Button variant="outline" size="lg" fullWidth>
                  <Handshake className="h-5 w-5" aria-hidden />
                  {t("nav.farmerOffers")}
                </Button>
              </Link>
              <Link href="/orders">
                <Button variant="outline" size="lg" fullWidth>
                  <PackageCheck className="h-5 w-5" aria-hidden />
                  {t("nav.orders")}
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{t("nav.farmerOffers")}</CardTitle>
              <Badge tone={pendingOffers.length > 0 ? "warning" : "neutral"}>
                {pendingOffers.length}
              </Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {pendingOffers.length === 0 ? (
                <p className="text-sm text-forest-900/65">
                  {t("offer.farmerEmpty")}
                </p>
              ) : (
                pendingOffers.slice(0, 3).map((offer) => {
                  const listing = store.listings.find(
                    (item) => item.id === offer.listingId,
                  );
                  return (
                    <Link
                      key={offer.id}
                      href="/farmer/offers"
                      className="flex items-center justify-between gap-3 rounded-xl border border-forest-900/10 p-3 transition hover:bg-forest-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-forest-900">
                          {listing ? displayCropName(listing.name, language) : offer.listingId}
                        </p>
                        <p className="text-xs text-forest-900/60">
                          {offer.buyerName} · {formatQuantity(offer.quantity, listing?.unit ?? "kg", language)} ·{" "}
                          {formatBDT(offer.offeredPrice, language)}
                        </p>
                      </div>
                      <BadgeCheck className="h-5 w-5 shrink-0 text-amber-600" aria-hidden />
                    </Link>
                  );
                })
              )}
              <Link href="/farmer/offers">
                <Button variant="outline" size="sm" fullWidth>
                  {t("nav.farmerOffers")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
