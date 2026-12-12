import { Suspense } from "react";
import type { Metadata } from "next";
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { AppProvider } from "@/providers/app-provider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-app-sans",
  subsets: ["latin"],
  display: "swap",
});

const bengali = Noto_Sans_Bengali({
  variable: "--font-app-bengali",
  subsets: ["bengali"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "KrishiLink | কৃষিলিঙ্ক — Farm to market marketplace",
  description:
    "KrishiLink connects farmers and buyers with transparent sample pricing, offers and order tracking. Demo project with simulated data only.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="bn"
      className={`${jakarta.variable} ${bengali.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream text-forest-950">
        <AppProvider>
          {/* Header reads the current URL for active-link highlighting, so it
              needs a Suspense boundary to stay statically prerenderable. */}
          <Suspense fallback={<div className="h-16 border-b border-forest-900/10 bg-cream" />}>
            <Header />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
