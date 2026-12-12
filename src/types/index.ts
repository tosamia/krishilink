/**
 * KrishiLink core domain types.
 *
 * These interfaces are the contract between the UI layer and the data-access
 * layer (`src/lib/api`). They are intentionally free of any transport-specific
 * details so the mock implementation can be swapped for a real backend
 * (e.g. Supabase) without touching component code.
 */

export type Role = "farmer" | "buyer";

export type Language = "bn" | "en";

export type CropCategory =
  | "vegetables"
  | "fruits"
  | "rice"
  | "spices"
  | "pulses"
  | "other";

export type Unit = "kg" | "quintal" | "tonne" | "piece";

/** Lifecycle of a listing. `sold` is set when an accepted offer creates an order. */
export type ListingStatus = "active" | "sold" | "removed";

export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";

/**
 * Order progress stages, in order.
 * `confirmed` -> `collected` -> `in_transit` -> `delivered`
 */
export type OrderStatus = "confirmed" | "collected" | "in_transit" | "delivered";

export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  phone: string;
  email: string;
  location: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface CropListing {
  id: string;
  farmerId: string;
  farmerName: string;
  name: string;
  description: string;
  photoUrl: string;
  category: CropCategory;
  quantity: number;
  unit: Unit;
  location: string;
  /** Farmer's asking price per unit, in BDT. Demo data only. */
  askingPrice: number;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryAddress {
  recipientName: string;
  phone: string;
  district: string;
  upazila: string;
  village: string;
  addressLine: string;
}

export interface Offer {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  /** Price per unit the buyer proposes, in BDT. Demo data only. */
  offeredPrice: number;
  quantity: number;
  message: string;
  /** Delivery destination provided by buyer (demo). Optional for backward compatibility. */
  deliveryAddress?: DeliveryAddress;
  status: OfferStatus;
  createdAt: string;
  respondedAt?: string;
  /** Set when this offer was accepted and converted into an order. */
  orderId?: string;
}

export interface OrderEvent {
  status: OrderStatus;
  at: string;
  note: string;
}

export interface Order {
  id: string;
  listingId: string;
  offerId: string;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  photoUrl: string;
  quantity: number;
  unit: Unit;
  /** Farmer's asking price per unit. Demo data only. */
  askingPrice: number;
  /** Buyer's accepted offered price per unit. Demo data only. */
  offeredPrice: number;
  deliveryCost: number;
  platformFee: number;
  /** Amount the farmer receives after delivery cost and platform fee. */
  farmerNet: number;
  /** Total the buyer pays. */
  buyerTotal: number;
  /** Pickup location from the farmer/listing at order time. */
  pickupLocation?: string;
  /** Buyer's delivery destination (demo). Missing for legacy orders. */
  deliveryAddress?: DeliveryAddress;
  status: OrderStatus;
  history: OrderEvent[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Full price transparency breakdown for a listing / offer / order.
 * Every figure is simulated demo data, never a real market rate.
 */
export interface PriceBreakdown {
  unit: Unit;
  quantity: number;
  askingPrice: number;
  offeredPrice: number;
  grossSubtotal: number;
  deliveryCost: number;
  platformFee: number;
  buyerTotal: number;
  farmerNet: number;
}

export interface MarketplaceFilters {
  query: string;
  category: CropCategory | "all";
  location: string | "all";
}

export interface ListingInput {
  name: string;
  description: string;
  photoUrl: string;
  category: CropCategory;
  quantity: number;
  unit: Unit;
  location: string;
  askingPrice: number;
}

export interface OfferInput {
  listingId: string;
  offeredPrice: number;
  quantity: number;
  message: string;
  deliveryAddress?: DeliveryAddress;
}

/** Result wrapper used by the api layer so UI can show loading / error states. */
export type ApiResult<T> =
  | { status: "success"; data: T }
  | { status: "error"; message: string };

export interface DashboardStats {
  activeListings: number;
  pendingOffers: number;
  confirmedOrders: number;
  totalEarnings: number;
}
