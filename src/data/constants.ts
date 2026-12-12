import type {
  CropCategory,
  Language,
  Role,
  Unit,
} from "@/types";

/** Platform fee applied on the gross subtotal. Simulated for the demo. */
export const PLATFORM_FEE_RATE = 0.01;

/** Flat simulated delivery cost per order. */
export const DELIVERY_FLAT_FEE = 120;

/** Currency label used across the UI. */
export const CURRENCY = "BDT";

export const LANGUAGE_STORAGE_KEY = "krishilink.language";
export const ROLE_STORAGE_KEY = "krishilink.role";
export const USER_STORAGE_KEY = "krishilink.user";
export const STORE_STORAGE_KEY = "krishilink.store.v1";

export const DEFAULT_LANGUAGE: Language = "bn";
export const DEFAULT_ROLE: Role = "buyer";

export const CATEGORY_LABELS: Record<CropCategory, { en: string; bn: string }> = {
  vegetables: { en: "Vegetables", bn: "সবজি" },
  fruits: { en: "Fruits", bn: "ফল" },
  rice: { en: "Rice & Grains", bn: "ধান ও শস্য" },
  spices: { en: "Spices", bn: "মসলা" },
  pulses: { en: "Pulses", bn: "ডাল" },
  other: { en: "Other", bn: "অন্যান্য" },
};

export const UNIT_LABELS: Record<Unit, { en: string; bn: string }> = {
  kg: { en: "kg", bn: "কেজি" },
  quintal: { en: "quintal", bn: "কুইন্টাল" },
  tonne: { en: "tonne", bn: "টন" },
  piece: { en: "piece", bn: "পিস" },
};

export const LOCATIONS = [
  "Bogura",
  "Rajshahi",
  "Kushtia",
  "Dinajpur",
  "Rangpur",
  "Comilla",
  "Sylhet",
  "Faridpur",
] as const;

/**
 * Unsplash source photos (explicit width/height params) used by the seeded
 * demo data. These are remote images, so `images.remotePatterns` in
 * next.config.ts allows `images.unsplash.com`.
 */
export const DEMO_IMAGES = {
  // Crop photos: local verified copies from Wikimedia Commons (crop-named source files).
  // Verified by Wikimedia imageinfo metadata (ObjectName/ImageDescription) and local JPEG decode.
  tomato: "/images/crops/tomato.jpg",
  rice: "/images/crops/rice.jpg",
  mango: "/images/crops/mango.jpg",
  potato: "/images/crops/potato.jpg",
  chili: "/images/crops/chili.jpg",
  lentil: "/images/crops/lentil.jpg",
  eggplant: "/images/crops/eggplant.jpg",
  onion: "/images/crops/onion.jpg",
  wheat: "/images/crops/wheat.jpg",
  jute: "/images/crops/jute.jpg",
  farmer: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?w=400&h=400&fit=crop&auto=format",
  market: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1600&h=900&fit=crop&auto=format",
  hero: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1600&h=900&fit=crop&auto=format",
  field: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=1200&h=800&fit=crop&auto=format",
  basket: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=800&fit=crop&auto=format",
} as const;
