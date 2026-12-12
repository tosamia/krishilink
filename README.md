# KrishiLink (কৃষিলিঙ্ক)

### Connecting Farmers. Empowering Buyers. Simplifying Agricultural Trade.

**Live Website:** https://krishilink-rho.vercel.app/  
**GitHub Repository:** https://github.com/tosamia/krishilink
## Project Screenshots
## Project Screenshots

### 1. Homepage
![KrishiLink Homepage](docs/screenshots/homepage.png.jpg)

### 2. Crop Marketplace
![KrishiLink Marketplace](docs/screenshots/marketplace.png.jpg)

### 3. Crop Listing
![Crop Listing](docs/screenshots/crop-listing.png.jpg)

### 4. Buyer Offers
![Buyer Offers](docs/screenshots/buyer-offer.png.jpg)



KrishiLink is a Bengali-first agricultural marketplace designed to connect farmers directly with potential buyers. It provides farmers with a digital platform to publish available crops and allows buyers to discover products, submit offers, and manage orders through one website.

The application features a working frontend with farmer and buyer experiences, crop listing management, marketplace browsing, voice-assisted crop input, offer management, price breakdowns, and order progress workflows.

**Developed for:** TechArenaX Vibe Coding Challenge – Season 01  
**Theme:** Theme 03 – Power Everyday Business  
**Category:** Agriculture & Local Supply Chains

---

## Table of Contents

