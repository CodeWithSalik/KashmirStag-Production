import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Truck, Award, ArrowRight, Flame, Tag } from 'lucide-react';
import { getCachedHomeData } from '@/lib/catalog-cache';
import { ProductCard } from '@/components/product/product-card';
import { formatPrice } from '@/lib/money';
import { APP_URL } from '@/config/constants';
import { CORE_SEO_KEYWORDS } from '@/config/seo';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Kashmir Stag — Authentic Kashmiri Craftsmanship, Velvet Co-ord Sets & Heritage Shawls',
  description:
    'Shop authentic Kashmiri velvet co-ord sets, Aari & Tilla embroidered suits, Kani & Sozni shawls, pherans, and winter knitwear. Use KASHMIR30 for 30% OFF with Pan-India shipping.',
  keywords: CORE_SEO_KEYWORDS,
  alternates: {
    canonical: APP_URL,
  },
};

export default async function HomePage() {
  const {
    categories,
    featuredCollection,
    activeCoupon,
    featuredProducts,
    totalActiveProducts,
  } = await getCachedHomeData();

  const homeItemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Kashmir Stag Featured Heritage Collection',
    url: APP_URL,
    numberOfItems: featuredProducts.length,
    itemListElement: featuredProducts.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${APP_URL}/product/${p.slug}`,
      name: p.title,
    })),
  };
  const heroImage =
    featuredCollection?.image ||
    featuredProducts[0]?.image ||
    '/uploads/winter-collection/ks-velvet-586-deep-wine.jpg';

  const offerCode = activeCoupon?.code || 'KASHMIR30';
  const offerPercent = activeCoupon?.value || 30;
  const dealHighlightProducts = featuredProducts.slice(0, 3);

  // Build 4 Bento Collection Tiles from real DB Collections, Categories & Curated Drops
  const bentoBoards = [
    {
      title: featuredCollection?.name || 'The Inaugural Winter Collection',
      subtitle:
        featuredCollection?.description ||
        `${totalActiveProducts} Small-Batch Heritage Pieces · Save ${offerPercent}% with ${offerCode}`,
      tag: 'Signature Drop',
      href: featuredCollection ? `/collection/${featuredCollection.slug}` : '/shop',
      image: featuredCollection?.image || heroImage,
      countLabel: `${totalActiveProducts > 0 ? `${totalActiveProducts} Styles Live` : 'New Drop'}`,
      featured: true,
    },
    ...(categories[0]
      ? [
          {
            title: categories[0].name,
            subtitle: 'Tailored velvet ensembles with fine Kashmiri embroidery (M–4XL)',
            tag: 'Bestselling Category',
            href: `/category/${categories[0].slug}`,
            image: categories[0].image || featuredProducts[0]?.image || heroImage,
            countLabel: `${categories[0].productCount} Designs`,
            featured: false,
          },
        ]
      : []),
    ...(categories[1]
      ? [
          {
            title: categories[1].name,
            subtitle: 'Plush winter cardigans & knits crafted for everyday warmth',
            tag: 'Winter Essentials',
            href: `/category/${categories[1].slug}`,
            image: categories[1].image || featuredProducts[1]?.image || heroImage,
            countLabel: `${categories[1].productCount} Designs`,
            featured: false,
          },
        ]
      : []),
    {
      title: 'Limited-Run Embroidered Drops',
      subtitle: 'Small-batch releases ready to ship today',
      tag: 'Curated Picks',
      href: '/shop?sort=popular',
      image: featuredProducts[1]?.image || featuredProducts[0]?.image || heroImage,
      countLabel: 'Limited Stock',
      featured: false,
    },
  ].slice(0, 4);

  return (
    <div className="flex-1 bg-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeItemListJsonLd) }}
      />
      {/* 1. HIGH-IMPACT HERO BANNER */}
      <section className="relative bg-surface-inverse text-white overflow-hidden border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-surface-100">
                <Award className="w-3.5 h-3.5 text-brand-300" strokeWidth={1.75} />
                <span>Inaugural Kashmir Collection</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight leading-[1.1] text-white">
                Rare as the Stag.{' '}
                <span className="text-brand-200">Crafted to Stay.</span>
              </h1>

              <p className="text-base sm:text-lg text-surface-200 prose-readable">
                Authentic Kashmiri craftsmanship in Kani weaves, Sozni &amp; Aari embroidery, velvet ensembles, and small-batch winter knitwear designed in Srinagar.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-brand-700 hover:bg-brand-600 text-white text-sm sm:text-base font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] border border-brand-500/40 shadow-brand-tint"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                </Link>
                <Link
                  href={featuredCollection ? `/collection/${featuredCollection.slug}` : '/categories'}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-surface text-sm sm:text-base font-semibold whitespace-nowrap border border-white/20 transition-colors"
                >
                  <span>
                    Save {offerPercent}% · Code <span className="code-token">{offerCode}</span>
                  </span>
                </Link>
              </div>
            </div>

            {/* Priority Hero Visual with Mask Reveal & Eased Dark Scrim */}
            <div className="lg:col-span-6 order-1 lg:order-2">
              <Link
                href={featuredCollection ? `/collection/${featuredCollection.slug}` : '/shop'}
                className="group relative block aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/4.5] max-h-[540px] w-full overflow-hidden rounded-2xl border border-white/15 shadow-overlay animate-mask-reveal"
              >
                <Image
                  src={heroImage}
                  alt="Kashmir Stag Heritage Collection"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="hero-scrim absolute inset-0 z-10" />
                <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded bg-crimson-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-crimson-tint">
                  <Flame className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>
                    Flat {offerPercent}% Off · <span className="code-token">{offerCode}</span>
                  </span>
                </div>
                <div className="absolute bottom-5 left-5 right-5 z-20 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-widest font-semibold text-surface-200">
                      Limited Small-Batch Release
                    </p>
                    <p className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
                      Handcrafted Heirloom Pieces Ready to Ship
                    </p>
                  </div>
                  <span className="shrink-0 w-10 h-10 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white group-hover:bg-brand-700 transition-colors">
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Compact 3-Item Trust Strip Directly Beneath Hero */}
        <div className="border-t border-white/10 bg-brand-900/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 text-center sm:text-left">
              {[
                {
                  icon: Award,
                  text: 'Authentic Craftsmanship',
                  sub: 'Srinagar heritage finishing',
                },
                {
                  icon: Truck,
                  text: 'Pan-India Delivery',
                  sub: 'Free express shipping above ₹999',
                },
                {
                  icon: ShieldCheck,
                  text: 'Secure Checkout',
                  sub: 'Razorpay UPI/Cards, COD & GST invoice',
                },
              ].map(({ icon: Icon, text, sub }) => (
                <div key={text} className="flex items-center justify-center sm:justify-start gap-2.5">
                  <Icon className="w-4 h-4 text-brand-300 shrink-0" strokeWidth={1.75} />
                  <p className="text-xs sm:text-sm text-surface-100">
                    <strong className="font-semibold text-white">{text}</strong>
                    <span className="text-surface-300 hidden md:inline"> &bull; {sub}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CURATED COLLECTION BOARDS (Bento on Laptop / Snap-Scroll on Mobile) */}
      <section className="py-12 sm:py-16 lg:py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-9">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-700">
                Timeless Heritage. Modern Presence.
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-text mt-1">
                Curated Collections for Winter &amp; Occasions
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors shrink-0"
            >
              <span>Browse All Categories</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Mobile: Horizontal Snap-Scroll with rubber-band containment | Tablet+: Asymmetrical Bento */}
          <div className="flex overflow-x-auto overscroll-x-contain snap-x snap-mandatory gap-4 -mx-4 px-4 pb-2 scrollbar-hide sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-12 lg:gap-5">
            {bentoBoards.map((board, idx) => {
              const desktopSpanClass =
                idx === 0
                  ? 'lg:col-span-6 lg:row-span-2 lg:min-h-[520px]'
                  : idx === 1
                  ? 'lg:col-span-6 lg:min-h-[250px]'
                  : 'lg:col-span-3 lg:min-h-[250px]';

              return (
                <Link
                  key={`${board.title}-${idx}`}
                  href={board.href}
                  className={`group relative w-[78vw] sm:w-auto shrink-0 snap-start aspect-[4/5] sm:aspect-auto min-h-[340px] sm:min-h-[260px] overflow-hidden rounded-2xl border border-border bg-surface-secondary ${desktopSpanClass}`}
                >
                  <Image
                    src={board.image}
                    alt={board.title}
                    fill
                    sizes={
                      idx === 0
                        ? '(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 50vw'
                        : '(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw'
                    }
                    className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="hero-scrim absolute inset-0 z-10" />
                  <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-surface-inverse/80 backdrop-blur-xs border border-white/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-surface">
                    <span>{board.tag}</span>
                    <span>&bull;</span>
                    <span>{board.countLabel}</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-6">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-brand-100 transition-colors">
                      {board.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-surface-200 mt-1 line-clamp-2">
                      {board.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white mt-3 group-hover:translate-x-1 transition-transform">
                      <span>Explore the Collection</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. LIVE OFFERS & DEAL ZONE */}
      <section className="py-10 sm:py-14 bg-surface-secondary border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-surface-card border border-border-strong p-6 sm:p-8 lg:p-10 shadow-card">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded bg-crimson-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  <Tag className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Live Deal Zone &middot; Flat {offerPercent}% Off</span>
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text leading-tight">
                  Flat {offerPercent}% Off Your Heritage Wardrobe
                </h2>
                <p className="text-sm sm:text-base text-text-secondary prose-readable">
                  Apply code{' '}
                  <span className="code-token font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded">
                    {offerCode}
                  </span>{' '}
                  at checkout on orders of ₹999 or more for instant savings and free express delivery across India.
                </p>
                <div className="pt-1 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold whitespace-nowrap transition-colors shadow-brand-tint"
                  >
                    <span>Shop Offer</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  </Link>
                  <Link
                    href="/category/kashmiri-embroidered-suits"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg border border-border bg-surface-secondary hover:bg-surface-tertiary text-text text-sm font-semibold whitespace-nowrap transition-colors"
                  >
                    Shop Suits
                  </Link>
                </div>
              </div>

              {/* Quick-Deal Mini Cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {dealHighlightProducts.map((item) => {
                  const pct =
                    item.compareAtPrice && item.compareAtPrice > item.basePrice
                      ? Math.round(((item.compareAtPrice - item.basePrice) / item.compareAtPrice) * 100)
                      : 0;
                  return (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      className="group flex sm:flex-col gap-3 rounded-xl border border-border bg-surface p-2.5 hover:border-brand-700/50 hover:shadow-card transition-all duration-200"
                    >
                      <div className="relative w-24 sm:w-full aspect-[4/5] shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                        <Image
                          src={item.image || '/images/placeholder.svg'}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 100px, 240px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                        {pct > 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-crimson-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            -{pct}%
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col justify-center gap-1 min-w-0">
                        <h3 className="text-xs sm:text-sm font-semibold text-text line-clamp-2 group-hover:text-brand-700 transition-colors">
                          {item.title}
                        </h3>
                        <div className="flex items-baseline gap-1.5 tabular-nums">
                          <span className="text-sm font-bold text-brand-700">{formatPrice(item.basePrice)}</span>
                          {item.compareAtPrice && item.compareAtPrice > item.basePrice && (
                            <span className="text-[11px] text-text-tertiary line-through">
                              {formatPrice(item.compareAtPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRENDING / BESTSELLERS GRID */}
      {featuredProducts.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-surface">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-700">
                  Most Coveted Designs
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-text mt-1">
                  Limited-Run Pieces Everyone&rsquo;s Adding to Cart.
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors shrink-0"
              >
                <span>Grab Yours Now</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. CLOSING HERITAGE STORY CTA */}
      <section className="bg-surface-inverse py-14 sm:py-20 text-center text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto space-y-4">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-brand-200 bg-white/10 border border-white/20 px-3 py-1 rounded-full">
              Rooted in Srinagar &bull; Shipped Pan-India
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white hanging-quote">
              &ldquo;Crafted in measured batches for enduring warmth.&rdquo;
            </h2>
            <p className="text-sm sm:text-base text-surface-200 prose-readable mx-auto">
              Every Kashmir Stag piece is inspected before dispatch and delivered with a GST tax invoice and 7-day easy returns.
            </p>
            <div className="pt-3">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-lg bg-surface hover:bg-surface-secondary px-8 py-3.5 text-sm sm:text-base font-bold text-brand-800 whitespace-nowrap transition-all shadow-elevated"
              >
                <span>Browse All Styles</span>
                <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
