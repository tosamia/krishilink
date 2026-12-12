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

function reconcileStoreImages(store: DemoStore): { store: DemoStore; changed: boolean } {
  const seed = createSeedStore();
  const seedListings = new Map(seed.listings.map((l) => [l.id, l]));
  const seedOrders = new Map(seed.orders.map((o) => [o.id, o]));

  let changed = false;

  const listings = store.listings.map((listing) => {
    const seeded = seedListings.get(listing.id);
    if (!seeded) return listing;
    if (listing.photoUrl === seeded.photoUrl) return listing;
    changed = true;
    return { ...listing, photoUrl: seeded.photoUrl };
  });

  // Keep any seeded listings that are missing (defensive), preserving existing ones.
  for (const seeded of seed.listings) {
    if (!listings.some((l) => l.id === seeded.id)) {
      // Do not resurrect removed demo data; only reconcile existing records.
    }
  }

  const orders = store.orders.map((order) => {
    const seeded = seedOrders.get(order.id);
    if (seeded) {
      if (order.photoUrl === seeded.photoUrl) return order;
      changed = true;
      return { ...order, photoUrl: seeded.photoUrl };
    }

    // For orders created from seeded listings, keep photo in sync with the listing's
    // current (reconciled) photo URL without changing any other order data.
    const listing = listings.find((l) => l.id === order.listingId);
    if (listing && order.photoUrl !== listing.photoUrl) {
      changed = true;
      return { ...order, photoUrl: listing.photoUrl };
    }
    return order;
  });

  return { store: { ...store, listings, orders }, changed };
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
    const store: DemoStore = {
      listings: parsed.listings ?? [],
      offers: parsed.offers ?? [],
      orders: parsed.orders ?? [],
    };

    // Reconcile seeded demo image URLs so updated crop photos appear without
    // resetting localStorage or changing IDs/prices/quantities/offers/orders.
    const reconciled = reconcileStoreImages(store);
    if (reconciled.changed) {
      writeStore(reconciled.store);
    }
    return reconciled.store;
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
