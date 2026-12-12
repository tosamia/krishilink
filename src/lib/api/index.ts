"use client";

import {
  makeId,
  readStore,
  resetStore,
  writeStore,
  type DemoStore,
} from "@/lib/api/store";
import {
  buildPriceBreakdown,
  nextOrderStatus,
  orderStatusNote,
} from "@/lib/api/pricing";
import { DEMO_BUYER, DEMO_FARMER } from "@/data/seed";
import type {
  ApiResult,
  CropListing,
  DashboardStats,
  ListingInput,
  MarketplaceFilters,
  Offer,
  OfferInput,
  Order,
  OrderStatus,
  UserProfile,
} from "@/types";

/**
 * Data-access layer for KrishiLink.
 *
 * Every UI-facing data need goes through these functions so the presentation
 * layer never touches storage directly. The current implementation is a
 * simulated local store (`src/lib/api/store.ts`); swapping in a real backend
 * (for example Supabase) only requires re-implementing the functions in this
 * file against the same signatures and the types in `src/types`.
 */

function ok<T>(data: T): ApiResult<T> {
  return { status: "success", data };
}

function fail<T>(message: string): ApiResult<T> {
  return { status: "error", message };
}

/* ------------------------------------------------------------------ */
/* Listings                                                            */
/* ------------------------------------------------------------------ */

