"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";

import { CropForm, type CropFormValues } from "@/components/crop-form";
import { DemoBanner } from "@/components/demo-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Loader } from "@/components/ui/loader";
import { updateListing } from "@/lib/api";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import { displayCropName } from "@/lib/format";
import type { CropCategory, Unit } from "@/types";

function EditCropForm() {
  const params = useParams<{ id: string }>();
  const listingId = params?.id;
  const router = useRouter();
  const { t, language } = useApp();
  const { store, refresh } = useStoreData();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const listing = useMemo(
    () => store.listings.find((item) => item.id === listingId),
    [store.listings, listingId],
  );

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <EmptyState
          title={t("product.notFound")}
          description={t("product.notFoundBody")}
          action={
            <Link href="/farmer/crops" className="mt-2">
              <Button>
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {t("nav.myCrops")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const initialValues: Partial<CropFormValues> = {
    name: listing.name,
    description: listing.description,
    photoUrl: listing.photoUrl,
    category: listing.category,
    quantity: String(listing.quantity),
    unit: listing.unit,
    location: listing.location,
    askingPrice: String(listing.askingPrice),
  };

  function handleSubmit(values: CropFormValues) {
    setError(null);
    setSubmitting(true);

    const result = updateListing(listing!.id, {
      name: values.name,
      description: values.description,
      photoUrl: values.photoUrl,
      category: values.category as CropCategory,
      quantity: Number(values.quantity),
      unit: values.unit as Unit,
      location: values.location,
      askingPrice: Number(values.askingPrice),
    });

    setSubmitting(false);

    if (result.status === "error") {
      setError(result.message);
      return;
    }

    refresh();
    router.push("/farmer/crops");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/farmer/crops"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("nav.myCrops")}
      </Link>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("crops.editTitle")}
        </h1>
        <p className="mt-2 text-sm text-forest-900/70 sm:text-base">
          {displayCropName(listing.name, language)}
        </p>
      </div>

      <DemoBanner />

      {error ? (
        <div
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <Card>
        <CardContent>
          <CropForm
            initialValues={initialValues}
            submitLabel={t("common.save")}
            busy={submitting}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/farmer/crops")}
          />
        </CardContent>
      </Card>

      <p className="flex items-center justify-center gap-2 text-xs font-medium text-forest-900/60">
        <Save className="h-3.5 w-3.5" aria-hidden />
        {t("common.demoNote")}
      </p>
    </div>
  );
}

/**
 * `useParams()` needs runtime URL data, so the form is wrapped in a Suspense
 * boundary to keep the route prerenderable.
 */
export default function EditCropPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <Loader label="Loading listing..." />
        </div>
      }
    >
      <EditCropForm />
    </Suspense>
  );
}
