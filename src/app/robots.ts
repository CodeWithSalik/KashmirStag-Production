import { MetadataRoute } from 'next';
import { APP_URL } from '@/config/constants';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/uploads/'],
        disallow: [
          '/admin/',
          '/account/',
          '/api/',
          '/checkout',
          '/cart',
          '/wishlist',
          '/login',
          '/signup',
          '/forgot-password',
          '/reset-password',
          '/set-password',
          '/order-confirmation/',
          '/search',
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
