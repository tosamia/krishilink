"use client";

import { Info, Receipt } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBDT, formatQuantity } from "@/lib/format";
import { useApp } from "@/providers/app-provider";
import type { PriceBreakdown } from "@/types";

function Row({
  label,
  value,
  strong = false,
  tone = "default",
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "default" | "accent" | "positive";
}) {
  return (
    <div
      className={[
        "flex items-baseline justify-between gap-3 py-1.5",
        strong ? "border-t border-forest-900/10 pt-2.5" : "",
      ].join(" ")}
    >
      <span
        className={[
          "text-sm",
          strong ? "font-bold text-forest-900" : "text-forest-900/75",
        ].join(" ")}
      >
        {label}
      </span>
      <span
        className={[
          "tabular-nums",
          strong ? "text-base font-extrabold" : "text-sm font-semibold",
          tone === "accent" ? "text-forest-800" : "",
          tone === "positive" ? "text-leaf-700" : "",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * Transparent price breakdown.
 *
 * Shows the farmer's asking price, the buyer's offered price, delivery cost,
 * platform fee and the farmer's net earnings. All values are simulated demo
 * figures - never live market prices.
 */
export function PriceBreakdownPanel({
  breakdown,
  className = "",
}: {
  breakdown: PriceBreakdown;
  className?: string;
}) {
  const { t, language } = useApp();

  return (
    <Card className={className}>
      <CardHeader className="flex-row items-center gap-2">
        <Receipt className="h-5 w-5 text-forest-700" aria-hidden />
        <CardTitle>{t("price.title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-3 text-xs font-medium text-forest-900/60">
          {formatQuantity(breakdown.quantity, breakdown.unit, language)}
        </p>

        <Row
          label={`${t("price.asking")} (${t("common.perUnit")})`}
          value={formatBDT(breakdown.askingPrice, language)}
        />
        <Row
          label={`${t("price.offered")} (${t("common.perUnit")})`}
          value={formatBDT(breakdown.offeredPrice, language)}
          tone="accent"
        />
        <Row
          label={t("price.gross")}
          value={formatBDT(breakdown.grossSubtotal, language)}
          strong
        />
        <Row label={t("price.delivery")} value={formatBDT(breakdown.deliveryCost, language)} />
        <Row label={t("price.fee")} value={formatBDT(breakdown.platformFee, language)} />
        <Row
          label={t("price.buyerTotal")}
          value={formatBDT(breakdown.buyerTotal, language)}
          strong
        />
        <Row
          label={t("price.farmerNet")}
          value={formatBDT(breakdown.farmerNet, language)}
          strong
          tone="positive"
        />

        <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>{t("price.disclaimer")}</span>
        </p>
      </CardContent>
    </Card>
  );
}
