"use client";

import { useSyncExternalStore } from "react";
import { Languages } from "lucide-react";

import { useApp } from "@/providers/app-provider";
import type { Language } from "@/types";

const emptySubscribe = () => () => {};

export function LanguageSwitcher({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { language, setLanguage, t } = useApp();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const options: { value: Language; label: string }[] = [
    { value: "bn", label: "বাংলা" },
    { value: "en", label: "EN" },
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
      aria-label={t("profile.language")}
    >
      {!compact ? (
        <Languages className="ml-1 h-4 w-4 text-forest-700" aria-hidden />
      ) : null}
      {options.map((option) => {
        const active = language === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={active}
            className={[
              "min-h-9 rounded-lg px-3 text-sm font-semibold transition",
              active
                ? "bg-forest-700 text-white"
                : "text-forest-800 hover:bg-forest-100",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
