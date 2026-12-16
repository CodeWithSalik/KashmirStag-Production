import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { getCachedCategoriesWithCount } from '@/lib/catalog-cache';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { generateStaticPageSeo, CORE_SEO_KEYWORDS } from '@/config/seo';
import { APP_URL } from '@/config/constants';

export const revalidate = 120;

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Shop by Category — Kashmiri Suits, Shawls, Velvet Sets & Knitwear',
  description:
    'Explore Kashmir Stag curated categories including Kashmiri Embroidered Suits, Kani & Sozni Shawls, Pherans, Stoles & Wraps, Velvet Co-ords, and Winter Sweaters.',
  path: '/categories',
  keywords: CORE_SEO_KEYWORDS,
});

export default async function CategoriesPage() {
  const categoriesWithCount = await getCachedCategoriesWithCount();

  const categoriesJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Categories | Kashmir Stag',
    url: `${APP_URL}/categories`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: categoriesWithCount.map((cat, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${APP_URL}/category/${cat.slug}`,
        name: cat.name,
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoriesJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
        ]}
        className="mb-6"
      />

      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-700">Curated Heritage</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text mt-1 mb-3">Shop by Category</h1>
        <p className="text-text-secondary">
          Explore our exclusive collections handcrafted and selected for comfort, style, and quality.
        </p>
      </div>

      {categoriesWithCount.length === 0 ? (
        <div className="text-center py-16 text-text-secondary">
          No categories found. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoriesWithCount.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group relative flex flex-col justify-end aspect-[4/5] sm:aspect-auto sm:h-80 overflow-hidden rounded-2xl bg-surface-secondary p-6 border border-border transition-all duration-200 hover:shadow-elevated hover:border-brand-700/60"
            >
              {cat.image ? (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-brand-900/50 to-surface-secondary" />
              )}
              <div className="hero-scrim absolute inset-0 z-10" />
              <div className="relative z-20 text-white">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-surface-200">
                  {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                </span>
                <h2 className="font-serif text-2xl font-bold mt-1 text-white group-hover:text-brand-100 transition-colors">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-surface-200 mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-white mt-3 group-hover:translate-x-1 transition-transform">
                  Explore the Collection &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
