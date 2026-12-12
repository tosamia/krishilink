"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CropForm, type CropFormValues } from "@/components/crop-form";
import { DemoBanner } from "@/components/demo-banner";
import { VoiceListingAssistant } from "@/components/voice-listing-assistant";
import { Card, CardContent } from "@/components/ui/card";
import { createListing } from "@/lib/api";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { CropCategory, Unit } from "@/types";

/**
 * Create a new crop listing (farmer surface).
 *
 * Bengali-first layout with large touch targets. On success the user is sent
 * back to the listing manager.
 */
export default function NewCropPage() {
  const { t, user } = useApp();
  const router = useRouter();
  const { refresh } = useStoreData();
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [prefill, setPrefill] = useState<Partial<CropFormValues> | undefined>(undefined);

  function handleSubmit(values: CropFormValues) {
    setError(null);

    const farmer = user ?? {
      id: "farmer-rahim",
      name: "Rahim Mia",
      role: "farmer" as const,
      phone: "+880 1700 000001",
      email: "rahim@example.com",
      location: "Bogura",
      createdAt: new Date().toISOString(),
    };

    const result = createListing(farmer, {
      name: values.name,
      description: values.description,
      photoUrl: values.photoUrl,
      category: values.category as CropCategory,
      quantity: Number(values.quantity),
      unit: values.unit as Unit,
      askingPrice: Number(values.askingPrice),
      location: values.location,
    });

    if (result.status === "error") {
      setError(result.message);
      return;
    }

    refresh();
    router.push("/farmer/crops");
  }

  function handleVoiceApply(values: Partial<CropFormValues>) {
    setPrefill((prev) => ({ ...(prev ?? {}), ...values }));
    setFormKey((k) => k + 1);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/farmer/crops"
        className="inline-flex items-center gap-2 self-start text-sm font-semibold text-forest-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("common.back")}
      </Link>

      <div>
        <p className="text-sm font-semibold text-forest-900/60">
          {t("nav.myCrops")}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900">
          {t("crops.newTitle")}
        </h1>
        <p className="mt-2 text-sm text-forest-900/70">
          {t("crops.newSubtitle")}
        </p>
      </div>

      <DemoBanner />

      <VoiceListingAssistant onApply={handleVoiceApply} />

      <Card>
        <CardContent>
          {error ? (
            <p
              className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              role="alert"
            >
              {error}
            </p>
          ) : null}
          <CropForm
            key={formKey}
            submitLabel={t("crops.publish")}
            initialValues={prefill}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/farmer/crops")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
