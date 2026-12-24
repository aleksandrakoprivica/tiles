import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Mono, Inter, Inter_Tight } from "next/font/google";
import Script from "next/script";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "./components/json-ld";
import { furnitureStoreJsonLd } from "./lib/structured-data";
import { SITE_DEFAULT_IMAGE, SITE_NAME, SITE_URL, htmlLang } from "./lib/site";

export const dynamic = "force-dynamic";

const GOOGLE_ADS_ID = "AW-18407800167";
const META_PIXEL_ID = "1066903319158002";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Tile it your way`,
    template: `%s`,
  },
  description:
    "Handmade ceramic tile tables made to measure in Novi Sad. Delivery across Serbia.",
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  themeColor: "#FFFFFF",
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: "website",
    title: `${SITE_NAME} | Tile it your way`,
    description:
      "Handmade ceramic tile tables made to measure in Novi Sad. Delivery across Serbia.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: SITE_DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: "Tiles ceramic coffee table",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Tile it your way`,
    description:
      "Handmade ceramic tile tables made to measure in Novi Sad. Delivery across Serbia.",
    images: [SITE_DEFAULT_IMAGE],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerStore = await headers();
  const headerLocale = headerStore.get("x-tiles-locale");
  let locale =
    headerLocale === "en" || headerLocale === "sr" ? headerLocale : "sr";
  if (!headerLocale) {
    try {
      locale = await getLocale();
    } catch {
      locale = "sr";
    }
  }

  return (
    <html
      lang={htmlLang(locale)}
      suppressHydrationWarning
      className="overflow-x-hidden"
    >
      <body
        className={`${inter.variable} ${interTight.variable} ${bebasNeue.variable} ${ibmPlexMono.variable} antialiased overflow-x-clip`}
      >
        <JsonLd data={furnitureStoreJsonLd()} />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="lazyOnload"
        />
        <Script id="google-ads" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GOOGLE_ADS_ID}');
          `}
        </Script>
        <Script id="meta-pixel" strategy="lazyOnload">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
