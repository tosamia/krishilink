"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Sprout, Store, UserPlus } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader } from "@/components/ui/loader";
import { useApp } from "@/providers/app-provider";
import type { Role, UserProfile } from "@/types";

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  password?: string;
  location?: string;
}

function RegisterForm() {
  const { t, register } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRole = searchParams.get("role");

  const [selectedRole, setSelectedRole] = useState<Role>(
    requestedRole === "farmer" || requestedRole === "buyer"
      ? requestedRole
      : "farmer",
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!name.trim()) nextErrors.name = t("common.required");
    if (!phone.trim()) nextErrors.phone = t("common.required");
    else if (!/^[+\d][\d\s-]{6,}$/.test(phone.trim())) {
      nextErrors.phone = "Phone number is not valid";
    }
    if (!email.trim()) nextErrors.email = t("common.required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Email is not valid";
    }
    if (!password.trim()) nextErrors.password = t("common.required");
    else if (password.length < 6) {
      nextErrors.password = "At least 6 characters";
    }
    if (!location.trim()) nextErrors.location = t("common.required");

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    // Demo registration: the profile is stored locally, never transmitted.
    const profile: UserProfile = {
      id: `${selectedRole}-${Date.now().toString(36)}`,
      name: name.trim(),
      role: selectedRole,
      phone: phone.trim(),
      email: email.trim(),
      location: location.trim(),
      createdAt: new Date().toISOString(),
    };
    register(profile);
    router.push(selectedRole === "farmer" ? "/farmer/dashboard" : "/marketplace");
  }

  const roleOptions: { value: Role; label: string; icon: typeof Sprout }[] = [
    { value: "farmer", label: t("auth.roleFarmer"), icon: Sprout },
    { value: "buyer", label: t("auth.roleBuyer"), icon: Store },
  ];

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <DemoBanner />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <UserPlus className="h-5 w-5 text-forest-700" aria-hidden />
            {t("auth.registerTitle")}
          </CardTitle>
          <p className="mt-1 text-sm text-forest-900/70">
            {t("auth.registerSubtitle")}
          </p>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-forest-900">
                {t("auth.role")}
              </span>
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((option) => {
                  const Icon = option.icon;
                  const active = selectedRole === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSelectedRole(option.value)}
                      aria-pressed={active}
                      className={[
                        "flex min-h-16 items-center justify-center gap-2 rounded-xl border-2 text-sm font-bold transition",
                        active
                          ? "border-forest-700 bg-forest-50 text-forest-900"
                          : "border-forest-900/15 bg-white text-forest-900/70 hover:border-forest-400",
                      ].join(" ")}
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <Input
              label={t("auth.name")}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Rahim Mia"
              autoComplete="name"
              error={errors.name}
              required
            />

            <Input
              label={t("auth.phone")}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+880 1700 000000"
              autoComplete="tel"
              error={errors.phone}
              required
            />

            <Input
              label={t("auth.email")}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              error={errors.email}
              required
            />

            <Input
              label={t("auth.password")}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              error={errors.password}
              required
            />

            <Input
              label={t("common.location")}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Bogura"
              error={errors.location}
              required
            />

            <Button type="submit" size="lg" loading={submitting} fullWidth>
              {t("nav.register")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-forest-900/70">
        {t("auth.hasAccount")}{" "}
        <Link
          href="/login"
          className="font-bold text-forest-700 underline underline-offset-4"
        >
          {t("nav.login")}
        </Link>
      </p>
    </div>
  );
}

/**
 * `useSearchParams()` needs runtime URL data, so the form is wrapped in a
 * Suspense boundary to keep the route prerenderable.
 */
export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
          <Loader label="Loading..." />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
