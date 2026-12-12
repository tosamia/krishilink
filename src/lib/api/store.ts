"use client";

import { STORE_STORAGE_KEY } from "@/data/constants";
import { SEED_LISTINGS, SEED_OFFERS, SEED_ORDERS } from "@/data/seed";
import type { CropListing, Offer, Order } from "@/types";

/**
 * Simulated persistence layer.
 *
 * All demo data lives in `localStorage` under a single versioned key. This is
 * explicitly NOT a real database: it is a stand-in so the whole marketplace
 * flow can be demonstrated without a backend. To move to a real backend
 * (Supabase/Postgres), replace the read/write functions in this file with
 * network calls and keep the same signatures.
 */
export interface DemoStore {
  listings: CropListing[];
  offers: Offer[];
  orders: Order[];
}

export function createSeedStore(): DemoStore {
  return {
    listings: structuredClone(SEED_LISTINGS),
    offers: structuredClone(SEED_OFFERS),
    orders: structuredClone(SEED_ORDERS),
  };
}

function canUseStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const probe = "__krishilink_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readStore(): DemoStore {
  if (!canUseStorage()) return createSeedStore();
  try {
    const raw = window.localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) {
      const seeded = createSeedStore();
      writeStore(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<DemoStore>;
    return {
      listings: parsed.listings ?? [],
      offers: parsed.offers ?? [],
      orders: parsed.orders ?? [],
    };
  } catch {
    return createSeedStore();
  }
}

export function writeStore(store: DemoStore): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage full or unavailable: demo data stays in memory only.
  }
}

export function resetStore(): DemoStore {
  const seeded = createSeedStore();
  writeStore(seeded);
  return seeded;
}

export function makeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
