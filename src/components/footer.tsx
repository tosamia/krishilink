"use client";

import Link from "next/link";
import { Leaf, ShieldAlert } from "lucide-react";

import { LanguageSwitcher } from "@/components/language-switcher";
import { useApp } from "@/providers/app-provider";

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="mt-auto border-t border-forest-900/10 bg-forest-950 text-forest-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-leaf-500 text-forest-950">
              <Leaf className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-lg font-extrabold">{t("app.name")}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-forest-100/80">
            {t("app.tagline")}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-forest-100/70">
            {t("nav.menu")}
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link className="hover:text-leaf-300" href="/marketplace">
                {t("nav.marketplace")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-leaf-300" href="/farmer/dashboard">
                {t("nav.dashboard")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-leaf-300" href="/orders">
                {t("nav.orders")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-leaf-300" href="/profile">
                {t("nav.profile")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wide text-forest-100/70">
            {t("profile.language")}
          </h2>
          <LanguageSwitcher className="mt-3" />
        </div>
      </div>

      <div className="border-t border-forest-50/10 px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-start gap-2 text-xs text-forest-100/70">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
          <p>{t("app.demoBanner")}</p>
        </div>
      </div>
    </footer>
  );
}