export function listListings(filters?: Partial<MarketplaceFilters>): CropListing[] {
  const store = readStore();
  const query = (filters?.query ?? "").trim().toLowerCase();
  const category = filters?.category ?? "all";
  const location = filters?.location ?? "all";

  return store.listings
    .filter((listing) => listing.status !== "removed")
    .filter((listing) => {
      if (category !== "all" && listing.category !== category) return false;
      if (location !== "all" && listing.location !== location) return false;
      if (!query) return true;
      const haystack = [
        listing.name,
        listing.description,
        listing.farmerName,
        listing.location,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
}

export function getListing(id: string): ApiResult<CropListing> {
  const store = readStore();
  const listing = store.listings.find((item) => item.id === id);
  if (!listing) return fail("Listing not found");
  return ok(listing);
}

export function listListingsByFarmer(farmerId: string): CropListing[] {
  return readStore().listings
    .filter((listing) => listing.farmerId === farmerId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createListing(
  farmer: UserProfile,
  input: ListingInput,
): ApiResult<CropListing> {
  if (!input.name.trim()) return fail("Crop name is required");
  if (!input.location.trim()) return fail("Location is required");
  if (!(input.quantity > 0)) return fail("Quantity must be greater than zero");
  if (!(input.askingPrice > 0)) return fail("Asking price must be greater than zero");

  const now = new Date().toISOString();
  const listing: CropListing = {
    id: makeId("crop"),
    farmerId: farmer.id,
    farmerName: farmer.name,
    name: input.name.trim(),
    description: input.description.trim(),
    photoUrl: input.photoUrl.trim(),
    category: input.category,
    quantity: input.quantity,
    unit: input.unit,
    location: input.location.trim(),
    askingPrice: input.askingPrice,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const store = readStore();
  store.listings.unshift(listing);
  writeStore(store);
  return ok(listing);
}

export function updateListing(
  id: string,
  input: ListingInput,
): ApiResult<CropListing> {
  if (!input.name.trim()) return fail("Crop name is required");
  if (!input.location.trim()) return fail("Location is required");
  if (!(input.quantity > 0)) return fail("Quantity must be greater than zero");
  if (!(input.askingPrice > 0)) return fail("Asking price must be greater than zero");

  const store = readStore();
  const index = store.listings.findIndex((item) => item.id === id);
  if (index === -1) return fail("Listing not found");

  const updated: CropListing = {
    ...store.listings[index],
    name: input.name.trim(),
    description: input.description.trim(),
    photoUrl: input.photoUrl.trim(),
    category: input.category,
    quantity: input.quantity,
    unit: input.unit,
    location: input.location.trim(),
    askingPrice: input.askingPrice,
    updatedAt: new Date().toISOString(),
  };
  store.listings[index] = updated;
  writeStore(store);
  return ok(updated);
}

export function deleteListing(id: string): ApiResult<null> {
  const store = readStore();
  const index = store.listings.findIndex((item) => item.id === id);
  if (index === -1) return fail("Listing not found");

  store.listings[index] = {
    ...store.listings[index],
    status: "removed",
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
  return ok(null);
}

/* ------------------------------------------------------------------ */
/* Offers                                                              */
/* ------------------------------------------------------------------ */

export function listOffersForListing(listingId: string): Offer[] {
  return readStore().offers
    .filter((offer) => offer.listingId === listingId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listOffersByBuyer(buyerId: string): Offer[] {
  return readStore().offers
    .filter((offer) => offer.buyerId === buyerId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function listOffersForFarmer(farmerId: string): Offer[] {
  const store = readStore();
  const listingIds = new Set(
    store.listings
      .filter((listing) => listing.farmerId === farmerId)
      .map((listing) => listing.id),
  );
  return store.offers
    .filter((offer) => listingIds.has(offer.listingId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function normalizeDeliveryAddress(input: OfferInput["deliveryAddress"]) {
  if (!input) return undefined;
  const address = {
    recipientName: input.recipientName.trim(),
    phone: input.phone.trim(),
    district: input.district.trim(),
    upazila: input.upazila.trim(),
    village: input.village.trim(),
    addressLine: input.addressLine.trim(),
  };
  const hasAny = Object.values(address).some(Boolean);
  if (!hasAny) return undefined;
  const hasAll = Object.values(address).every(Boolean);
  if (!hasAll) return null;
  return address;
}

export function createOffer(
  buyer: UserProfile,
  input: OfferInput,
): ApiResult<Offer> {
  if (!(input.offeredPrice > 0)) {
    return fail("Offered price must be greater than zero");
  }
  if (!(input.quantity > 0)) {
    return fail("Quantity must be greater than zero");
  }

  const deliveryAddress = normalizeDeliveryAddress(input.deliveryAddress);
  if (deliveryAddress === null) {
    return fail("Delivery address is incomplete");
  }

  const store = readStore();
  const listing = store.listings.find((item) => item.id === input.listingId);
  if (!listing) return fail("Listing not found");
  if (listing.status !== "active") return fail("This listing is not active");

  const offer: Offer = {
    id: makeId("offer"),
    listingId: input.listingId,
    buyerId: buyer.id,
    buyerName: buyer.name,
    offeredPrice: input.offeredPrice,
    quantity: input.quantity,
    message: input.message.trim(),
    ...(deliveryAddress ? { deliveryAddress } : {}),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  store.offers.unshift(offer);
  writeStore(store);
  return ok(offer);
}

/**
 * Accept an offer: marks the offer accepted, marks the listing as sold and
 * creates a confirmed order with a full price breakdown.
 */
export function acceptOffer(
  offerId: string,
): ApiResult<{ offer: Offer; order: Order }> {
  const store = readStore();
  const offerIndex = store.offers.findIndex((item) => item.id === offerId);
  if (offerIndex === -1) return fail("Offer not found");

  const offer = store.offers[offerIndex];
  if (offer.status !== "pending") {
    return fail("Only pending offers can be accepted");
  }

  const listing = store.listings.find((item) => item.id === offer.listingId);
  if (!listing) return fail("Listing not found");

  const breakdown = buildPriceBreakdown({
    unit: listing.unit,
    quantity: offer.quantity,
    askingPrice: listing.askingPrice,
    offeredPrice: offer.offeredPrice,
  });

  const now = new Date().toISOString();
  const order: Order = {
    id: makeId("order"),
    listingId: listing.id,
    offerId: offer.id,
    buyerId: offer.buyerId,
    buyerName: offer.buyerName,
    farmerId: listing.farmerId,
    farmerName: listing.farmerName,
    cropName: listing.name,
    photoUrl: listing.photoUrl,
    quantity: offer.quantity,
    unit: listing.unit,
    askingPrice: listing.askingPrice,
    offeredPrice: offer.offeredPrice,
    deliveryCost: breakdown.deliveryCost,
    platformFee: breakdown.platformFee,
    farmerNet: breakdown.farmerNet,
    buyerTotal: breakdown.buyerTotal,
    pickupLocation: listing.location,
    ...(offer.deliveryAddress ? { deliveryAddress: offer.deliveryAddress } : {}),
    status: "confirmed",
    history: [{ status: "confirmed", at: now, note: orderStatusNote("confirmed") }],
    createdAt: now,
    updatedAt: now,
  };

  const acceptedOffer: Offer = {
    ...offer,
    status: "accepted",
    respondedAt: now,
    orderId: order.id,
  };

  store.offers[offerIndex] = acceptedOffer;
  store.listings = store.listings.map((item) =>
    item.id === listing.id
      ? { ...item, status: "sold", updatedAt: now }
      : item,
  );
  store.orders.unshift(order);
  writeStore(store);

  return ok({ offer: acceptedOffer, order });
}

export function rejectOffer(offerId: string): ApiResult<Offer> {
  const store = readStore();
  const index = store.offers.findIndex((item) => item.id === offerId);
  if (index === -1) return fail("Offer not found");
  if (store.offers[index].status !== "pending") {
    return fail("Only pending offers can be rejected");
  }
  const updated: Offer = {
    ...store.offers[index],
    status: "rejected",
    respondedAt: new Date().toISOString(),
  };
  store.offers[index] = updated;
  writeStore(store);
  return ok(updated);
}

export function withdrawOffer(offerId: string): ApiResult<Offer> {
  const store = readStore();
  const index = store.offers.findIndex((item) => item.id === offerId);
  if (index === -1) return fail("Offer not found");
  if (store.offers[index].status !== "pending") {
    return fail("Only pending offers can be withdrawn");
  }
  const updated: Offer = {
    ...store.offers[index],
    status: "withdrawn",
    respondedAt: new Date().toISOString(),
  };
  store.offers[index] = updated;
  writeStore(store);
  return ok(updated);
}

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */

export function listOrders(filter: {
  buyerId?: string;
  farmerId?: string;
}): Order[] {
  const store = readStore();
  return store.orders
    .filter((order) => {
      if (filter.buyerId && order.buyerId !== filter.buyerId) return false;
      if (filter.farmerId && order.farmerId !== filter.farmerId) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrder(id: string): ApiResult<Order> {
  const order = readStore().orders.find((item) => item.id === id);
  if (!order) return fail("Order not found");
  return ok(order);
}

/**
 * Advance an order to the next stage in the confirmed -> collected ->
 * in_transit -> delivered flow. The transition is recorded in the order
 * history so both buyer and farmer see the same progress.
 */
export function updateOrderStatus(
  id: string,
  status: OrderStatus,
): ApiResult<Order> {
  const store = readStore();
  const index = store.orders.findIndex((item) => item.id === id);
  if (index === -1) return fail("Order not found");

  const order = store.orders[index];
  if (order.status === status) return ok(order);

  const now = new Date().toISOString();
  const updated: Order = {
    ...order,
    status,
    history: [...order.history, { status, at: now, note: orderStatusNote(status) }],
    updatedAt: now,
  };
  store.orders[index] = updated;
  writeStore(store);
  return ok(updated);
}

export function advanceOrder(id: string): ApiResult<Order> {
  const order = readStore().orders.find((item) => item.id === id);
  if (!order) return fail("Order not found");
  const next = nextOrderStatus(order.status);
  if (!next) return fail("Order is already delivered");
  return updateOrderStatus(id, next);
}

/* ------------------------------------------------------------------ */
/* Dashboard + demo helpers                                            */
/* ------------------------------------------------------------------ */

export function getFarmerStats(farmerId: string): DashboardStats {
  const store = readStore();
  const listings = store.listings.filter(
    (listing) => listing.farmerId === farmerId && listing.status === "active",
  );
  const listingIds = new Set(
    store.listings
      .filter((listing) => listing.farmerId === farmerId)
      .map((listing) => listing.id),
  );
  const offers = store.offers.filter((offer) => listingIds.has(offer.listingId));
  const orders = store.orders.filter((order) => order.farmerId === farmerId);

  return {
    activeListings: listings.length,
    pendingOffers: offers.filter((offer) => offer.status === "pending").length,
    confirmedOrders: orders.length,
    totalEarnings: orders.reduce((sum, order) => sum + order.farmerNet, 0),
  };
}

export function getDemoProfiles(): { farmer: UserProfile; buyer: UserProfile } {
  return { farmer: DEMO_FARMER, buyer: DEMO_BUYER };
}

export function resetDemoData(): DemoStore {
  return resetStore();
}

export function getStoreSnapshot(): DemoStore {
  return readStore();
}
