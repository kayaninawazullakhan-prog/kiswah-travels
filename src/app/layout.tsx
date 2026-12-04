import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LiaWidget } from "@/components/lia/lia-widget";
import { PrefsProvider } from "@/components/prefs-context";
import { getPrefs } from "@/lib/prefs";
import { getRates } from "@/lib/currency";
import { getUser } from "@/lib/auth";
import { dirOf } from "@/lib/i18n";
import { env } from "@/lib/env";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(env().APP_URL),
  title: { default: "Kiswah Tours & Travels | Flights, Hotels, Trains, Buses, Cars & Holidays", template: "%s | Kiswah Tours & Travels" },
  description: "Discover and book flights, hotels, trains, buses, car rentals, airport transfers, cruises, holidays and experiences worldwide from one trusted travel platform.",
  openGraph: { type: "website", siteName: "Kiswah Tours & Travels", title: "Explore More. Travel Better. Experience Everything." },
};
export const viewport: Viewport = { themeColor: "#0756B8", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, currency }, rates, user] = await Promise.all([getPrefs(), getRates(), getUser()]);
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${inter.variable} ${manrope.variable}`}>
      <body className="min-h-screen font-sans">
        <PrefsProvider locale={locale} currency={currency} rates={rates}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
          <Header user={user ? { name: user.name, role: user.role } : null} />
          <main id="main">{children}</main>
          <Footer />
          <LiaWidget />
        </PrefsProvider>
      </body>
    </html>
  );
}
