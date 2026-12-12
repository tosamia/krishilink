"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, ShieldCheck, Sprout, Store } from "lucide-react";

import { DemoBanner } from "@/components/demo-banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useApp } from "@/providers/app-provider";
import type { Role } from "@/types";

export default function LoginPage() {
  const { t, signInAs, role } = useApp();
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role>(role);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) nextErrors.email = t("common.required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Email is not valid";
    }
    if (!password.trim()) nextErrors.password = t("common.required");
    else if (password.length < 4) nextErrors.password = "At least 4 characters";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    // Demo auth: no credentials are verified or transmitted anywhere.
    signInAs(selectedRole);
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
            <LogIn className="h-5 w-5 text-forest-700" aria-hidden />
            {t("auth.loginTitle")}
          </CardTitle>
          <p className="mt-1 text-sm text-forest-900/70">
            {t("auth.loginSubtitle")}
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
              placeholder="••••••"
              autoComplete="current-password"
              error={errors.password}
              required
            />

            <Button type="submit" size="lg" loading={submitting} fullWidth>
              {t("nav.login")}
            </Button>
          </form>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-forest-50 px-4 py-3 text-xs font-medium text-forest-900/75">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden />
            <p>
              {t("auth.loginSubtitle")} Demo user:{" "}
              <span className="font-bold">
                {selectedRole === "farmer" ? "Rahim Mia" : "Asha Khatun"}
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-forest-900/70">
        {t("auth.noAccount")}{" "}
        <Link
          href="/register"
          className="font-bold text-forest-700 underline underline-offset-4"
        >
          {t("nav.register")}
        </Link>
      </p>
    </div>
  );
}
