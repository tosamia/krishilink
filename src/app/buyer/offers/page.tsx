"use client";

import { useMemo, useState } from "react";
import { CropImage } from "@/components/crop-image";
import Link from "next/link";
import { Handshake, Package, Store, Undo2 } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { PriceBreakdownPanel } from "@/components/price-breakdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/modal";
import { withdrawOffer } from "@/lib/api";
import { breakdownForOffer } from "@/lib/api/pricing";
import { formatBDT, formatDateTime, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { Offer } from "@/types";

/**
 * Buyer's own offer list.
 *
 * The buyer can withdraw a pending offer (with confirmation) and follow an
 * accepted offer straight into the created order.
 */
export default function BuyerOffersPage() {
  const { t, user, language } = useApp();
  const { store, refresh } = useStoreData();
  const [pendingWithdraw, setPendingWithdraw] = useState<Offer | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const buyerId = user?.role === "buyer" ? user.id : "buyer-asha";

  const offers = useMemo(
    () =>
      store.offers
        .filter((offer) => offer.buyerId === buyerId)
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [buyerId, store.offers],
  );

  function listingFor(offer: Offer) {
    return store.listings.find((item) => item.id === offer.listingId);
  }

  function confirmWithdraw() {
    if (!pendingWithdraw) return;
    const result = withdrawOffer(pendingWithdraw.id);
    if (result.status === "error") {
      setNotice(t("error.generic"));
    } else {
      refresh();
      setNotice(t("offer.withdrawn"));
    }
    setPendingWithdraw(null);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("offer.myTitle")}
        </h1>
        <p className="mt-2 text-sm text-forest-900/70 sm:text-base">
          {t("orders.subtitle")}
        </p>
      </div>

      <DemoBanner />

      {notice ? (
        <div
          className="rounded-xl border border-leaf-600/30 bg-leaf-100 px-4 py-3 text-sm font-semibold text-leaf-900"
          role="status"
        >
          {notice}
        </div>
      ) : null}

      {offers.length === 0 ? (
        <EmptyState
          icon={<Handshake className="h-7 w-7" aria-hidden />}
          title={t("offer.empty")}
          action={
            <Link href="/marketplace" className="mt-2">
              <Button size="lg">
                <Store className="h-5 w-5" aria-hidden />
                {t("home.browseCrops")}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {offers.map((offer) => {
            const listing = listingFor(offer);
            const breakdown = breakdownForOffer(offer, listing);
            const isPending = offer.status === "pending";

            return (
              <Card key={offer.id}>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <Link
                        href={`/marketplace/${offer.listingId}`}
                        className="h-16 w-24 shrink-0 overflow-hidden rounded-xl"
                        aria-label={displayCropName(listing?.name ?? offer.listingId, language)}
                      >
                        <CropImage
                          src={listing?.photoUrl}
                          alt={displayCropName(listing?.name ?? offer.listingId, language)}
                          width={120}
                          height={80}
                          sizes="120px"
                          className="h-16 w-24 object-cover"
                          iconClassName="h-6 w-6"
                        />
                      </Link>
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-bold text-forest-900">
                          <Link href={`/marketplace/${offer.listingId}`} className="hover:underline">
                            {displayCropName(listing?.name ?? offer.listingId, language)}
                          </Link>
                        </h2>
                        <p className="mt-0.5 text-sm text-forest-900/65">
                          {t("orders.farmer")}: {listing?.farmerName ?? "—"}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-forest-900/60">
                          <Package className="h-3.5 w-3.5" aria-hidden />
                          {formatQuantity(offer.quantity, breakdown.unit, language)}
                        </p>
                        <p className="text-xs text-forest-900/55">
                          {formatDateTime(offer.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 sm:items-end">
                      <Badge
                        tone={
                          offer.status === "pending"
                            ? "warning"
                            : offer.status === "accepted"
                              ? "success"
                              : offer.status === "rejected"
                                ? "danger"
                                : "neutral"
                        }
                      >
                        {offer.status === "pending"
                          ? t("offer.status.pending")
                          : offer.status === "accepted"
                            ? t("offer.status.accepted")
                            : offer.status === "rejected"
                              ? t("offer.status.rejected")
                              : t("offer.status.withdrawn")}
                      </Badge>
                      <p className="text-lg font-extrabold text-forest-800">
                        {formatBDT(offer.offeredPrice, language)}
                      </p>
                      <p className="text-[11px] font-medium text-amber-700">
                        {t("common.demoNote")}
                      </p>
                    </div>
                  </div>

                  {offer.message ? (
                    <p className="rounded-xl bg-forest-50 px-4 py-3 text-sm text-forest-900/80">
                      {offer.message}
                    </p>
                  ) : null}

                  <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <PriceBreakdownPanel breakdown={breakdown} />

                    <div className="flex flex-col gap-2">
                      {isPending ? (
                        <Button
                          variant="outline"
                          size="lg"
                          fullWidth
                          onClick={() => setPendingWithdraw(offer)}
                        >
                          <Undo2 className="h-5 w-5" aria-hidden />
                          {t("offer.status.withdrawn")}
                        </Button>
                      ) : null}

                      {offer.orderId ? (
                        <Link href={`/orders/${offer.orderId}`}>
                          <Button variant="secondary" size="lg" fullWidth>
                            {t("offer.viewOrder")}
                          </Button>
                        </Link>
                      ) : null}

                      {listing ? (
                        <Link href={`/marketplace/${listing.id}`}>
                          <Button variant="ghost" size="lg" fullWidth>
                            {t("common.viewDetails")}
                          </Button>
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingWithdraw)}
        tone="danger"
        title={t("offer.status.withdrawn")}
        message={t("offer.withdrawConfirm")}
        confirmLabel={t("common.confirm")}
        cancelLabel={t("common.cancel")}
        onConfirm={confirmWithdraw}
        onCancel={() => setPendingWithdraw(null)}
      />
    </div>
  );
}
