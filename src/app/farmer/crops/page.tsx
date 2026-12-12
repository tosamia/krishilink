"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Edit3,
  Package,
  Plus,
  Sprout,
  Trash2,
} from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_LABELS } from "@/data/constants";
import { deleteListing } from "@/lib/api";
import { formatBDT, formatDate, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { CropListing } from "@/types";

/**
 * Farmer listing management screen.
 *
 * Shows every listing owned by the signed-in farmer with edit and delete
 * actions. Deleting asks for confirmation first (soft delete: the listing is
 * marked `removed` in the demo store so the demo stays auditable).
 */
export default function FarmerCropsPage() {
  const { t, language, user } = useApp();
  const { store, refresh } = useStoreData();
  const [pendingDelete, setPendingDelete] = useState<CropListing | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const farmerId = user?.role === "farmer" ? user.id : "farmer-rahim";

  const listings = useMemo(
    () =>
      store.listings
        .filter((listing) => listing.farmerId === farmerId)
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [farmerId, store.listings],
  );

  function confirmDelete() {
    if (!pendingDelete) return;
    const result = deleteListing(pendingDelete.id);
    if (result.status === "error") {
      setNotice(t("error.generic"));
    } else {
      refresh();
      setNotice(t("crops.removedNotice"));
    }
    setPendingDelete(null);
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest-900/60">
            {t("nav.dashboard")}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
            {t("crops.myTitle")}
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

      {notice ? (
        <div
          className="rounded-xl border border-leaf-600/30 bg-leaf-100 px-4 py-3 text-sm font-semibold text-leaf-900"
          role="status"
        >
          {notice}
        </div>
      ) : null}

      {listings.length === 0 ? (
        <EmptyState
          icon={<Sprout className="h-7 w-7" aria-hidden />}
          title={t("crops.empty")}
          action={
            <Link href="/farmer/crops/new" className="mt-2">
              <Button size="lg">
                <Plus className="h-5 w-5" aria-hidden />
                {t("nav.addCrop")}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((listing) => {
            const category = CATEGORY_LABELS[listing.category];
            return (
              <Card key={listing.id} className="flex flex-col overflow-hidden">
                <Link
                  href={`/marketplace/${listing.id}`}
                  className="relative block aspect-[3/2] w-full overflow-hidden bg-forest-100"
                >
                  {listing.photoUrl ? (
                    <Image
                      src={listing.photoUrl}
                      alt={displayCropName(listing.name, language)}
                      width={600}
                      height={400}
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-forest-400">
                      <Sprout className="h-10 w-10" aria-hidden />
                    </div>
                  )}
                  <span className="absolute left-3 top-3">
                    <Badge tone="accent">{category[language]}</Badge>
                  </span>
                  <span className="absolute right-3 top-3">
                    <Badge
                      tone={
                        listing.status === "active"
                          ? "success"
                          : listing.status === "sold"
                            ? "info"
                            : "danger"
                      }
                    >
                      {listing.status === "active"
                        ? t("crops.status.active")
                        : listing.status === "sold"
                          ? t("crops.status.sold")
                          : t("crops.status.removed")}
                    </Badge>
                  </span>
                </Link>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="text-base font-bold text-forest-900">
                      <Link
                        href={`/marketplace/${listing.id}`}
                        className="hover:underline"
                      >
                        {displayCropName(listing.name, language)}
                      </Link>
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-forest-900/65">
                      {listing.description}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 text-xs text-forest-900/75">
                    <div className="flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-forest-600" aria-hidden />
                      <dt className="sr-only">{t("common.quantity")}</dt>
                      <dd>{formatQuantity(listing.quantity, listing.unit, language)}</dd>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BadgeCheck
                        className="h-3.5 w-3.5 text-forest-600"
                        aria-hidden
                      />
                      <dt className="sr-only">{t("common.price")}</dt>
                      <dd>{formatBDT(listing.askingPrice, language)}</dd>
                    </div>
                  </dl>

                  <p className="text-[11px] font-medium text-forest-900/55">
                    {t("product.postedOn")}: {formatDate(listing.createdAt, language)}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-2 border-t border-forest-900/10 pt-3">
                    <Link href={`/farmer/crops/${listing.id}/edit`}>
                      <Button variant="outline" size="md">
                        <Edit3 className="h-4 w-4" aria-hidden />
                        {t("common.edit")}
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="md"
                      onClick={() => setPendingDelete(listing)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                      {t("common.delete")}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        tone="danger"
        title={t("common.delete")}
        message={t("crops.removeConfirm")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
