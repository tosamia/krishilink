# KrishiLink (কৃষিলিঙ্ক)

### Connecting Farmers. Empowering Buyers. Simplifying Agricultural Trade.

**Live Website:** https://krishilink-rho.vercel.app/\
**GitHub Repository:** https://github.com/tosamia/krishilink

KrishiLink is a Bengali-first agricultural marketplace prototype built
to connect farmers with potential buyers. It gives farmers a place to
publish available crops and gives buyers a way to discover products,
submit offers, and follow demo orders through one website.

Developed for the **TechArenaX Vibe Coding Challenge -- Season 01**\
**Theme:** Theme 03 --- Power Everyday Business\
**Category:** Agriculture & Local Supply Chains

------------------------------------------------------------------------

## Table of Contents

-   [The Problem](#the-problem)
-   [Our Solution](#our-solution)
-   [Who Can Use KrishiLink](#who-can-use-krishilink)
-   [Features](#features)
-   [How KrishiLink Works](#how-krishilink-works)
-   [Example Price Breakdown](#example-price-breakdown)
-   [Technology Used](#technology-used)
-   [Try the Live Demo](#try-the-live-demo)
-   [Run the Project Locally](#run-the-project-locally)
-   [Current Project Status and
    Limitations](#current-project-status-and-limitations)
-   [Future Improvements](#future-improvements)
-   [Project Information](#project-information)

------------------------------------------------------------------------

## The Problem

For farmers, harvesting crops is only one part of the work. After
harvesting, they must find buyers, agree on prices, confirm quantities,
and arrange how the products will reach the buyer.

This process can be difficult for several reasons:

1.  **Finding buyers:** Farmers may have limited ways to reach buyers
    outside their usual local markets.
2.  **Price information:** Farmers and buyers may find it difficult to
    compare offers and understand available prices.
3.  **Communication:** Product discovery, price negotiation, and
    delivery arrangements may happen through separate conversations.
4.  **Time pressure:** Fresh vegetables and fruits can lose quality if
    selling and transportation are delayed.
5.  **Buyer challenges:** Retailers and other buyers may need to contact
    several sellers to find the crops and quantities they need.
6.  **Digital accessibility:** Complicated websites and language
    barriers can make online services harder for some farmers to use.

KrishiLink focuses on improving the digital connection between farmers
and buyers. It does not claim to remove every intermediary or solve
every agricultural supply-chain problem.

## Our Solution

KrishiLink brings farmers and buyers together in one online marketplace.

-   Farmers can publish crop listings with pictures, prices, quantities,
    and locations.
-   Buyers can browse available crops, search listings, and view product
    details.
-   Buyers can submit offers with a proposed price, quantity, and
    delivery information.
-   Farmers can review offers and accept or reject them.
-   When an offer is accepted, the prototype creates a demo order.
-   Users can view the order's progress through the demo workflow.
-   Bengali and English language options make the interface more
    accessible.
-   A browser-based voice feature helps supported devices turn spoken
    crop information into text for a listing.

Our aim is to make crop discovery, offers, and order coordination more
organized and easier to understand.

## Who Can Use KrishiLink?

### Farmers

Farmers can:

-   Create crop listings.
-   Add crop names, pictures, prices, quantities, and locations.
-   Edit or remove their listings.
-   View offers submitted by buyers.
-   Accept or reject pending offers.
-   View orders created from accepted offers.
-   Use voice-assisted input when supported by their browser and device.

### Buyers

Buyers can:

-   Browse available crop listings.
-   Search and filter products.
-   View crop pictures and listing details.
-   Submit offers with a proposed price and quantity.
-   Provide recipient and delivery-address information.
-   View their demo orders and order progress.

## Features

### 1. Bengali and English Interface

Users can switch between Bengali and English. The interface is designed
with local agricultural users in mind.

### 2. Crop Marketplace

The marketplace displays available crop listings. Buyers can explore
products, search for crops, use filters, and open product details.

### 3. Crop Listing Management

Farmers can create, edit, and remove crop listings. Listing information
includes crop details, available quantity, price, and location.

### 4. Voice-Assisted Crop Listing

KrishiLink includes a browser-based voice input feature to help farmers
enter crop information by speaking instead of typing.

For example, a farmer may say:

> I have 100 kilograms of tomatoes at 40 taka per kilogram.

Where browser speech recognition is supported, the spoken words can be
converted into text. The farmer can review and edit the recognized
information before submitting the listing. Manual typing is also
available.

**Note:** Voice recognition depends on browser, device, language, and
microphone support. It may not work in every browser or environment.

### 5. Buyer Offers

Buyers can send offers for listed crops. An offer can include the
requested quantity, proposed price, a message, and delivery details.

### 6. Offer Management

Farmers can review pending offers and accept or reject them. Buyers can
withdraw their own pending offers.

### 7. Demo Order Workflow

Accepting an offer creates a demo order. The order can move through
these stages:

1.  Confirmed
2.  Collected
3.  In Transit
4.  Delivered

The order progress is simulated in the current prototype. It is not
connected to a real courier or live tracking service.

### 8. Delivery Information

The offer process can collect recipient details, phone number, and
destination address. This information is displayed in the relevant demo
order.

### 9. Sample Price Breakdown

The prototype displays an example breakdown to help users understand the
crop subtotal, estimated delivery amount, demo platform fee, buyer
total, and farmer net amount.

These are demonstration calculations, not actual payment processing or
confirmed delivery quotations.

------------------------------------------------------------------------

## How KrishiLink Works

The main user journey is:

1.  A farmer creates a crop listing.
2.  The listing appears in the marketplace.
3.  A buyer finds the crop and opens its details.
4.  The buyer submits an offer with quantity, proposed price, and
    delivery information.
5.  The farmer reviews the offer.
6.  The farmer accepts or rejects the offer.
7.  If accepted, the system creates a demo order and marks the listing
    as sold.
8.  The order can progress through Confirmed, Collected, In Transit, and
    Delivered.

This workflow demonstrates how crop discovery, negotiation, and order
coordination can be brought together in one application.

## Example Price Breakdown

Consider an example listing of **100 kg of tomatoes at BDT 40 per kg**.

  Item                                        Example amount
  ----------------------------------------- ----------------
  Crop subtotal (100 × BDT 40)                     BDT 4,000
  Estimated delivery charge                          BDT 160
  Demo platform fee (1% of crop subtotal)             BDT 40
  **Buyer total**                              **BDT 4,200**
  **Farmer net amount**                        **BDT 3,960**

**Important:** This is an illustrative example of the prototype's
pricing breakdown. The delivery amount and platform fee are demo values.
They are not live market prices, actual service charges, or real
payments.

------------------------------------------------------------------------

## Technology Used

  Technology               Purpose
  ------------------------ -------------------------------------------
  Next.js                  Main web application framework
  React                    Building the user interface
  TypeScript               Typed application code
  Tailwind CSS             Styling and responsive layouts
  Browser localStorage     Saving demo data in the browser
  Browser Web Speech API   Voice-assisted crop input where supported
  Lucide React             Interface icons

## Try the Live Demo

**Open the website:** https://krishilink-rho.vercel.app/

You can explore the marketplace, switch between Bengali and English, and
try the farmer and buyer demo experiences.

Suggested exploration:

1.  Open the live website.
2.  Explore the marketplace and open a crop listing.
3.  Explore the buyer experience and submit an offer.
4.  Switch to the farmer experience and review the offer.
5.  Accept the offer to create a demo order.
6.  Open the order and explore its progress stages.
7.  Visit the farmer crop-listing page and try the microphone feature if
    your browser supports speech recognition.

**Demo data note:** The current application stores demo information in
browser localStorage. Data is local to that browser and is not
automatically shared between different browsers, devices, or users.

## Run the Project Locally

### Requirements

-   Node.js (LTS version recommended)
-   npm
-   Git

### 1. Clone the repository

``` bash
git clone https://github.com/tosamia/krishilink.git
```

### 2. Open the project folder

``` bash
cd krishilink
```

### 3. Install dependencies

``` bash
npm install
```

### 4. Start the development server

``` bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Create a production build

``` bash
npm run build
```

### 6. Run the production server

``` bash
npm run start
```

### 7. Run lint checks

``` bash
npm run lint
```

------------------------------------------------------------------------

## Current Project Status and Limitations

KrishiLink is a working frontend prototype that demonstrates the main
farmer and buyer journeys. It is not yet a complete production
marketplace.

Current limitations:

-   Login and registration are demo experiences, not secure production
    authentication.
-   Demo users, listings, offers, and orders are stored in browser
    localStorage.
-   Data is not shared between users or devices through a connected
    cloud database.
-   Order progress is simulated.
-   There is no live courier integration or GPS tracking.
-   No real payment is collected or processed.
-   Prices, delivery costs, and platform fees are sample values.
-   Voice input depends on browser and device speech-recognition
    support.

These limitations are stated clearly so users and reviewers can
distinguish implemented prototype features from future integrations.

## Future Improvements

Planned areas for future development include:

-   Secure authentication and role-based access.
-   A shared cloud database for users, listings, offers, and orders.
-   Real payment gateway integration.
-   Partnerships with delivery and logistics services.
-   Live order tracking and notifications.
-   Improved voice input and accessibility.
-   Reliable agricultural market-price information from trusted sources.
-   Further usability testing with farmers and buyers.

## Project Information

  Detail              Information
  ------------------- -----------------------------------------------
  Project name        KrishiLink (কৃষিলিঙ্ক)
  Challenge           TechArenaX Vibe Coding Challenge -- Season 01
  Theme               Theme 03 --- Power Everyday Business
  Category            Agriculture & Local Supply Chains
  Live website        https://krishilink-rho.vercel.app/
  GitHub repository   https://github.com/tosamia/krishilink

------------------------------------------------------------------------

## Our Vision

We believe farmers should have more opportunities to reach buyers, and
buyers should have easier ways to discover available agricultural
products.

KrishiLink is our step towards a more accessible and organized digital
agricultural marketplace.

**KrishiLink --- Connecting Farmers. Empowering Buyers. Simplifying
Agricultural Trade.**
