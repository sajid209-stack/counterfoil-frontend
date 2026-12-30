import type { Metadata, Viewport } from "next";
import { Inter, DM_Mono, Hind_Siliguri } from "next/font/google";
import { getLocale, getMessages, getTimeZone } from "next-intl/server";
import { ToastProvider } from "@/components/ui";
import { RegionIntlProvider } from "@/components/RegionIntlProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { PREFS_BOOT } from "@/lib/prefsBoot";
import { PwaSetup } from "@/components/PwaSetup";
import { ScrollActivity } from "@/components/ScrollActivity";
import "./globals.css";

// Inter is a variable font — the full weight axis is available without
// enumerating weights. Exposed as a CSS variable for the token layer.
//
// The type spec names Inter for every UI role, so it replaces Manrope as the
// sans face. Its tabular figures are switched on globally in globals.css:
// half this product is money and counts in columns, and Inter's proportional
// figures would let those columns dance as the digits change.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// DM Mono is a static font — weights must be declared. The guidelines use 400
// and 500 for booking refs, status codes, IDs and BT codes.
const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

// Bangla UI face. Latin glyphs stay on Inter via the --font-sans stack;
// Bengali codepoints fall through to Hind Siliguri per-glyph (no lang switch).
const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["latin", "bengali"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  // Fetched when there is Bangla on the page, not on every page.
  preload: false,
});

export const metadata: Metadata = {
  title: "Counterfoil",
  description:
    "Operator-owned platform for venues, tours, and attractions — timed entry, tickets, and bookings.",
  applicationName: "Counterfoil",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Counterfoil" },
};

// F10 app readiness: draw under the notch/home indicator — safe-area insets
// handle the overlap.
//
// The zoom lock that used to sit here has moved to the (go) and (classic)
// layouts. It is a till decision: it stops an accidental pinch mid-sale, and
// it was silently applying to every OS admin screen too, where a low-vision
// operator could not zoom a dense table — a WCAG 2.1 SC 1.4.4 failure.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f2eb" },
    { media: "(prefers-color-scheme: dark)", color: "#141413" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${dmMono.variable} ${hindSiliguri.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_BOOT }} />
      </head>
      <body className="min-h-full antialiased">
        <ThemeProvider>
          <RegionIntlProvider locale={locale} messages={messages} timeZone={await getTimeZone()}>
            <ToastProvider>{children}</ToastProvider>
          </RegionIntlProvider>
        </ThemeProvider>
        <PwaSetup />
        <ScrollActivity />
      </body>
    </html>
  );
}
