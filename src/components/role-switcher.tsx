"use client";

import { useSyncExternalStore } from "react";
import { Sprout, ShoppingBasket } from "lucide-react";

import { useApp } from "@/providers/app-provider";
import type { Role } from "@/types";

const emptySubscribe = () => () => {};

export function RoleSwitcher({
  className = "",
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const { role, setRole, t } = useApp();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const options: { value: Role; label: string; icon: typeof Sprout }[] = [
    { value: "farmer", label: t("auth.roleFarmer"), icon: Sprout },
    { value: "buyer", label: t("auth.roleBuyer"), icon: ShoppingBasket },
  ];

  // Temporary hydration workaround: render interactive control only after mount.
  if (!mounted) {
    return (
      <div
        className={[
          "inline-flex min-h-[46px] items-center gap-1 rounded-xl border border-forest-900/15 bg-white p-1",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={[
        "inline-flex items-center gap-1 rounded-xl border border-forest-900/15 bg-white p-1",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="group"
      aria-label={t("profile.switchRole")}
    >
      {options.map((option) => {
        const active = role === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setRole(option.value)}
            aria-pressed={active}
            className={[
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition",
              active
                ? "bg-leaf-600 text-forest-950"
                : "text-forest-800 hover:bg-forest-100",
            ].join(" ")}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {showLabel ? option.label : null}
          </button>
        );
      })}
    </div>
  );
}
