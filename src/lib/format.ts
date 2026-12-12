import { CURRENCY } from "@/data/constants";
import type { Language } from "@/types";

function localeFor(language: Language): string {
  return language === "bn" ? "bn-BD" : "en-US";
}

/** Formats a number as Bangladeshi Taka with thousands separators. */
export function formatBDT(amount: number, language: Language = "en"): string {
  const value = new Intl.NumberFormat(localeFor(language), {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return language === "bn" ? `৳${value}` : `${CURRENCY} ${value}`;
}

/** Formats a quantity with its unit, e.g. `100 kg`. */
export function formatQuantity(
  quantity: number,
  unit: string,
  language: Language = "en",
): string {
  const value = new Intl.NumberFormat(localeFor(language), {
    maximumFractionDigits: 2,
  }).format(quantity);
  return `${value} ${unit}`;
}

/** Formats an ISO date as a short readable string. */
export function formatDate(iso: string, language: Language = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Formats an ISO date with time for order history entries. */
export function formatDateTime(iso: string, language: Language = "en"): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(language === "bn" ? "bn-BD" : "en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Map known seeded/demo crop names to Bengali display names. */
const CROP_NAME_BN: Record<string, string> = {
  "Fresh Tomato (টমেটো)": "তাজা টমেটো",
  "Fine Quality Rice": "উন্নত মানের চাল",
  "Haldipur Mango": "হালদিপুরের আম",
  "Storage Potato": "সংরক্ষিত আলু",
  "Green Chili": "কাঁচা মরিচ",
  "Masoor Dal (Pulse)": "মসুর ডাল",
  "Brinjal (Eggplant)": "বেগুন",
  "Fine Onion": "উন্নত মানের পেঁয়াজ",
  "Wheat Grain": "গম",
  "Jute Fibre": "পাট আঁশ",
  // Legacy corrupted names kept for backward-compatible display only.
  "Fresh Tomato (হাঁস)": "তাজা টমেটো",
};

export function displayCropName(name: string, language: Language): string {
  if (language !== "bn") return name;
  return CROP_NAME_BN[name] ?? name;
}
