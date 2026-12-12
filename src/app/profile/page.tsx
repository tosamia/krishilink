"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Languages,
  LogOut,
  Save,
  Sprout,
  Store,
  User as UserIcon,
} from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { LanguageSwitcher } from "@/components/language-switcher";
import { RoleSwitcher } from "@/components/role-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LOCATIONS } from "@/data/constants";
import { formatBDT } from "@/lib/format";
import { useStoreData } from "@/hooks/use-store-data";
import { useApp } from "@/providers/app-provider";
import type { UserProfile } from "@/types";

/**
 * Profile screen.
 *
 * Lets the demo user edit their contact details, switch language and role, and
 * reset the demo data. Everything is stored locally in the browser.
 */
export default function ProfilePage() {
  const { t, language, user, updateProfile, signOut } = useApp();
  const router = useRouter();
  const { store, reset } = useStoreData();

  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [location, setLocation] = useState(user?.location ?? "");
  const [errors, setErrors] = useState<{
    name?: string;
    phone?: string;
    email?: string;
    location?: string;
  }>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const profile: UserProfile | null = user;

  const stats = useMemo(() => {
    if (!profile) return null;
    const listings = store.listings.filter(
      (listing) => listing.farmerId === profile.id && listing.status === "active",
    );
    const listingIds = new Set(
      store.listings.filter((l) => l.farmerId === profile.id).map((l) => l.id),
    );
    const offers = store.offers.filter((offer) => listingIds.has(offer.listingId));
    const orders = store.orders.filter((order) => order.farmerId === profile.id);
    return {
      activeListings: listings.length,
      pendingOffers: offers.filter((offer) => offer.status === "pending").length,
      confirmedOrders: orders.length,
      totalEarnings: orders.reduce((sum, order) => sum + order.farmerNet, 0),
    };
  }, [profile, store.listings, store.offers, store.orders]);

  const locationOptions = LOCATIONS.map((place) => ({
    value: place,
    label: place,
  }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    setResetNotice(null);

    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = t("common.required");
    if (!phone.trim()) nextErrors.phone = t("common.required");
    if (!email.trim()) nextErrors.email = t("common.required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Email is not valid";
    }
    if (!location.trim()) nextErrors.location = t("common.required");

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!profile) return;

    updateProfile({
      ...profile,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      location: location.trim(),
    });
    setNotice(t("profile.saved"));
  }

  function handleReset() {
    reset();
    setResetNotice(t("profile.resetDone"));
    setNotice(null);
  }

  function handleSignOut() {
    signOut();
    router.push("/");
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl">
          {t("profile.title")}
        </h1>
        <p className="mt-2 text-sm text-forest-900/70 sm:text-base">
          {t("auth.loginSubtitle")}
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

      {resetNotice ? (
        <div
          className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-900"
          role="status"
        >
          {resetNotice}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center gap-2">
            <UserIcon className="h-5 w-5 text-forest-700" aria-hidden />
            <CardTitle>{t("profile.editTitle")}</CardTitle>
          </CardHeader>
          <CardContent>
            {!profile ? (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-forest-900/70">{t("nav.login")}</p>
                <Link href="/login">
                  <Button size="lg" fullWidth>
                    {t("nav.login")}
                  </Button>
                </Link>
              </div>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">
                    {profile.role === "farmer" ? (
                      <Sprout className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <Store className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {t("profile.role")}:{" "}
                    {profile.role === "farmer"
                      ? t("auth.roleFarmer")
                      : t("auth.roleBuyer")}
                  </Badge>
                  <Badge tone="neutral">
                    {t("profile.language")}:{" "}
                    {language === "bn"
                      ? t("profile.languageBengali")
                      : t("profile.languageEnglish")}
                  </Badge>
                </div>

                <Input
                  label={t("auth.name")}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  error={errors.name}
                  required
                />
                <Input
                  label={t("auth.phone")}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  error={errors.phone}
                  required
                />
                <Input
                  label={t("auth.email")}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  error={errors.email}
                  required
                />
                <Input
                  label={t("common.location")}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  list="profile-locations"
                  error={errors.location}
                  required
                />
                <datalist id="profile-locations">
                  {locationOptions.map((option) => (
                    <option key={option.value} value={option.value} />
                  ))}
                </datalist>

                <Button type="submit" size="lg" fullWidth>
                  <Save className="h-5 w-5" aria-hidden />
                  {t("common.save")}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <Languages className="h-5 w-5 text-forest-700" aria-hidden />
              <CardTitle>{t("profile.language")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <LanguageSwitcher />
              <p className="text-xs text-forest-900/60">
                {t("profile.languageBengali")} / {t("profile.languageEnglish")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <Sprout className="h-5 w-5 text-forest-700" aria-hidden />
              <CardTitle>{t("profile.switchRole")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <RoleSwitcher showLabel />
              <p className="text-xs text-forest-900/60">
                {t("profile.switchRoleHint")}
              </p>
            </CardContent>
          </Card>

          {stats ? (
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.quickActions")}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-forest-900/70">
                    {t("dashboard.activeListings")}
                  </span>
                  <span className="font-bold text-forest-900">
                    {stats.activeListings}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-forest-900/70">
                    {t("dashboard.pendingOffers")}
                  </span>
                  <span className="font-bold text-forest-900">
                    {stats.pendingOffers}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-forest-900/70">
                    {t("dashboard.totalEarnings")}
                  </span>
                  <span className="font-bold text-forest-900">
                    {formatBDT(stats.totalEarnings, language)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle>{t("common.demoNote")}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button variant="outline" size="lg" fullWidth onClick={handleReset}>
                {t("profile.resetData")}
              </Button>
              <Button variant="danger" size="lg" fullWidth onClick={handleSignOut}>
                <LogOut className="h-5 w-5" aria-hidden />
                {t("nav.logout")}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