- [The Problem](#the-problem)
- [Our Solution](#our-solution)
- [Project Screenshots](#project-screenshots)
- [Who Can Use KrishiLink](#who-can-use-krishilink)
- [Features](#features)
- [How KrishiLink Works](#how-krishilink-works)
- [Example Price Breakdown](#example-price-breakdown)
- [Technology Used](#technology-used)
- [AI-Assisted Development Tools](#ai-assisted-development-tools)
- [Try the Live Website](#try-the-live-website)
- [Run the Project Locally](#run-the-project-locally)
- [Current Development Status](#current-development-status)
- [Future Development Roadmap](#future-development-roadmap)
- [Project Information](#project-information)
- [Our Vision](#our-vision)

---

## The Problem

For farmers, harvesting crops is only one part of agricultural business. After harvesting, they must find buyers, negotiate prices, confirm quantities, and arrange product delivery.

This process can be difficult for several reasons:

1. **Difficulty finding buyers:** Farmers may have limited opportunities to reach buyers outside their usual local markets.
2. **Price transparency:** Farmers and buyers may struggle to compare offers and understand available prices.
3. **Communication barriers:** Product discovery, price negotiation, and delivery arrangements often happen through separate conversations.
4. **Time pressure:** Fresh vegetables and fruits can lose quality if selling and transportation are delayed.
5. **Buyer challenges:** Retailers and other buyers may need to contact multiple sellers to find the crops and quantities they require.
6. **Digital accessibility:** Complicated websites and language barriers can make digital services difficult for some farmers to use.

KrishiLink addresses these challenges by creating a more organized digital connection between farmers and buyers.

## Our Solution

KrishiLink brings farmers and buyers together through one agricultural marketplace.

Our platform allows:

- Farmers to publish crop listings with pictures, prices, quantities, and locations.
- Buyers to browse available crops, search listings, and view product details.
- Buyers to submit offers with proposed prices, quantities, and delivery information.
- Farmers to review, accept, or reject buyer offers.
- Accepted offers to generate orders through the implemented frontend workflow.
- Users to follow order progress through different stages.
- Users to switch between Bengali and English.
- Farmers to enter crop information using browser-supported voice input.

Our goal is to make agricultural product discovery, price negotiation, and order coordination easier and more transparent.

---

## Project Screenshots

The following screenshots showcase the actual KrishiLink application interface.

### 1. Homepage

![KrishiLink Homepage](docs/screenshots/homepage.png)

### 2. Crop Marketplace

![KrishiLink Marketplace](docs/screenshots/marketplace.png)

### 3. Farmer Dashboard

![KrishiLink Farmer Dashboard](docs/screenshots/farmer-dashboard.png)

### 4. Crop Listing Management

![KrishiLink Crop Listing](docs/screenshots/crop-listing.png)

### 5. Buyer Offers

![KrishiLink Buyer Offers](docs/screenshots/buyer-offer.png)

### 6. Order Management

![KrishiLink Order Management](docs/screenshots/order-tracking.png)

> **Note:** Add your actual screenshots to the `docs/screenshots/` directory using the filenames shown above. The images will appear on GitHub after you push them to the repository.

---

## Who Can Use KrishiLink?

### Farmers

Farmers can:

- Create crop listings.
- Add crop names, pictures, prices, quantities, and locations.
- Edit or remove their crop listings.
- View offers submitted by buyers.
- Accept or reject pending offers.
- View orders created from accepted offers.
- Use voice-assisted input when supported by their browser and device.

### Buyers

Buyers can:

- Browse available agricultural products.
- Search and filter crop listings.
- View crop pictures and product details.
- Submit offers with proposed prices and quantities.
- Provide recipient and delivery-address information.
- View their orders and follow order progress.

---

## Features

### 1. Bengali and English Interface

Users can switch between Bengali and English. The interface is designed with local agricultural users in mind.

### 2. Agricultural Marketplace

The marketplace displays available crop listings. Buyers can explore products, search for crops, use filters, and open individual product details.

### 3. Crop Listing Management

Farmers can create, edit, and remove crop listings. Each listing includes relevant information such as:

- Crop name
- Product image
- Available quantity
- Price per kilogram
- Location
- Product description

### 4. Voice-Assisted Crop Listing

KrishiLink includes a browser-based voice input feature that helps farmers enter crop information by speaking instead of typing.

For example, a farmer can say:

> I have 100 kilograms of tomatoes at 40 taka per kilogram.

Where browser speech recognition is supported, spoken words can be converted into text. Farmers can review and edit the recognized information before submitting their listings.

Manual typing is also available.

**Note:** Voice recognition depends on browser, device, language, and microphone support. It may not work in every browser or environment.

### 5. Buyer Offers

Buyers can submit offers for listed crops. Offers can include:

- Requested quantity
- Proposed price
- Additional message
- Recipient information
- Delivery address

### 6. Offer Management

Farmers can review pending offers and accept or reject them. Buyers can withdraw their own pending offers.

### 7. Order Management

When a farmer accepts an offer, the application creates an order through its frontend workflow.

The order can move through four stages:

1. Confirmed
2. Collected
3. In Transit
4. Delivered

Users can explore the order progress interface and understand how the buying and selling process works.

### 8. Delivery Information

The offer process can collect recipient details, phone number, and destination address. This information is displayed in the relevant order.

### 9. Transparent Price Breakdown

KrishiLink displays an example price breakdown to help buyers and farmers understand:

- Crop subtotal
- Estimated delivery charge
- Demo platform fee
- Total amount for the buyer
- Net amount for the farmer

These calculations are demonstration values and do not represent actual payment processing or confirmed delivery quotations.

---

## How KrishiLink Works

The main user journey follows these steps:

1. A farmer creates a crop listing.
2. The listing appears in the marketplace.
3. A buyer discovers the crop and opens its details.
4. The buyer submits an offer with quantity, proposed price, and delivery information.
5. The farmer reviews the offer.
6. The farmer accepts or rejects the offer.
7. If accepted, the application creates an order and marks the listing as sold.
8. The order progresses through Confirmed, Collected, In Transit, and Delivered.

This workflow brings crop discovery, negotiation, and order coordination together in one application.

---

## Example Price Breakdown

Consider an example crop listing:

**100 kg of tomatoes at BDT 40 per kg.**

| Item | Example Amount |
|---|---:|
| Crop subtotal (100 × BDT 40) | BDT 4,000 |
| Estimated delivery charge | BDT 160 |
| Demo platform fee (1% of crop subtotal) | BDT 40 |
| **Buyer total** | **BDT 4,200** |
| **Farmer net amount** | **BDT 3,960** |

**Important:** This is an illustrative calculation based on the application's demonstration pricing logic. Delivery charges and platform fees are not real service quotations or actual payments.

---

## Technology Used

| Technology | Purpose |
|---|---|
| Next.js 16 | Main web application framework |
| React 19 | Building interactive user interfaces |
| TypeScript | Type-safe application development |
| Tailwind CSS 4 | Styling and responsive layouts |
| Browser localStorage | Storing demonstration data locally |
| Browser Web Speech API | Voice-assisted crop input where supported |
| Lucide React | Interface icons |
| Vercel | Website deployment and hosting |
| Git & GitHub | Version control and source code management |

---

## AI-Assisted Development Tools

The following tools supported the development process:

| Tool | Purpose |
|---|---|
| OpenCode | AI-assisted coding, debugging, and code improvements |
| ChatGPT | Project planning, problem analysis, debugging guidance, documentation, and presentation preparation |
| Canva | Presentation slides and visual materials |

**AI integration note:** KrishiLink does not currently use an external AI/ML model or paid AI API. Its voice-assisted listing feature uses browser-based speech recognition rather than an integrated AI model.

---

## Try the Live Website

**Live Website:** https://krishilink-rho.vercel.app/

You can explore the farmer and buyer experiences through the deployed application.

### Suggested Demo Exploration

1. Open the live website.
2. Explore the homepage and marketplace.
3. Switch between Bengali and English.
4. Open a crop listing and view its details.
5. Explore the buyer experience and submit an offer.
6. Switch to the farmer experience and review the offer.
7. Accept the offer to create a demo order.
8. Open the order and explore its progress stages.
9. Visit the farmer crop-listing page and try the microphone feature if your browser supports speech recognition.

**Demo data note:** The current application stores demonstration information in browser localStorage. Data is local to that browser and is not automatically shared between different browsers, devices, or users.

---

## Run the Project Locally

### Requirements

- Node.js (LTS version recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/tosamia/krishilink.git
```

### 2. Open the project folder

```bash
cd krishilink
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

### 5. Create a production build

```bash
npm run build
```

### 6. Run the production server

```bash
npm run start
```

### 7. Run lint checks

```bash
npm run lint
```

---

## Current Development Status

KrishiLink is a working frontend application with implemented farmer and buyer interfaces and functional demonstration workflows.

The frontend includes:

- Crop listing creation, editing, and removal.
- Marketplace browsing and product details.
- Buyer offer submission.
- Farmer offer management.
- Order creation through accepted offers.
- Order progress management.
- Price breakdown calculations.
- Bengali and English language support.
- Browser-based voice-assisted crop input.

### Backend Development Status

**Backend development and integration are still in progress.**

The current application uses browser localStorage to manage and store demonstration data. The frontend features and workflows can be explored and tested, but the application does not yet have a fully integrated cloud backend.

### Current Backend Limitations

- Secure production authentication is not yet implemented.
- A shared cloud database is not yet integrated with the application.
- User, listing, offer, and order data are stored locally in the browser.
- Data is not synchronized across different users or devices.
- Order progress is demonstrated through frontend workflows and is not connected to a real courier service.
- Real payment gateway integration is not yet available.
- Market prices and delivery charges are demonstration values.
- Voice input depends on browser and device speech-recognition support.

Our current focus is to develop and integrate the backend with the existing frontend to create a complete agricultural marketplace.

---

## Future Development Roadmap

Our next goal is to transform KrishiLink into a complete, secure, and production-ready agricultural marketplace.

### 1. Backend and Database Development

- Develop and integrate backend APIs.
- Connect Supabase or another suitable cloud database.
- Implement secure user authentication.
- Introduce role-based access for farmers and buyers.
- Enable centralized storage and synchronization of users, listings, offers, and orders.
- Implement proper data validation and access control.

### 2. Marketplace Improvements

- Enable real-time crop listing and offer updates.
- Improve product discovery, search, and filtering.
- Integrate reliable agricultural market-price information.
- Improve communication between farmers and buyers.
- Introduce more advanced marketplace features.

### 3. Payment and Logistics Integration

- Integrate secure online