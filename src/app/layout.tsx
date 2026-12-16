import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/providers/auth-provider';
import { CartProvider } from '@/providers/cart-provider';
import { ToastProvider } from '@/providers/toast-provider';
import { NavigationProgress } from '@/components/layout/navigation-progress';
import { ScrollRestorer } from '@/components/layout/scroll-restorer';
import { GoogleAnalytics } from '@/components/analytics/google-analytics';
import { GOOGLE_SITE_VERIFICATION, GTM_CONTAINER_ID } from '@/lib/analytics';
import { APP_NAME, APP_DESCRIPTION, APP_URL, BUSINESS_LEGAL_INFO } from '@/config/constants';
import { CORE_SEO_KEYWORDS } from '@/config/seo';
import { developerConfig } from '@/config/navigation';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const viewport: Viewport = {
  themeColor: '#0F3D2E',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Authentic Kashmiri Craftsmanship & Heritage Apparel`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: CORE_SEO_KEYWORDS,
  authors: [{ name: developerConfig.name, url: 'https://salikpirzada.dev' }],
  creator: `${developerConfig.name} (${developerConfig.brand})`,
  publisher: APP_NAME,
  category: 'Apparel & Fashion',
  metadataBase: new URL(APP_URL),
  alternates: {
    canonical: APP_URL,
  },
  manifest: '/site.webmanifest',
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: APP_NAME,
    url: APP_URL,
    title: `${APP_NAME} — Authentic Kashmiri Craftsmanship & Quiet Luxury`,
    description: APP_DESCRIPTION,
    images: [
      {
        url: '/home.png',
        width: 1200,
        height: 630,
        alt: `${APP_NAME} — Heritage Craftsmanship from Kashmir`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} — Authentic Kashmiri Craftsmanship`,
    description: APP_DESCRIPTION,
    images: ['/home.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.svg',
  },
  other: {
    'google-adsense-account': 'ca-pub-3631011011308556',
  },
};

const organizationAndWebsiteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${APP_URL}/#organization`,
      name: APP_NAME,
      alternateName: 'KashmirStag',
      url: APP_URL,
      logo: `${APP_URL}/logo.png`,
      image: `${APP_URL}/home.png`,
      description: APP_DESCRIPTION,
      taxID: BUSINESS_LEGAL_INFO.gstin,
      founder: {
        '@type': 'Person',
        name: BUSINESS_LEGAL_INFO.legalName,
        url: 'https://salikpirzada.dev',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: BUSINESS_LEGAL_INFO.addressLine1,
        addressLocality: 'Kupwara',
        addressRegion: BUSINESS_LEGAL_INFO.stateName,
        postalCode: '193224',
        addressCountry: 'IN',
      },
      sameAs: [developerConfig.github, developerConfig.instagram, 'https://salikpirzada.dev'],
      contactPoint: {
        '@type': 'ContactPoint',
        email: BUSINESS_LEGAL_INFO.email,
        telephone: BUSINESS_LEGAL_INFO.phone,
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['en', 'hi'],
      },
    },
    {
      '@type': 'OnlineStore',
      '@id': `${APP_URL}/#store`,
      name: APP_NAME,
      url: APP_URL,
      image: `${APP_URL}/home.png`,
      priceRange: '₹₹',
      currenciesAccepted: 'INR',
      paymentAccepted: 'Razorpay, UPI, Credit Card, Debit Card, Net Banking, Cash on Delivery',
      parentOrganization: { '@id': `${APP_URL}/#organization` },
    },
    {
      '@type': 'WebSite',
      '@id': `${APP_URL}/#website`,
      url: APP_URL,
      name: APP_NAME,
      alternateName: 'KashmirStag',
      publisher: {
        '@id': `${APP_URL}/#organization`,
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${APP_URL}/search?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body
        className={`${plusJakarta.className} min-h-[100svh] flex flex-col bg-surface text-text font-sans overflow-x-hidden`}
        suppressHydrationWarning
      >
        {/^[A-Za-z0-9-]+$/.test(GTM_CONTAINER_ID) && (
          <noscript>
            <iframe
              title="Google Tag Manager"
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationAndWebsiteJsonLd) }}
        />
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <Suspense fallback={null}>
                <GoogleAnalytics />
                <NavigationProgress />
                <ScrollRestorer />
              </Suspense>
              {children}
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
        <Script
          id="google-adsense"
          async
          strategy="lazyOnload"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3631011011308556"
          crossOrigin="anonymous"
        />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
