"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { ListingCard } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import { CATEGORY_LABELS, LOCATIONS } from "@/data/constants";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { CropCategory } from "@/types";

export default function MarketplacePage() {
  const { t, language } = useApp();
  const { store } = useStoreData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CropCategory | "all">("all");
  const [location, setLocation] = useState<string>("all");

  const listings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.listings
      .filter((listing) => listing.status !== "removed")
      .filter((listing) => {
        if (category !== "all" && listing.category !== category) return false;
        if (location !== "all" && listing.location !== location) return false;
        if (!q) return true;
        const haystack = [listing.name, listing.description, listing.farmerName, listing.location]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [query, category, location, store.listings]);

  const categoryOptions: { value: string; label: string }[] = [
    { value: "all", label: t("common.all") },
    ...Object.entries(CATEGORY_LABELS).map(([value, labels]) => ({
      value,
      label: labels[language],
    })),
  ];

  const locationOptions: { value: string; label: string }[] = [
    { value: "all", label: t("common.all") },
    ...LOCATIONS.map((place) => ({ value: place, label: place })),
  ];

  const hasFilters =
    query.trim().length > 0 || category !== "all" || location !== "all";

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setLocation("all");
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("marketplace.title")}
        </h1>
        <p className="max-w-2xl text-sm text-forest-900/70 sm:text-base">
          {t("marketplace.subtitle")}
        </p>
      </div>

      <DemoBanner />

      {/* Filters */}
      <div className="rounded-2xl border border-forest-900/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <Input
              label={t("common.search")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("common.searchPlaceholder")}
              type="search"
            />
          </div>
          <Select
            label={t("common.category")}
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as CropCategory | "all")
            }
            options={categoryOptions}
          />
          <Select
            label={t("common.location")}
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            options={locationOptions}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-forest-900/70">
            <span className="font-extrabold text-forest-800">
              {listings.length}
            </span>{" "}
            {t("marketplace.results")}
          </p>
          {hasFilters ? (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" aria-hidden />
              {t("marketplace.clearFilters")}
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/50">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
              {t("common.sampleData")}
            </span>
          )}
        </div>
      </div>

      {/* Results */}
      {listings.length === 0 ? (
        <EmptyState
          icon={<Search className="h-7 w-7" aria-hidden />}
          title={t("empty.generic")}
          description={t("marketplace.empty")}
          action={
            <Button variant="outline" onClick={clearFilters}>
              {t("marketplace.clearFilters")}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
