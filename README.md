# krishilink

**KrishiLink / কৃষিলিঙ্ক** — a bilingual (বাংলা / English) farm-to-market marketplace frontend where farmers list crops, buyers send offers, and accepted offers become trackable orders.

> **Demo data only.** Every user, listing, price, offer and order in this project is simulated sample data stored in your own browser. Nothing is a live market rate, no payment is processed, and there is no real logistics tracking. See [Demo-data disclaimer](#demo-data-disclaimer).

---

## Stack

- **Next.js 16.5.1** (App Router, Turbopack) + **React 19.3.1**
- **TypeScript 5** (strict)
- **Tailwind CSS 4** (via `@tailwindcss/turbopack`)
- **lucide-react** for icons
- **next/font/google** — `Plus_Jakarta_Sans` (Latin) and `Noto_Sans_Bengali` (Bengali)

---

## Setup

```powershell
npm install
```

`node_modules` is required; if the folder is missing, run the install command above first.

## Run the dev server

```powershell
npm run dev
```

Then open <http://localhost:3000>.

## Production build

```powershell
npm run build     # next build  (compile + type-check + prerender)
npm run start     # next start  (serve the production build)
```

## Lint

```powershell
npm run lint      # eslint (eslint-config-next core-web-vitals + typescript)
```

## Type-check

```powershell
npx tsc --noEmit   # type-check only, no emit
```

`npm run build` already runs the same TypeScript check as part of `next build`,
so `npx tsc --noEmit` is only needed for a fast standalone type-check.

---

## Routes

| # | Route | File | Purpose |
|---|-------|------|---------|
| 1 | `/` | `src/app/page.tsx` | Landing page: hero, how-it-works, live listing preview, marketplace stats |
| 2 | `/login` | `src/app/login/page.tsx` | Demo login (no credentials are verified or sent anywhere) |
| 3 | `/register` | `src/app/register/page.tsx` | Demo registration, accepts `?role=farmer` / `?role=buyer` |
| 4 | `/farmer/dashboard` | `src/app/farmer/dashboard/page.tsx` | Farmer stats: active listings, pending offers, confirmed orders, net earnings |
| 5 | `/farmer/crops/new` | `src/app/farmer/crops/new/page.tsx` | Create a listing (Bengali-first, large touch targets) |
| 6 | `/farmer/crops` | `src/app/farmer/crops/page.tsx` | My listings: edit, delete (soft delete with confirmation) |
| 7 | `/marketplace` | `src/app/marketplace/page.tsx` | Browse listings with search + category + location filters |
| 8 | `/marketplace/[id]` | `src/app/marketplace/[id]/page.tsx` | Listing detail with photo, price breakdown and "send offer" dialog |
| 9 | `/buyer/offers` | `src/app/buyer/offers/page.tsx` | My offers: withdraw a pending offer, jump to the created order |
| 10 | `/farmer/offers` | `src/app/farmer/offers/page.tsx` | Buyer offers inbox: accept (creates an order) or reject |
| 11 | `/orders` | `src/app/orders/page.tsx` | Order list for the current role, filterable by status |
| 12 | `/orders/[id]` | `src/app/orders/[id]/page.tsx` | Order detail: progress stepper, price breakdown, status advance |
| 13 | `/profile` | `src/app/profile/page.tsx` | Edit profile, switch language/role, reset demo data |

Supporting route: `/farmer/crops/[id]/edit` (edit an existing listing).

---

## Demo workflow

The seeded data makes the full trade reproducible on first load, with no account needed:

1. **Farmer lists** — `/farmer/crops/new`. Seed listing `crop-rahim-tomato` is Rahim Mia's **100 kg tomato** at BDT 45/kg in Bogura.
2. **Buyer browses** — `/marketplace`, filter by category `Vegetables` and location `Bogura`, or search `tomato`.
3. **Buyer opens the listing** — `/marketplace/crop-rahim-tomato` shows the photo, asking price and the full price breakdown.
4. **Buyer sends an offer** — offer dialog with price + quantity + message, validated before submit.
5. **Farmer accepts** — `/farmer/offers` → **Accept** (confirmation dialog). This marks the offer `accepted`, marks the listing `sold`, and creates a `confirmed` order. The offer list and the order list both update immediately.
6. **Order advances** — `/orders` → `/orders/[id]` → **Move to next stage**: `Confirmed → Collected → In Transit → Delivered`. Each transition is appended to the order history and rendered by the progress stepper.

Use the **role switcher** (sprout / basket icons in the header) to move between the farmer and buyer view, and the **language switcher** (বাংলা / EN) to change language at any time. Both are also on `/profile`.

---

## Data layer

All reads and writes go through `src/lib/api`. Components never touch storage directly.

### `src/lib/api/store.ts` — simulated persistence

```ts
export interface DemoStore { listings: CropListing[]; offers: Offer[]; orders: Order[]; }
export function createSeedStore(): DemoStore
export function readStore(): DemoStore
export function writeStore(store: DemoStore): void
export function resetStore(): DemoStore
export function makeId(prefix: string): string
```

State lives in `localStorage` under one versioned key (`krishilink.store.v1`, see `STORE_STORAGE_KEY` in `src/data/constants.ts`). If storage is unavailable the store falls back to the in-memory seed, so the UI still works.

### `src/lib/api/index.ts` — the API surface

| Function | Purpose |
|---|---|
| `listListings(filters?)` | Filter by `query`, `category`, `location` |
| `getListing(id)` | Single listing |
| `listListingsByFarmer(farmerId)` | Farmer's own listings |
| `createListing(farmer, input)` | Validate + create (name/location required, quantity & price > 0) |
| `updateListing(id, input)` | Validate + update |
| `deleteListing(id)` | Soft delete → `status: "removed"` |
| `listOffersForListing(listingId)` / `listOffersByBuyer(buyerId)` / `listOffersForFarmer(farmerId)` | Offer queries |
| `createOffer(buyer, input)` | Buyer sends an offer on an active listing |
| `acceptOffer(offerId)` | **Offer → order path** (see below) |
| `rejectOffer(offerId)` | Mark rejected |
| `withdrawOffer(offerId)` | Buyer withdraws a pending offer |
| `listOrders({ buyerId?, farmerId? })` | Order queries |
| `getOrder(id)` | Single order |
| `updateOrderStatus(id, status)` | Set status + append history event |
| `advanceOrder(id)` | Advance one step along the flow |
| `getFarmerStats(farmerId)` | Dashboard counters |
| `getDemoProfiles()` / `resetDemoData()` / `getStoreSnapshot()` | Demo helpers |

### Entity shapes (`src/types/index.ts`)

- `UserProfile` — `id, name, role ("farmer" | "buyer"), phone, email, location, avatarUrl?, createdAt`
- `CropListing` — `id, farmerId, farmerName, name, description, photoUrl, category, quantity, unit, location, askingPrice, status ("active" | "sold" | "removed"), createdAt, updatedAt`
- `Offer` — `id, listingId, buyerId, buyerName, offeredPrice, quantity, message, status ("pending" | "accepted" | "rejected" | "withdrawn"), createdAt, respondedAt?, orderId?`
- `Order` — `id, listingId, offerId, buyerId, buyerName, farmerId, farmerName, cropName, photoUrl, quantity, unit, askingPrice, offeredPrice, deliveryCost, platformFee, farmerNet, buyerTotal, status, history[], createdAt, updatedAt`
- `OrderEvent` — `status, at, note`
- `PriceBreakdown` — `unit, quantity, askingPrice, offeredPrice, grossSubtotal, deliveryCost, platformFee, buyerTotal, farmerNet`

### Offer → order creation path

`acceptOffer` in `src/lib/api/index.ts` is the single place where a trade becomes an order:

```ts
const order: Order = { id: makeId("order"), ..., status: "confirmed",
  history: [{ status: "confirmed", at: now, note: orderStatusNote("confirmed") }], ... };

const acceptedOffer: Offer = { ...offer, status: "accepted", respondedAt: now, orderId: order.id };

store.offers[offerIndex] = acceptedOffer;
store.listings = store.listings.map((item) =>
  item.id === listing.id ? { ...item, status: "sold", updatedAt: now } : item);
store.orders.unshift(order);
writeStore(store);
```

So one write updates **both** the offer list and the order list, and the listing becomes `sold`. The farmer's offer card shows a **View order** button once `offer.orderId` is set.

### Order status advance path

`src/lib/api/pricing.ts` owns the flow:

```ts
export const ORDER_FLOW: OrderStatus[] = ["confirmed", "collected", "in_transit", "delivered"];
export function nextOrderStatus(current: OrderStatus): OrderStatus | null
export function orderStatusNote(status: OrderStatus): string
```

`advanceOrder(id)` resolves the next status and delegates to `updateOrderStatus(id, next)`, which appends a history event:

```ts
const updated: Order = { ...order, status,
  history: [...order.history, { status, at: now, note: orderStatusNote(status) }],
  updatedAt: now };
```

The stepper (`src/components/order-progress.tsx`) reads that history, so buyer and farmer always see the same progress.

### Offer / order sync with the UI

`src/hooks/use-store-data.ts` subscribes React to the store via `useSyncExternalStore`. Mutations call `refresh()`, which re-reads the snapshot and notifies every subscriber — so the offer list, the order list, the dashboard counters and the marketplace all re-render together.

### Pricing helpers (`src/lib/api/pricing.ts`)

```ts
export function computePlatformFee(grossSubtotal: number): number   // PLATFORM_FEE_RATE = 0.05
export function computeDeliveryCost(quantity: number): number       // DELIVERY_FLAT_FEE = 120 + 20 per 50 units
export function buildPriceBreakdown(params): PriceBreakdown
export function breakdownForListing(listing): PriceBreakdown
export function breakdownForOffer(offer, listing?): PriceBreakdown
export function breakdownForOrder(order): PriceBreakdown
```

### Swapping in Supabase (or any backend)

1. **Types stay.** `src/types/index.ts` is transport-agnostic — keep it as the contract.
2. **Replace the implementations, not the signatures.** Re-implement the functions in `src/lib/api/index.ts` against your client (`supabase.from("listings").select(...)` etc.). Every function already returns `ApiResult<T>` (`{ status: "success", data }` / `{ status: "error", message }`), so the UI needs no changes.
3. **Replace `src/lib/api/store.ts`.** `localStorage` persistence becomes Supabase queries; keep `readStore`/`writeStore` as the seam if you want a cache.
4. **Map rows to the entity interfaces.** Table columns should map 1:1 onto `CropListing`, `Offer`, `Order` (camelCase column names keep this trivial).
5. **Move the offer→order transaction server-side.** `acceptOffer` must become a Postgres function / RPC so that "offer accepted + listing sold + order created" is atomic rather than three client-side writes.
6. **Serve images from a real host** and add its hostname to `images.remotePatterns` in `next.config.ts` (currently `images.unsplash.com`).
7. **Auth.** `src/providers/app-provider.tsx` currently stores a demo profile in `localStorage`; replace `signInAs` / `register` / `signOut` with Supabase Auth (session in context, user row in `profiles`).

---

## Price breakdown

`src/components/price-breakdown.tsx` renders, in order:

1. **Farmer asking price** (per unit)
2. **Buyer offered price** (per unit)
3. **Gross subtotal** = offered price × quantity
4. **Delivery cost** (simulated flat fee + per-50-units increment)
5. **Platform fee** (5% of the gross subtotal)
6. **Buyer pays** = gross + delivery + fee
7. **Farmer net earnings** = gross − fee

Every figure is labelled as sample data: the panel title is *"Price breakdown (sample data)" / "দামের হিসাব (নমুনা ডেটা)"*, each listing card shows a *"Demo figure — not a real market price"* note, and a permanent amber disclaimer sits at the bottom of the panel:

> "All amounts are simulated demo values for illustration only. They are not live market prices and no payment is processed."

The same disclaimer appears in the global `DemoBanner` on every page and in the footer.

---

## Language switching

- `src/lib/i18n.ts` holds a `DICTIONARY` of `{ en, bn }` pairs; `translate(key, language)` resolves a string and `TranslationKey` is derived from the dictionary keys, so `t("…")` is type-checked.
- `src/providers/app-provider.tsx` owns the `language` state, persists it to `localStorage` (`krishilink.language`) and keeps `document.documentElement.lang` in sync.
- `src/components/language-switcher.tsx` renders the **বাংলা / EN** toggle (header, mobile menu and footer). Clicking it re-renders every translated string on the page.
- **Bengali is the default** (`DEFAULT_LANGUAGE = "bn"`), and the farmer surfaces are built Bengali-first: large buttons, prominent icons, simple wording.

---

## Demo-data disclaimer

- All prices, users, listings, offers and orders are **simulated sample data**. They are not live market rates and no payment is ever taken.
- Order status changes are recorded **in this browser only** — there is no live logistics or courier tracking.
- "Login" and "register" are demo flows: no credentials are verified, hashed, or transmitted anywhere.
- Seed data lives in `src/data/seed.ts`; the disclaimer banner is `src/components/demo-banner.tsx` and is rendered on every route.

---

## Project layout

```
src/
  app/                 # 13 route pages (+ /farmer/crops/[id]/edit)
  components/          # header, footer, switchers, demo-banner, price-breakdown,
                       # order-progress, listing-card, crop-form
  components/ui/       # button, card, input, badge, empty-state, loader, modal
  data/                # constants.ts (labels, fees, image URLs), seed.ts (demo data)
  hooks/               # use-store-data.ts
  lib/                 # i18n.ts, format.ts, api/{store,pricing,index}.ts
  providers/           # app-provider.tsx (language, role, user)
  types/               # index.ts (domain types)
```

---

## Images and network dependencies

- **Photos**: Unsplash, `https://images.unsplash.com/...` (list in `src/data/constants.ts` → `DEMO_IMAGES`). `next.config.ts` allows that host via `images.remotePatterns`, so `next/image` renders them. The photos are fetched from the network at request time; without a connection they fall back to the placeholder icon.
- **Fonts**: `next/font/google` downloads `Plus_Jakarta_Sans` and `Noto_Sans_Bengali` at build time, so the first `npm run build` needs network access.
- **No other network calls.** There is no analytics, no payment provider, no external API.
