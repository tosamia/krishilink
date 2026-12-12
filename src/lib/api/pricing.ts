import {
  DELIVERY_FLAT_FEE,
  PLATFORM_FEE_RATE,
} from "@/data/constants";
import type {
  CropListing,
  Offer,
  Order,
  OrderStatus,
  PriceBreakdown,
  UserProfile,
} from "@/types";

/**
 * Pure pricing helpers.
 *
 * Every number produced here is a *simulated* figure used to demonstrate
 * price transparency. They are not real market rates and no payment is taken.
 */
export function computePlatformFee(grossSubtotal: number): number {
  return Math.round(grossSubtotal * PLATFORM_FEE_RATE);
}

export function computeDeliveryCost(quantity: number): number {
  return DELIVERY_FLAT_FEE + Math.round(quantity / 50) * 20;
}

export function buildPriceBreakdown(params: {
  unit: PriceBreakdown["unit"];
  quantity: number;
  askingPrice: number;
  offeredPrice: number;
}): PriceBreakdown {
  const { unit, quantity, askingPrice, offeredPrice } = params;
  const grossSubtotal = Math.round(offeredPrice * quantity);
  const deliveryCost = computeDeliveryCost(quantity);
  const platformFee = computePlatformFee(grossSubtotal);
  const buyerTotal = grossSubtotal + deliveryCost + platformFee;
  const farmerNet = grossSubtotal - platformFee;

  return {
    unit,
    quantity,
    askingPrice,
    offeredPrice,
    grossSubtotal,
    deliveryCost,
    platformFee,
    buyerTotal,
    farmerNet,
  };
}

/**
 * Compute a breakdown for a listing using the farmer's asking price as the
 * reference price (used before an offer exists).
 */
export function breakdownForListing(listing: CropListing): PriceBreakdown {
  return buildPriceBreakdown({
    unit: listing.unit,
    quantity: listing.quantity,
    askingPrice: listing.askingPrice,
    offeredPrice: listing.askingPrice,
  });
}

/**
 * Compute a breakdown for an offer using the buyer's proposed price.
 */
export function breakdownForOffer(offer: Offer, listing?: CropListing): PriceBreakdown {
  return buildPriceBreakdown({
    unit: listing?.unit ?? "kg",
    quantity: offer.quantity,
    askingPrice: listing?.askingPrice ?? offer.offeredPrice,
    offeredPrice: offer.offeredPrice,
  });
}

export function breakdownForOrder(order: Order): PriceBreakdown {
  return {
    unit: order.unit,
    quantity: order.quantity,
    askingPrice: order.askingPrice,
    offeredPrice: order.offeredPrice,
    grossSubtotal: order.offeredPrice * order.quantity,
    deliveryCost: order.deliveryCost,
    platformFee: order.platformFee,
    buyerTotal: order.buyerTotal,
    farmerNet: order.farmerNet,
  };
}

export const ORDER_FLOW: OrderStatus[] = [
  "confirmed",
  "collected",
  "in_transit",
  "delivered",
];

export function nextOrderStatus(
  current: OrderStatus,
): OrderStatus | null {
  const index = ORDER_FLOW.indexOf(current);
  if (index === -1 || index === ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[index + 1];
}

export function orderStatusNote(status: OrderStatus): string {
  switch (status) {
    case "confirmed":
      return "Offer accepted, order confirmed";
    case "collected":
      return "Crop collected by the delivery partner";
    case "in_transit":
      return "Shipment is on the way";
    case "delivered":
      return "Delivered to the buyer";
  }
}

export function isFarmerOwner(
  user: UserProfile | null,
  listing: CropListing,
): boolean {
  return !!user && user.role === "farmer" && user.id === listing.farmerId;
}
