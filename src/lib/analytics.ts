export const GTM_CONTAINER_ID = (
  process.env.NEXT_PUBLIC_GTM_ID || 'GTM-5W3ZVZKM'
).trim();

export const GA_MEASUREMENT_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();

export const GOOGLE_SITE_VERIFICATION = (
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
  'Yf3dKrXllPL5Q6FOqASeZF8fbW3wSlIhS_cDX6h1RhA'
)
  .trim()
  .replace(/^google-site-verification=/i, '');

const SAFE_GA_ID = /^[A-Za-z0-9-]+$/.test(GA_MEASUREMENT_ID) ? GA_MEASUREMENT_ID : '';
const SAFE_GTM_ID = /^[A-Za-z0-9-]+$/.test(GTM_CONTAINER_ID) ? GTM_CONTAINER_ID : '';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function sendAnalyticsEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === 'undefined' || (!SAFE_GA_ID && !SAFE_GTM_ID)) {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
  if (SAFE_GTM_ID) {
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }
}

export function trackPageView(url: string) {
  if (typeof window === 'undefined' || (!SAFE_GA_ID && !SAFE_GTM_ID)) {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  if (SAFE_GA_ID && typeof window.gtag === 'function') {
    window.gtag('config', SAFE_GA_ID, {
      page_path: url,
    });
  }
  if (SAFE_GTM_ID) {
    window.dataLayer.push({
      event: 'page_view',
      page_path: url,
    });
  }
}

export interface GaItemInput {
  id: string;
  title: string;
  pricePaise: number;
  quantity?: number;
  category?: string;
  variant?: string;
}

function toGaItem(item: GaItemInput, index?: number) {
  return {
    item_id: item.id,
    item_name: item.title,
    price: Number(((item.pricePaise || 0) / 100).toFixed(2)),
    quantity: item.quantity || 1,
    ...(item.category ? { item_category: item.category } : {}),
    ...(item.variant ? { item_variant: item.variant } : {}),
    ...(index !== undefined ? { index } : {}),
  };
}

export function trackViewItem(item: GaItemInput) {
  sendAnalyticsEvent('view_item', {
    currency: 'INR',
    value: Number(((item.pricePaise || 0) / 100).toFixed(2)),
    items: [toGaItem(item, 0)],
  });
}

export function trackAddToCart(item: GaItemInput) {
  const qty = item.quantity || 1;
  sendAnalyticsEvent('add_to_cart', {
    currency: 'INR',
    value: Number((((item.pricePaise || 0) * qty) / 100).toFixed(2)),
    items: [toGaItem(item, 0)],
  });
}

export function trackBeginCheckout(params: {
  valuePaise: number;
  coupon?: string | null;
  items: GaItemInput[];
}) {
  sendAnalyticsEvent('begin_checkout', {
    currency: 'INR',
    value: Number(((params.valuePaise || 0) / 100).toFixed(2)),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items.map((item, idx) => toGaItem(item, idx)),
  });
}

export function trackPurchase(params: {
  orderId: string;
  totalPaise: number;
  shippingPaise?: number;
  coupon?: string | null;
  items: GaItemInput[];
}) {
  if (typeof window === 'undefined' || (!SAFE_GA_ID && !SAFE_GTM_ID)) return;

  const storageKey = `ks:ga:purchase:${params.orderId}`;
  try {
    if (window.sessionStorage.getItem(storageKey)) return;
    window.sessionStorage.setItem(storageKey, '1');
  } catch {
    // Proceed even if sessionStorage unavailable
  }

  sendAnalyticsEvent('purchase', {
    transaction_id: params.orderId,
    currency: 'INR',
    value: Number(((params.totalPaise || 0) / 100).toFixed(2)),
    shipping: Number(((params.shippingPaise || 0) / 100).toFixed(2)),
    ...(params.coupon ? { coupon: params.coupon } : {}),
    items: params.items.map((item, idx) => toGaItem(item, idx)),
  });
}
