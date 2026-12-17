'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GA_MEASUREMENT_ID, GTM_CONTAINER_ID, trackPageView } from '@/lib/analytics';

const SAFE_GA_ID = /^[A-Za-z0-9-]+$/.test(GA_MEASUREMENT_ID) ? GA_MEASUREMENT_ID : '';
const SAFE_GTM_ID = /^[A-Za-z0-9-]+$/.test(GTM_CONTAINER_ID) ? GTM_CONTAINER_ID : '';

export function GoogleAnalytics() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const lastTrackedUrlRef = useRef('');

  useEffect(() => {
    if (!SAFE_GA_ID && !SAFE_GTM_ID) return;

    const getCurrentUrl = () => {
      const qs = typeof window !== 'undefined' ? window.location.search : '';
      return `${pathname}${qs}`;
    };

    if (isFirstRender.current) {
      isFirstRender.current = false;
      lastTrackedUrlRef.current = getCurrentUrl();
      return;
    }

    const nextUrl = getCurrentUrl();
    if (nextUrl !== lastTrackedUrlRef.current) {
      lastTrackedUrlRef.current = nextUrl;
      trackPageView(nextUrl);
    }
  }, [pathname]);

  if (!SAFE_GA_ID && !SAFE_GTM_ID) return null;

  return (
    <>
      {SAFE_GTM_ID && (
        <>
          <Script id="google-tag-manager-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              window.gtag = gtag;
              window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
              gtag('js', new Date());
            `}
          </Script>
          <Script
            id="google-tag-manager-src"
            src={`https://www.googletagmanager.com/gtm.js?id=${SAFE_GTM_ID}`}
            strategy="afterInteractive"
          />
        </>
      )}

      {SAFE_GA_ID && (
        <>
          <Script
            id="google-analytics-src"
            src={`https://www.googletagmanager.com/gtag/js?id=${SAFE_GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${SAFE_GA_ID}', {
                page_path: window.location.pathname + window.location.search,
              });
            `}
          </Script>
        </>
      )}
    </>
  );
}
