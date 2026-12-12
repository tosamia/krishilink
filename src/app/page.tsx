"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  PackageCheck,
  Scale,
  Sprout,
  Store,
  Truck,
} from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { ListingCard } from "@/components/listing-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DEMO_IMAGES } from "@/data/constants";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";

export default function HomePage() {
  const { t, language } = useApp();
  const { store } = useStoreData();

  const featured = useMemo(
    () =>
      store.listings
        .filter((listing) => listing.status !== "removed")
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [store.listings],
  );

  const stats = useMemo(() => {
    const activeListings = store.listings.filter(
      (listing) => listing.status === "active",
    ).length;
    return {
      listings: activeListings,
      farmers: new Set(store.listings.map((l) => l.farmerId)).size,
      orders: store.orders.length,
      categories: new Set(store.listings.map((l) => l.category)).size,
    };
  }, [store.listings, store.orders]);

  const steps = [
    {
      icon: Sprout,
      title: t("home.step1"),
      body: t("home.step1Body"),
    },
    {
      icon: Handshake,
      title: t("home.step2"),
      body: t("home.step2Body"),
    },
    {
      icon: PackageCheck,
      title: t("home.step3"),
      body: t("home.step3Body"),
    },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="surface-grid border-b border-forest-900/10 bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div className="flex flex-col gap-6">
            <DemoBanner />
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-forest-900 sm:text-5xl">
              {t("home.heroTitle")}
            </h1>
            <p className="max-w-xl text-base text-forest-900/75 sm:text-lg">
              {t("home.heroSubtitle")}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/register?role=farmer">
                <Button size="lg" fullWidth>
                  <Sprout className="h-5 w-5" aria-hidden />
                  {t("home.ctaFarmer")}
                </Button>
              </Link>
              <Link href="/register?role=buyer">
                <Button variant="secondary" size="lg" fullWidth>
                  <Store className="h-5 w-5" aria-hidden />
                  {t("home.ctaBuyer")}
                </Button>
              </Link>
            </div>
            <Link href="/marketplace">
              <Button variant="outline" size="lg">
                {t("home.browseCrops")}
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Button>
            </Link>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-forest-900/10 shadow-lg">
              <Image
                src={DEMO_IMAGES.hero}
                alt="Farmer walking through a green crop field"
                width={1200}
                height={800}
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-forest-900/10 bg-white/95 p-4 shadow-lg backdrop-blur sm:left-8 sm:right-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-forest-900/55">
                {t("price.title")}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <p className="text-lg font-extrabold text-forest-800">
                    {stats.listings}
                  </p>
                  <p className="text-xs text-forest-900/60">
                    {t("home.statsTitle")}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-forest-800">
                    {stats.farmers}
                  </p>
                  <p className="text-xs text-forest-900/60">
                    {t("product.farmer")}
                  </p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-forest-800">
                    {stats.orders}
                  </p>
                  <p className="text-xs text-forest-900/60">{t("nav.orders")}</p>
                </div>
                <div>
                  <p className="text-lg font-extrabold text-forest-800">
                    {stats.categories}
                  </p>
                  <p className="text-xs text-forest-900/60">
                    {t("common.category")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
          {t("home.featureTitle")}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-leaf-100 text-leaf-700">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-sm font-extrabold text-forest-900/35">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-forest-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-forest-900/70">{step.body}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Transparency */}
      <section className="border-y border-forest-900/10 bg-forest-950 text-forest-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden rounded-3xl border border-forest-50/15">
            <Image
              src={DEMO_IMAGES.market}
              alt="Fresh vegetables displayed at a market stall"
              width={1000}
              height={700}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-5">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("price.title")}
            </h2>
            <ul className="space-y-3">
              {[
                { icon: Scale, text: t("price.asking") },
                { icon: BadgeCheck, text: t("price.offered") },
                { icon: Truck, text: t("price.delivery") },
                { icon: Store, text: t("price.fee") },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-leaf-500/20 text-leaf-300">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="text-sm font-semibold text-forest-100">
                      {item.text}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="rounded-xl bg-amber-400/10 px-4 py-3 text-sm font-medium text-amber-100">
              {t("price.disclaimer")}
            </p>
          </div>
        </div>
      </section>

      {/* Featured listings */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
              {t("marketplace.title")}
            </h2>
            <p className="mt-1 text-sm text-forest-900/70">
              {t("marketplace.subtitle")}
            </p>
          </div>
          <Link href="/marketplace">
            <Button variant="outline">
              {t("home.browseCrops")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <Card className="surface-grid overflow-hidden bg-forest-900 p-8 text-forest-50 sm:p-12">
          <div className="flex flex-col items-start gap-6">
            <h2 className="max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl">
              {language === "bn"
                ? "আজই আপনার ফসলের তালিকা দিন"
                : "List your harvest today"}
            </h2>
            <p className="max-w-2xl text-sm text-forest-100/85">
              {t("home.step1Body")} {t("price.disclaimer")}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/farmer/crops/new">
                <Button variant="secondary" size="lg">
                  {t("nav.addCrop")}
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-white text-forest-900 hover:bg-cream"
                >
                  {t("nav.register")}
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
