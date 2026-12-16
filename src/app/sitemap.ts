import { MetadataRoute } from 'next';
import { APP_URL } from '@/config/constants';
import { connectDB } from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Collection from '@/models/Collection';
import { JOURNAL_ARTICLES } from '@/data/journal';
import { resolveAbsoluteUrl } from '@/config/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: APP_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${APP_URL}/shop`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${APP_URL}/categories`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${APP_URL}/journal`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    ...JOURNAL_ARTICLES.map((article) => ({
      url: `${APP_URL}/journal/${article.slug}`,
      lastModified: new Date(article.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
      images: [resolveAbsoluteUrl(article.coverImage)],
    })),
    { url: `${APP_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${APP_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${APP_URL}/faq`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${APP_URL}/shipping-info`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/returns`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${APP_URL}/terms`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
  ];

  try {
    await connectDB();

    const [products, categories, collections] = await Promise.all([
      Product.find({ status: 'active', isVisible: true }, 'slug images updatedAt').lean(),
      Category.find({ isActive: { $ne: false } }, 'slug image updatedAt').lean(),
      Collection.find({ isActive: true }, 'slug image updatedAt').lean(),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((p: any) => ({
      url: `${APP_URL}/product/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      changeFrequency: 'daily',
      priority: 0.85,
      ...(Array.isArray(p.images) && p.images.length > 0
        ? { images: p.images.slice(0, 4).map((img: string) => resolveAbsoluteUrl(img)) }
        : {}),
    }));

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((c: any) => ({
      url: `${APP_URL}/category/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
      ...(c.image ? { images: [resolveAbsoluteUrl(c.image)] } : {}),
    }));

    const collectionRoutes: MetadataRoute.Sitemap = collections.map((col: any) => ({
      url: `${APP_URL}/collection/${col.slug}`,
      lastModified: col.updatedAt ? new Date(col.updatedAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
      ...(col.image ? { images: [resolveAbsoluteUrl(col.image)] } : {}),
    }));

    return [...staticRoutes, ...categoryRoutes, ...collectionRoutes, ...productRoutes];
  } catch (error) {
    console.error('[Sitemap] Failed to generate dynamic sitemap entries:', error);
    return staticRoutes;
  }
}
