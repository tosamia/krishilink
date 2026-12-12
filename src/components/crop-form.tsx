"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { CATEGORY_LABELS, LOCATIONS, UNIT_LABELS } from "@/data/constants";
import { useApp } from "@/providers/app-provider";
import type { CropCategory, Unit } from "@/types";

export interface CropFormValues {
  name: string;
  description: string;
  photoUrl: string;
  category: CropCategory;
  quantity: string;
  unit: Unit;
  location: string;
  askingPrice: string;
}

export type CropFormErrors = Partial<Record<keyof CropFormValues, string>>;

const EMPTY_VALUES: CropFormValues = {
  name: "",
  description: "",
  photoUrl: "",
  category: "vegetables",
  quantity: "",
  unit: "kg",
  location: "",
  askingPrice: "",
};

export function CropForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
  busy = false,
}: {
  initialValues?: Partial<CropFormValues>;
  submitLabel: string;
  onSubmit: (values: CropFormValues) => void;
  onCancel?: () => void;
  busy?: boolean;
}) {
  const { t, language } = useApp();
  const [values, setValues] = useState<CropFormValues>({
    ...EMPTY_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState<CropFormErrors>({});
  const [attempted, setAttempted] = useState(false);

  const photoPreviewValid = useMemo(() => {
    if (!values.photoUrl.trim()) return false;
    try {
      const url = new URL(values.photoUrl.trim());
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, [values.photoUrl]);

  function update<K extends keyof CropFormValues>(
    key: K,
    value: CropFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    // Clear the field error as soon as the user starts correcting it.
    if (attempted) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
  }

  function validate(): boolean {
    const nextErrors: CropFormErrors = {};
    if (!values.name.trim()) nextErrors.name = t("common.required");
    if (!values.description.trim()) nextErrors.description = t("common.required");
    if (values.photoUrl.trim() && !photoPreviewValid) {
      nextErrors.photoUrl = "Enter a valid http(s) image URL";
    }
    const quantityValue = Number(values.quantity);
    if (!values.quantity.trim()) nextErrors.quantity = t("common.required");
    else if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
      nextErrors.quantity = "Enter a quantity greater than zero";
    }
    const priceValue = Number(values.askingPrice);
    if (!values.askingPrice.trim()) nextErrors.askingPrice = t("common.required");
    else if (!Number.isFinite(priceValue) || priceValue <= 0) {
      nextErrors.askingPrice = "Enter a price greater than zero";
    }
    if (!values.location.trim()) nextErrors.location = t("common.required");

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (!validate()) return;
    onSubmit(values);
  }

  const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, labels]) => ({
    value,
    label: labels[language],
  }));

  const unitOptions = Object.entries(UNIT_LABELS).map(([value, labels]) => ({
    value,
    label: labels[language],
  }));

  const locationOptions = LOCATIONS.map((place) => ({
    value: place,
    label: place,
  }));

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
      <Input
        label={t("crops.cropName")}
        value={values.name}
        onChange={(event) => update("name", event.target.value)}
        placeholder="Fresh Tomato"
        error={errors.name}
        required
      />

      <Textarea
        label={t("crops.description")}
        value={values.description}
        onChange={(event) => update("description", event.target.value)}
        placeholder={t("home.step1Body")}
        error={errors.description}
        required
      />

      <div className="flex flex-col gap-2">
        <Input
          label={t("crops.photoUrl")}
          value={values.photoUrl}
          onChange={(event) => update("photoUrl", event.target.value)}
          placeholder="https://images.unsplash.com/photo-..."
          hint={t("crops.photoHint")}
          error={errors.photoUrl}
        />
        {photoPreviewValid ? (
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-forest-900/10 bg-forest-100">
            <Image
              src={values.photoUrl.trim()}
              alt="Listing photo preview"
              width={600}
              height={400}
              sizes="(max-width: 768px) 100vw, 40vw"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t("common.category")}
          value={values.category}
          onChange={(event) =>
            update("category", event.target.value as CropCategory)
          }
          options={categoryOptions}
        />
        <Select
          label={t("common.unit")}
          value={values.unit}
          onChange={(event) => update("unit", event.target.value as Unit)}
          options={unitOptions}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("common.quantity")}
          type="number"
          min={1}
          step="1"
          value={values.quantity}
          onChange={(event) => update("quantity", event.target.value)}
          placeholder="100"
          error={errors.quantity}
          required
        />
        <Input
          label={`${t("crops.askingPrice")} (${t("common.perUnit")})`}
          type="number"
          min={1}
          step="1"
          value={values.askingPrice}
          onChange={(event) => update("askingPrice", event.target.value)}
          placeholder="45"
          error={errors.askingPrice}
          required
        />
      </div>

      <Select
        label={t("common.location")}
        value={values.location}
        onChange={(event) => update("location", event.target.value)}
        options={[
          { value: "", label: `— ${t("common.location")} —` },
          ...locationOptions,
        ]}
        error={errors.location}
        required
      />

      <div className="flex flex-wrap items-center gap-3 border-t border-forest-900/10 pt-4">
        <Button type="submit" size="lg" loading={busy}>
          <Sprout className="h-5 w-5" aria-hidden />
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button variant="outline" size="lg" onClick={onCancel} type="button">
            {t("common.cancel")}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
