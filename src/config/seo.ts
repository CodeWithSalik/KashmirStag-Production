import type { Metadata } from 'next';
import { APP_NAME, APP_DESCRIPTION, APP_URL } from './constants';

export const CORE_SEO_KEYWORDS = [
  'Kashmir Stag',
  'KashmirStag',
  'Kashmiri embroidered suits',
  'Kashmiri velvet co-ord sets',
  'Kani shawl online',
  'Sozni embroidery shawl',
  'authentic Kashmiri clothing',
  'Kashmiri pheran online',
  'Kashmiri pashmina stole',
  'Srinagar winter wear',
  'winter knitwear cardigans India',
  'Tilla Aari embroidered suits',
];

export function resolveAbsoluteUrl(url?: string | null): string {
  if (!url) return `${APP_URL}/home.png`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${APP_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function cleanMetaDescription(raw?: string | null, fallback = APP_DESCRIPTION): string {
  const source = (raw || fallback).replace(/\s+/g, ' ').trim();
  if (source.length <= 160) return source;
  return `${source.slice(0, 157).trimEnd()}...`;
}

export const defaultSeo: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${APP_NAME} — Rare as the Stag. Crafted to Stay.`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  keywords: CORE_SEO_KEYWORDS,
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: APP_NAME,
    title: `${APP_NAME} — Authentic Kashmiri Craftsmanship & Quiet Luxury`,
    description: APP_DESCRIPTION,
    url: APP_URL,
    images: [{ url: `${APP_URL}/home.png`, width: 1200, height: 630, alt: APP_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${APP_NAME} — Authentic Kashmiri Craftsmanship`,
    description: APP_DESCRIPTION,
    images: [`${APP_URL}/home.png`],
  },
};

export function generateProductSeo(product: {
  name: string;
  description: string;
  images?: string[];
  slug?: string;
  categoryName?: string;
  tags?: string[];
  seo?: { title?: string; description?: string; keywords?: string[] };
}): Metadata {
  const productUrl = product.slug ? `${APP_URL}/product/${product.slug}` : APP_URL;
  const pageTitle = product.seo?.title?.trim() || product.name;
  const desc = cleanMetaDescription(
    product.seo?.description || product.description,
    `Buy authentic ${product.name} online at ${APP_NAME}. Delivered Pan-India with GST invoice.`
  );
  const resolvedImages = (product.images && product.images.length > 0 ? product.images : ['/home.png']).map((img) =>
    resolveAbsoluteUrl(img)
  );
  const keywords = Array.from(
    new Set([
      ...(product.seo?.keywords || []),
      ...(product.tags || []),
      ...(product.categoryName ? [product.categoryName] : []),
      product.name,
      APP_NAME,
      'Kashmiri Craftsmanship',
    ])
  );

  return {
    title: pageTitle,
    description: desc,
    keywords,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: APP_NAME,
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      url: productUrl,
      images: resolvedImages.map((url) => ({ url, alt: product.name })),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      images: [resolvedImages[0]],
    },
  };
}

export function generateCategorySeo(category: {
  name: string;
  description?: string;
  slug?: string;
  image?: string;
  productCount?: number;
  seo?: { title?: string; description?: string };
}): Metadata {
  const categoryUrl = category.slug ? `${APP_URL}/category/${category.slug}` : `${APP_URL}/categories`;
  const pageTitle = category.seo?.title?.trim() || category.name;
  const fallbackDesc = `Shop authentic ${category.name} handcrafted for Kashmiri elegance${
    category.productCount ? ` (${category.productCount} styles live)` : ''
  }. Use KASHMIR30 for 30% OFF with Pan-India shipping.`;
  const desc = cleanMetaDescription(category.seo?.description || category.description, fallbackDesc);
  const imageUrl = resolveAbsoluteUrl(category.image);

  return {
    title: pageTitle,
    description: desc,
    keywords: [category.name, `${category.name} online India`, APP_NAME, ...CORE_SEO_KEYWORDS.slice(0, 5)],
    alternates: {
      canonical: categoryUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: APP_NAME,
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      url: categoryUrl,
      images: [{ url: imageUrl, alt: category.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      images: [imageUrl],
    },
  };
}

export function generateCollectionSeo(collection: {
  name: string;
  description?: string;
  slug: string;
  image?: string;
  seo?: { title?: string; description?: string };
}): Metadata {
  const collectionUrl = `${APP_URL}/collection/${collection.slug}`;
  const pageTitle = collection.seo?.title?.trim() || collection.name;
  const desc = cleanMetaDescription(
    collection.seo?.description || collection.description,
    `Explore ${collection.name} at ${APP_NAME} — curated small-batch Kashmiri winter apparel and heritage textiles.`
  );
  const imageUrl = resolveAbsoluteUrl(collection.image);

  return {
    title: pageTitle,
    description: desc,
    keywords: [collection.name, APP_NAME, ...CORE_SEO_KEYWORDS.slice(0, 6)],
    alternates: {
      canonical: collectionUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: APP_NAME,
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      url: collectionUrl,
      images: [{ url: imageUrl, alt: collection.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | ${APP_NAME}`,
      description: desc,
      images: [imageUrl],
    },
  };
}

export function generateStaticPageSeo(opts: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const url = `${APP_URL}${opts.path.startsWith('/') ? opts.path : `/${opts.path}`}`;
  const desc = cleanMetaDescription(opts.description);
  return {
    title: opts.title,
    description: desc,
    ...(opts.keywords ? { keywords: opts.keywords } : {}),
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: APP_NAME,
      title: `${opts.title} | ${APP_NAME}`,
      description: desc,
      url,
      images: [{ url: `${APP_URL}/home.png`, width: 1200, height: 630, alt: APP_NAME }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${opts.title} | ${APP_NAME}`,
      description: desc,
      images: [`${APP_URL}/home.png`],
    },
    ...(opts.noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
