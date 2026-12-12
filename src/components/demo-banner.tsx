"use client";

import { Info } from "lucide-react";

import { useApp } from "@/providers/app-provider";

/**
 * Persistent, always-visible demo-data disclaimer.
 *
 * Every price, user and order in KrishiLink is simulated sample data. This
 * banner makes that explicit on every page.
 */
export function DemoBanner({ className = "" }: { className?: string }) {
  const { t } = useApp();

  return (
    <div
      className={[
        "flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="note"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>{t("app.demoBanner")}</p>
    </div>
  );
}
