import type { Metadata, Viewport } from "next";
import { Kumbh_Sans, Pinyon_Script, Young_Serif } from "next/font/google";
import { isIndexable, siteUrl } from "@/lib/site";
import "./globals.css";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-young-serif",
});

const kumbhSans = Kumbh_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-kumbh-sans",
});

// Small accents only (eyebrows, flourishes), so it is not preloaded.
const pinyonScript = Pinyon_Script({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-pinyon-script",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Custom Furniture in Chennai, Made to Order | Zenwoods",
    template: "%s | Zenwoods",
  },
  description:
    "Customisable wooden furniture made to order for homes in Chennai. Choose the size, fabric and finish, then enquire on WhatsApp.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  // Preview deployments and local runs stay out of search results.
  robots: isIndexable ? undefined : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Zenwoods",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f8f2e8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${youngSerif.variable} ${kumbhSans.variable} ${pinyonScript.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
