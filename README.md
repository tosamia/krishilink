# KrishiLink (কৃষিলিঙ্ক)

**A Bengali-first agricultural marketplace connecting farmers and
buyers.**

```{=html}
<p align="center">
```
`<a href="https://krishilink-rho.vercel.app/">`{=html}`<strong>`{=html}Visit
the live demo:
https://krishilink-rho.vercel.app/`</strong>`{=html}`</a>`{=html}
```{=html}
</p>
```
KrishiLink is a web-based prototype built for the **TechArenaX Vibe
Coding Challenge -- Season 01**, under **Theme 03: Power Everyday
Business** and **Category: Agriculture & Local Supply Chains**.

The project demonstrates how farmers can publish available crops, buyers
can discover products and submit offers, and both sides can follow a
structured demo order workflow.

> **Prototype notice:** The current version uses browser-based demo
> data. Login and registration are demonstration flows, data is stored
> in the user's browser, order progress is simulated, and no real
> payment or courier service is connected. Prices and fees are examples,
> not live market rates.

## Live Demo

**[Open KrishiLink](https://krishilink-rho.vercel.app/)**

The app is designed to be explored in a browser. Use the language
switcher to move between Bengali and English, and the role switcher to
explore the farmer and buyer experiences.

## Main Features

-   **Bengali and English interface:** Bengali-first experience with an
    English language option.
-   **Crop marketplace:** Browse crop listings, view product details,
    and search or filter available products.
-   **Farmer crop management:** Create, edit, and remove crop listings
    with crop details, quantity, price, and location.
-   **Buyer offers:** Buyers can submit offers with quantity, proposed
    price, a message, and delivery details.
-   **Offer management:** Farmers can accept or reject pending offers;
    buyers can withdraw pending offers.
-   **Demo order workflow:** Accepting an offer creates an order that
    can progress through Confirmed, Collected, In Transit, and
    Delivered.
-   **Sample price breakdown:** Shows the crop subtotal, estimated
    delivery cost, demo platform fee, buyer total, and farmer net
    amount.
-   **Voice-assisted crop listing:** Farmers can use the browser's
    speech-recognition feature to speak crop information instead of
    typing it. Recognized text can be reviewed and edited before
    submitting. Availability depends on browser and device support;
    manual entry is also available.
-   **Delivery details:** Buyers can provide recipient and destination
    information as part of an offer.

## How the Demo Works

1.  Open the [KrishiLink live demo](https://krishilink-rho.vercel.app/).
2.  Explore the marketplace and open a crop listing.
3.  Switch to the buyer experience and submit an offer with a quantity,
    proposed price, and delivery details.
4.  Switch to the farmer experience and open the offers section.
5.  Accept the offer to create a demo order.
6.  Open the order and move it through the available demo progress
    stages.

You can also explore the farmer crop-listing page and try the
microphone/voice-assisted input if your browser supports speech
recognition.

**Tip:** Demo information is stored in the browser. Different browsers
or devices do not share the same local demo data.

## Example Price Breakdown

The app uses sample calculations to demonstrate how a transaction amount
can be presented.

For example, for 100 kg of tomatoes at BDT 40 per kg:

  Item                       Example amount
  ------------------------ ----------------
  Crop subtotal                   BDT 4,000
  Estimated delivery                BDT 160
  Demo platform fee (1%)             BDT 40
  **Buyer total**             **BDT 4,200**
  **Farmer net amount**       **BDT 3,960**

These figures are illustrative demo values. They are not live market
prices, confirmed delivery quotations, or actual charges. No payment is
processed.

## Technology Stack

-   **Next.js** --- application framework
-   **React** --- user interface
-   **TypeScript** --- typed application code
-   **Tailwind CSS** --- styling and responsive layouts
-   **Browser localStorage** --- local demo data persistence
-   **Browser Web Speech API** --- voice-assisted crop input, where
    supported

## Run Locally

### Requirements

-   Node.js (LTS recommended)
-   npm

### Installation

``` bash
git clone https://github.com/tosamia/krishilink.git
cd krishilink
npm install
```

### Start the development server

``` bash
npm run dev
```

Open <http://localhost:3000> in your browser.

### Production build

``` bash
npm run build
npm run start
```

### Lint

``` bash
npm run lint
```

## Current Limitations

KrishiLink is currently a frontend prototype intended to demonstrate the
main user journeys.

-   Login and registration are demo experiences, not production
    authentication.
-   Demo listings, offers, users, and orders are stored in browser
    localStorage.
-   Data is not shared between different users or devices through a
    cloud database.
-   Order progress is simulated; there is no live courier integration or
    GPS tracking.
-   No real payment is collected or processed.
-   Prices, delivery costs, and the platform fee are sample values.
-   Voice input depends on browser and device speech-recognition
    support.

## Future Development

Possible next steps include:

-   Secure user authentication and role-based access.
-   A shared cloud database for farmers, buyers, listings, offers, and
    orders.
-   Real payment gateway integration.
-   Delivery and logistics partner integration.
-   Live order tracking and notifications.
-   More accessible voice and language experiences.
-   Reliable market-price information from trusted sources.

## Project Information

-   **Project:** KrishiLink (কৃষিলিঙ্ক)
-   **Theme:** Theme 03 --- Power Everyday Business
-   **Category:** Agriculture & Local Supply Chains
-   **Live Demo:** https://krishilink-rho.vercel.app/
-   **Repository:** https://github.com/tosamia/krishilink

------------------------------------------------------------------------

**KrishiLink --- Connecting Farmers. Empowering Buyers. Simplifying
Agricultural Trade.**
