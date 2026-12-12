"use client";

import { Check, CircleDot } from "lucide-react";

import { ORDER_FLOW } from "@/lib/api/pricing";
import { formatDateTime } from "@/lib/format";
import { useApp } from "@/providers/app-provider";
import type { Order, OrderStatus } from "@/types";

const STATUS_ICON: Record<OrderStatus, string> = {
  confirmed: "অর্ডার নিশ্চিত",
  collected: "ফসল সংগ্রহ করা হয়েছে",
  in_transit: "পথে আছে",
  delivered: "ডেলিভারি সম্পন্ন",
};

const STATUS_EN: Record<OrderStatus, string> = {
  confirmed: "Order confirmed",
  collected: "Crop collected",
  in_transit: "In transit",
  delivered: "Delivered",
};

/**
 * Order progress stepper: confirmed -> collected -> in transit -> delivered.
 * Progress is driven by the order history stored in the demo store, so the
 * buyer and the farmer always see the same state.
 */
export function OrderProgress({ order }: { order: Order }) {
  const { language } = useApp();
  const currentIndex = ORDER_FLOW.indexOf(order.status);

  const label = (status: OrderStatus) =>
    language === "bn" ? STATUS_ICON[status] : STATUS_EN[status];

  return (
    <div>
      <ol className="flex flex-col gap-0 sm:flex-row sm:items-start sm:gap-2">
        {ORDER_FLOW.map((status, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          const historyEntry = order.history.find(
            (event) => event.status === status,
          );
          return (
            <li
              key={status}
              className="flex flex-1 items-start gap-3 sm:flex-col sm:gap-2"
            >
              <div className="flex flex-col items-center sm:w-full sm:flex-row">
                <span
                  className={[
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2",
                    done
                      ? "border-forest-700 bg-forest-700 text-white"
                      : current
                        ? "border-leaf-600 bg-leaf-100 text-leaf-700"
                        : "border-forest-900/20 bg-white text-forest-900/30",
                  ].join(" ")}
                >
                  {done ? (
                    <Check className="h-4 w-4" aria-hidden />
                  ) : (
                    <CircleDot className="h-4 w-4" aria-hidden />
                  )}
                </span>
                {index < ORDER_FLOW.length - 1 ? (
                  <span
                    className={[
                      "my-1 h-8 w-0.5 rounded sm:my-0 sm:ml-2 sm:h-0.5 sm:w-full",
                      done ? "bg-forest-700" : "bg-forest-900/15",
                    ].join(" ")}
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className="pb-4 sm:pb-0">
                <p
                  className={[
                    "text-sm font-bold",
                    current
                      ? "text-leaf-800"
                      : done
                        ? "text-forest-800"
                        : "text-forest-900/45",
                  ].join(" ")}
                >
                  {label(status)}
                </p>
                {historyEntry ? (
                  <p className="text-xs text-forest-900/55">
                    {formatDateTime(historyEntry.at)}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
