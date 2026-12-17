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

      {/* Editorial Craft Guide for Categories */}
      <section className="mt-14 pt-12 border-t border-border grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text">
            A Buyer&apos;s Guide to Kashmir Stag Categories
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Each category at Kashmir Stag is organized around distinct Kashmiri garment silhouettes, fabric weights, and
            needlework techniques so you can choose the right warmth level and fit for everyday winter dressing or
            festive gatherings. Whether you prefer breathable wool-blend weaves for crisp autumn mornings or heavy
            velvet ensembles for peak December chills, every category carries verified variant stock and transparent
            sizing.
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Our Embroidered Velvet &amp; Co-ord Sets feature rich pile fabrics highlighted with traditional Aari, Sozni,
            and metallic Tilla borders across sizes M through 4XL. Heritage Pherans preserve the signature draped winter
            form of the Valley in comfortable Free Size cuts, while our Kani &amp; Reversible Shawls showcase woven
            floral and paisley motifs designed to style two distinct colorways in a single drape. For younger wardrobes,
            our Winter Knitwear &amp; Cardigans line offers cozy Everyday layers in sizes suited for 13&ndash;20 years.
          </p>
        </div>

        <aside className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h3 className="font-serif text-lg font-bold text-text">Explore Care &amp; Sizing Guides</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Learn how to tell authentic Sozni from machine embroidery, compare Kani weaves, and care for velvet and
            fine woollen garments.
          </p>
          <div className="flex flex-col gap-2.5 text-sm font-medium">
            <Link href="/journal" className="text-brand-700 hover:text-brand-800 underline underline-offset-4">
              Read the Craft &amp; Care Journal &rarr;
            </Link>
            <Link href="/shipping-info" className="text-brand-700 hover:text-brand-800 underline underline-offset-4">
              Pan-India Shipping &amp; Dispatch &rarr;
            </Link>
            <Link href="/shop" className="text-brand-700 hover:text-brand-800 underline underline-offset-4">
              Browse Full Product Catalog &rarr;
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
