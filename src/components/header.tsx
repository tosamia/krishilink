"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Leaf,
  LogOut,
  Menu,
  ShoppingBasket,
  Sprout,
  User as UserIcon,
  X,
} from "lucide-react";

import { LanguageSwitcher } from "@/components/language-switcher";
import { RoleSwitcher } from "@/components/role-switcher";
import { Button } from "@/components/ui/button";
import { useApp } from "@/providers/app-provider";

const emptySubscribe = () => () => {};

export function Header() {
  const pathname = usePathname();
  const { t, role, user, signOut } = useApp();
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const menuOpen = menuOpenFor === pathname;

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpenFor(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);
  // Server snapshot and first client/hydration render are both false,
  // so server HTML and the browser's first render are identical.
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  // Only show role-specific navigation after client hydration is complete.
  const safeRole = mounted ? role : "buyer";
  const safeUser = mounted ? user : null;

  const links =
    safeRole === "farmer"
      ? [
          { href: "/farmer/dashboard", label: t("nav.dashboard") },
          { href: "/farmer/crops", label: t("nav.myCrops") },
          { href: "/farmer/offers", label: t("nav.farmerOffers") },
          { href: "/orders", label: t("nav.orders") },
          { href: "/marketplace", label: t("nav.marketplace") },
        ]
      : [
          { href: "/marketplace", label: t("nav.marketplace") },
          { href: "/buyer/offers", label: t("nav.buyerOffers") },
          { href: "/orders", label: t("nav.orders") },
        ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-forest-900/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-forest-900"
          onClick={() => setMenuOpenFor(null)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-700 text-white">
            <Leaf className="h-5 w-5" aria-hidden />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight">
              {t("app.name")}
            </span>
            <span className="hidden text-[11px] font-medium text-forest-900/60 sm:block">
              {t("app.tagline")}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={[
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                isActive(link.href)
                  ? "bg-forest-100 text-forest-900"
                  : "text-forest-900/70 hover:bg-forest-50 hover:text-forest-900",
              ].join(" ")}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <RoleSwitcher />
          <LanguageSwitcher compact />
          {safeUser ? (
            <>
              <Link
                href="/profile"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-forest-800 transition hover:bg-forest-100"
              >
                <UserIcon className="h-4 w-4" aria-hidden />
                <span className="max-w-28 truncate">{safeUser.name}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" aria-hidden />
                <span className="hidden xl:inline">{t("nav.logout")}</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  {t("nav.login")}
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">{t("nav.register")}</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpenFor((open) => (open === pathname ? null : pathname))}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.menu")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest-900/15 bg-white text-forest-800 lg:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden />
          ) : (
            <Menu className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      {menuOpen ? (
        <div className="border-t border-forest-900/10 bg-white lg:hidden">
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            aria-label="Mobile navigation"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpenFor(null)}
                className={[
                  "rounded-lg px-3 py-3 text-base font-semibold transition",
                  isActive(link.href)
                    ? "bg-forest-100 text-forest-900"
                    : "text-forest-900/75 hover:bg-forest-50",
                ].join(" ")}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-forest-900/10 pt-4">
              <RoleSwitcher showLabel />
              <LanguageSwitcher />
            </div>
            {safeUser ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-forest-900/10 pt-4">
                <Link
                  href="/profile"
                  onClick={() => setMenuOpenFor(null)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-semibold text-forest-800"
                >
                  <UserIcon className="h-4 w-4" aria-hidden />
                  {safeUser.name}
                </Link>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    signOut();
                    setMenuOpenFor(null);
                  }}
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  {t("nav.logout")}
                </Button>
              </div>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-forest-900/10 pt-4">
                <Link href="/login" onClick={() => setMenuOpenFor(null)}>
                  <Button variant="outline" size="lg" fullWidth>
                    {t("nav.login")}
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMenuOpenFor(null)}>
                  <Button size="lg" fullWidth>
                    {t("nav.register")}
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}

      <div className="hidden items-center gap-2 border-t border-forest-900/10 bg-forest-50/60 px-4 py-1.5 text-[11px] font-medium text-forest-900/70 sm:flex lg:hidden">
        {safeRole === "farmer" ? (
          <Sprout className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <ShoppingBasket className="h-3.5 w-3.5" aria-hidden />
        )}
        <span className="truncate">{t("app.demoBanner")}</span>
      </div>
    </header>
  );
}
