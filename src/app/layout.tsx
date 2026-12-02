import type { Metadata, Viewport } from "next";
import { CartDrawer } from "@/components/cart-drawer";
import { ShoppingAssistant } from "@/components/chat";
import { Header } from "@/components/header";
import { LocationPicker } from "@/components/location-picker";
import { Providers } from "@/components/providers";
import { getCategories, getLocation } from "@/lib/catalog";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import { categoryHref } from "@/lib/layouts";
import { currentUser } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: "Meesho-style value & social shopping marketplace with Free Delivery, Cash on Delivery, and AI Stylist.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#9f2089" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [location, user, cats] = await Promise.all([
    getLocation(),
    currentUser().catch(() => null),
    getCategories().catch(() => ({ top: [], children: new Map() })),
  ]);

  const navCategories = cats.top.map((c) => ({
    id: c.id,
    name: c.name,
    emoji: c.emoji,
    href: categoryHref(c.slug, cats.children.get(c.id)?.[0]?.id ?? 0),
  }));

  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Providers initialLocation={location} aiEnabled={true} userEmail={user?.email ?? null}>
          <Header navCategories={navCategories} />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
          <footer className="mx-auto max-w-7xl border-t border-zinc-200 px-4 pb-24 pt-8 text-xs text-zinc-500">
            <p className="font-semibold text-zinc-700">{APP_NAME} — {APP_TAGLINE}</p>
            <p className="mt-1">Free Delivery (No Minimum Order) · Cash on Delivery · 7-Day Easy Returns · Simulated marketplace demo built with Next.js &amp; REA.</p>
          </footer>
          <CartDrawer />
          <LocationPicker />
          <ShoppingAssistant />
        </Providers>
      </body>
    </html>
  );
}
