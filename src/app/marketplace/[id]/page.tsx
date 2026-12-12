"use client";

import { Suspense, useMemo, useState } from "react";
import { CropImage } from "@/components/crop-image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  MessageSquare,
  Package,
  Sprout,
  User,
} from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { PriceBreakdownPanel } from "@/components/price-breakdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Textarea } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { Modal } from "@/components/ui/modal";
import { CATEGORY_LABELS, PLATFORM_FEE_RATE } from "@/data/constants";
import { createOffer } from "@/lib/api";
import { breakdownForListing } from "@/lib/api/pricing";
import { formatBDT, formatDate, formatQuantity, displayCropName } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const listingId = params?.id;
  const { t, language, user, role } = useApp();
  const { store, refresh } = useStoreData();

  const [offerOpen, setOfferOpen] = useState(false);
  const [offeredPrice, setOfferedPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [village, setVillage] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [errors, setErrors] = useState<{
    offeredPrice?: string;
    quantity?: string;
    recipientName?: string;
    phone?: string;
    district?: string;
    upazila?: string;
    village?: string;
    addressLine?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const listing = useMemo(
    () => store.listings.find((item) => item.id === listingId),
    [store.listings, listingId],
  );

  const breakdown = useMemo(
    () => (listing ? breakdownForListing(listing) : null),
    [listing],
  );

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          title={t("product.notFound")}
          description={t("product.notFoundBody")}
          action={
            <Link href="/marketplace">
              <Button>
                <ArrowLeft className="h-4 w-4" aria-hidden />
                {t("product.backToMarket")}
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const category = CATEGORY_LABELS[listing.category];
  const isOwnListing = user?.id === listing.farmerId;
  const canOffer = role === "buyer" && listing.status === "active" && !isOwnListing;

  function openOfferDialog() {
    if (!listing) return;
    setOfferedPrice(String(listing.askingPrice));
    setQuantity(String(listing.quantity));
    setMessage("");
    setRecipientName(user?.name ?? "");
    setPhone(user?.phone ?? "");
    setDistrict("");
    setUpazila("");
    setVillage("");
    setAddressLine("");
    setErrors({});
    setSuccess(null);
    setOfferOpen(true);
  }

  function submitOffer() {
    if (!listing || !user) return;
    const nextErrors: { offeredPrice?: string; quantity?: string; recipientName?: string; phone?: string; district?: string; upazila?: string; village?: string; addressLine?: string } = {};
    const priceValue = Number(offeredPrice);
    const quantityValue = Number(quantity);

    if (!offeredPrice.trim()) nextErrors.offeredPrice = t("common.required");
    else if (!Number.isFinite(priceValue) || priceValue <= 0) {
      nextErrors.offeredPrice = "Enter a price greater than zero";
    }
    if (!quantity.trim()) nextErrors.quantity = t("common.required");
    else if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
      nextErrors.quantity = "Enter a quantity greater than zero";
    }
    if (!recipientName.trim()) nextErrors.recipientName = t("common.required");
    if (!phone.trim()) nextErrors.phone = t("common.required");
    if (!district.trim()) nextErrors.district = t("common.required");
    if (!upazila.trim()) nextErrors.upazila = t("common.required");
    if (!village.trim()) nextErrors.village = t("common.required");
    if (!addressLine.trim()) nextErrors.addressLine = t("common.required");

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const result = createOffer(user, {
      listingId: listing.id,
      offeredPrice: priceValue,
      quantity: quantityValue,
      message,
      deliveryAddress: {
        recipientName: recipientName.trim(),
        phone: phone.trim(),
        district: district.trim(),
        upazila: upazila.trim(),
        village: village.trim(),
        addressLine: addressLine.trim(),
      },
    });

    if (result.status === "error") {
      setSubmitting(false);
      setErrors({ offeredPrice: result.message });
      return;
    }

    refresh();
    setSubmitting(false);
    setOfferOpen(false);
    setSuccess(t("offer.sent"));
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/marketplace"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {t("product.backToMarket")}
      </Link>

      {success ? (
        <div
          className="rounded-xl border border-leaf-600/30 bg-leaf-100 px-4 py-3 text-sm font-semibold text-leaf-900"
          role="status"
        >
          {success}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Left: photo + details */}
        <div className="flex flex-col gap-6">
          <Card className="overflow-hidden">
            <div className="relative aspect-[3/2] w-full bg-forest-100">
              <CropImage
                src={listing.photoUrl}
                alt={displayCropName(listing.name, language)}
                width={1200}
                height={800}
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="h-full w-full object-cover"
                iconClassName="h-16 w-16"
              />
              <span className="absolute left-3 top-3">
                <Badge tone="accent">{category[language]}</Badge>
              </span>
            </div>
            <CardContent className="flex flex-col gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
                  {listing.name}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-forest-900/75">
                  {listing.description}
                </p>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl bg-forest-50 px-3 py-2.5">
                  <Package className="h-4 w-4 text-forest-600" aria-hidden />
                  <div>
                    <dt className="text-xs font-medium text-forest-900/60">
                      {t("common.quantity")}
                    </dt>
                    <dd className="text-sm font-bold text-forest-900">
                      {formatQuantity(listing.quantity, listing.unit, language)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-forest-50 px-3 py-2.5">
                  <MapPin className="h-4 w-4 text-forest-600" aria-hidden />
                  <div>
                    <dt className="text-xs font-medium text-forest-900/60">
                      {t("common.location")}
                    </dt>
                    <dd className="text-sm font-bold text-forest-900">
                      {listing.location}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-forest-50 px-3 py-2.5">
                  <User className="h-4 w-4 text-forest-600" aria-hidden />
                  <div>
                    <dt className="text-xs font-medium text-forest-900/60">
                      {t("product.farmer")}
                    </dt>
                    <dd className="text-sm font-bold text-forest-900">
                      {listing.farmerName}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-forest-50 px-3 py-2.5">
                  <Sprout className="h-4 w-4 text-forest-600" aria-hidden />
                  <div>
                    <dt className="text-xs font-medium text-forest-900/60">
                      {t("product.postedOn")}
                    </dt>
                    <dd className="text-sm font-bold text-forest-900">
                      {formatDate(listing.createdAt, language)}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="rounded-xl border border-forest-900/10 bg-white px-4 py-3">
                <p className="text-xs font-medium text-forest-900/60">
                  {t("product.askPrice")} ({t("common.perUnit")})
                </p>
                <p className="text-2xl font-extrabold text-forest-800">
                  {formatBDT(listing.askingPrice, language)}
                </p>
                <p className="mt-1 text-xs font-semibold text-amber-700">
                  {t("common.demoNote")}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: price breakdown + offer action */}
        <div className="flex flex-col gap-6">
          {breakdown ? <PriceBreakdownPanel breakdown={breakdown} /> : null}
          {breakdown ? (
            <p className="rounded-xl bg-leaf-50 px-4 py-3 text-sm font-medium text-leaf-900">
              {t("price.farmerGets")}: {formatBDT(breakdown.farmerNet, language)} ({t("price.platformFee")} {Math.round(PLATFORM_FEE_RATE * 100)}% {language === "bn" ? "বাদে" : "deducted"}). {t("common.demoNote")}
            </p>
          ) : null}

          <Card>
            <CardContent className="flex flex-col gap-3">
              {listing.status !== "active" ? (
                <p className="text-sm font-semibold text-amber-800">
                  {listing.status === "sold"
                    ? t("crops.status.sold")
                    : t("crops.status.removed")}
                </p>
              ) : null}

              {canOffer ? (
                <Button size="lg" fullWidth onClick={openOfferDialog}>
                  <MessageSquare className="h-5 w-5" aria-hidden />
                  {t("marketplace.sendOffer")}
                </Button>
              ) : null}

              {role === "buyer" && !user ? (
                <Link href="/login">
                  <Button size="lg" fullWidth>
                    {t("nav.login")}
                  </Button>
                </Link>
              ) : null}

              {isOwnListing ? (
                <Link href="/farmer/crops">
                  <Button variant="outline" size="lg" fullWidth>
                    {t("nav.myCrops")}
                  </Button>
                </Link>
              ) : null}

              {role === "farmer" && !isOwnListing ? (
                <p className="text-xs font-medium text-forest-900/60">
                  {t("price.disclaimer")}
                </p>
              ) : null}

              <DemoBanner />
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title={t("offer.sendTitle")}
        description={listing.name}
        footer={
          <>
            <Button variant="outline" onClick={() => setOfferOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button onClick={submitOffer} loading={submitting}>
              {t("offer.submit")}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            label={`${t("offer.offeredPrice")} (${t("common.perUnit")})`}
            type="number"
            min={1}
            step="1"
            value={offeredPrice}
            onChange={(event) => setOfferedPrice(event.target.value)}
            error={errors.offeredPrice}
            required
          />
          <Input
            label={t("offer.quantity")}
            type="number"
            min={1}
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            error={errors.quantity}
            required
          />
          <div className="rounded-xl border border-forest-900/10 bg-forest-50/60 p-4">
            <p className="text-sm font-bold text-forest-900">{t("delivery.title")}</p>
            <p className="mt-1 text-xs text-forest-900/65">{t("delivery.helper")}</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Input
                label={t("delivery.recipientName")}
                value={recipientName}
                onChange={(event) => setRecipientName(event.target.value)}
                error={errors.recipientName}
                required
              />
              <Input
                label={t("delivery.phone")}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                error={errors.phone}
                required
              />
              <Input
                label={t("delivery.district")}
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                error={errors.district}
                required
              />
              <Input
                label={t("delivery.upazila")}
                value={upazila}
                onChange={(event) => setUpazila(event.target.value)}
                error={errors.upazila}
                required
              />
              <div className="sm:col-span-2">
                <Input
                  label={t("delivery.village")}
                  value={village}
                  onChange={(event) => setVillage(event.target.value)}
                  error={errors.village}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label={t("delivery.addressLine")}
                  value={addressLine}
                  onChange={(event) => setAddressLine(event.target.value)}
                  error={errors.addressLine}
                  required
                />
              </div>
            </div>
          </div>

          <Textarea
            label={t("offer.message")}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("offer.messagePlaceholder")}
          />
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            {t("price.disclaimer")}
          </p>
        </div>
      </Modal>
    </div>
  );
}

/**
 * `useParams()` needs runtime URL data, so the inner component is wrapped in a
 * Suspense boundary to keep the route prerenderable.
 */
export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <Loader label="Loading listing..." />
        </div>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
