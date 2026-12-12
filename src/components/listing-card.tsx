"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Package, Sprout } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/data/constants";
import { formatBDT, formatQuantity, displayCropName } from "@/lib/format";
import { useApp } from "@/providers/app-provider";
import type { CropListing } from "@/types";

export function ListingCard({
  listing,
  action,
}: {
  listing: CropListing;
  action?: React.ReactNode;
}) {
  const { language, t } = useApp();
  const category = CATEGORY_LABELS[listing.category];

  return (
    <Card className="flex h-full flex-col overflow-hidden transition hover:shadow-md">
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
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
        {listing.status !== "active" ? (
          <span className="absolute right-3 top-3">
            <Badge tone="warning">
              {listing.status === "sold"
                ? t("crops.status.sold")
                : t("crops.status.removed")}
            </Badge>
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-bold text-forest-900">
            <Link href={`/marketplace/${listing.id}`} className="hover:underline">
              {displayCropName(listing.name, language)}
            </Link>
          </h3>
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
            <MapPin className="h-3.5 w-3.5 text-forest-600" aria-hidden />
            <dt className="sr-only">{t("common.location")}</dt>
            <dd>{listing.location}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-forest-900/10 pt-3">
          <div>
            <p className="text-xs font-medium text-forest-900/60">
              {t("common.price")} ({t("common.perUnit")})
            </p>
            <p className="text-lg font-extrabold text-forest-800">
              {formatBDT(listing.askingPrice, language)}
            </p>
            <p className="text-[11px] font-medium text-amber-700">
              {t("common.demoNote")}
            </p>
          </div>
          {action ?? (
            <Link href={`/marketplace/${listing.id}`}>
              <Button variant="outline" size="sm">
                {t("common.viewDetails")}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
