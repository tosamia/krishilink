"use client";

import { useMemo, useState } from "react";
import { CropImage } from "@/components/crop-image";
import Link from "next/link";
import { Check, Handshake, Package, X } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { PriceBreakdownPanel } from "@/components/price-breakdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/modal";
import { acceptOffer, rejectOffer } from "@/lib/api";
import { breakdownForOffer } from "@/lib/api/pricing";
import { formatBDT, formatDateTime, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { Offer } from "@/types";

type PendingAction = { type: "accept" | "reject"; offer: Offer } | null;

/**
 * Farmer inbox for buyer offers.
 *
 * Accepting an offer creates a confirmed order in the demo store (see
 * `acceptOffer` in `src/lib/api`), marks the offer accepted and the listing
 * sold. The order then appears in /orders for both sides.
 */
export default function FarmerOffersPage() {
  const { t, user, language } = useApp();
  const { store, refresh } = useStoreData();
  const [pending, setPending] = useState<PendingAction>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const farmerId = user?.role === "farmer" ? user.id : "farmer-rahim";

  const offers = useMemo(() => {
    const listingIds = new Set(
      store.listings.filter((listing) => listing.farmerId === farmerId).map((listing) => listing.id),
    );
    return store.offers
      .filter((offer) => listingIds.has(offer.listingId))
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [farmerId, store.offers, store.listings]);

  const pendingOffers = offers.filter((offer) => offer.status === "pending");

  function listingFor(offer: Offer) {
    return store.listings.find((item) => item.id === offer.listingId);
  }

  function handleConfirm() {
    if (!pending) return;
    const { type, offer } = pending;

    if (type === "accept") {
      const result = acceptOffer(offer.id);
      if (result.status === "error") {
        setNotice(t("error.generic"));
      } else {
        refresh();
        setNotice(t("offer.accepted"));
      }
    } else {
      const result = rejectOffer(offer.id);
      if (result.status === "error") {
        setNotice(t("error.generic"));
      } else {
        refresh();
        setNotice(t("offer.rejected"));
      }
    }

    setPending(null);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <p className="text-sm font-semibold text-forest-900/60">
          {t("nav.dashboard")}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("offer.farmerTitle")}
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
          title={t("offer.farmerEmpty")}
          action={
            <Link href="/farmer/crops" className="mt-2">
              <Button variant="outline" size="lg">
                {t("nav.myCrops")}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {pendingOffers.length > 0 ? (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              {pendingOffers.length} {t("offer.status.pending")}
            </p>
          ) : null}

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
                          {t("orders.buyer")}: {offer.buyerName}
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
                        <>
                          <Button
                            size="lg"
                            fullWidth
                            onClick={() => setPending({ type: "accept", offer })}
                          >
                            <Check className="h-5 w-5" aria-hidden />
                            {t("common.accept")}
                          </Button>
                          <Button
                            variant="outline"
                            size="lg"
                            fullWidth
                            onClick={() => setPending({ type: "reject", offer })}
                          >
                            <X className="h-5 w-5" aria-hidden />
                            {t("common.reject")}
                          </Button>
                        </>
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
        open={Boolean(pending)}
        tone={pending?.type === "reject" ? "danger" : "primary"}
        title={pending?.type === "reject" ? t("common.reject") : t("common.accept")}
        message={
          pending?.type === "reject"
            ? t("offer.rejectConfirm")
            : t("offer.acceptConfirm")
        }
        confirmLabel={pending?.type === "reject" ? t("common.reject") : t("common.accept")}
        cancelLabel={t("common.cancel")}
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
