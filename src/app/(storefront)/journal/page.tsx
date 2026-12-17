import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { JOURNAL_ARTICLES } from '@/data/journal';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { generateStaticPageSeo } from '@/config/seo';
import { APP_NAME, APP_URL } from '@/config/constants';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Heritage Craft Journal — Kashmiri Textiles, Care & Style Guides',
  description:
    'Read expert guides from Kashmir Stag on Kani vs Sozni vs Aari embroidery, Pashmina and velvet garment care, winter layering, and spotting authentic craftsmanship.',
  path: '/journal',
  keywords: [
    'Kashmiri craft guide',
    'Kani vs Sozni shawl',
    'Pashmina shawl care',
    'Kashmiri embroidery blog',
    APP_NAME,
  ],
});

export default function JournalPage() {
  const [leadArticle, ...otherArticles] = JOURNAL_ARTICLES;

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${APP_NAME} Heritage Craft Journal`,
    description:
      'Editorial guides on Kashmiri weaves, hand embroidery, winter garment care, and styling.',
    url: `${APP_URL}/journal`,
    publisher: {
      '@type': 'Organization',
      name: APP_NAME,
      url: APP_URL,
    },
    blogPost: JOURNAL_ARTICLES.map((article) => ({
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.excerpt,
      datePublished: article.publishedAt,
      url: `${APP_URL}/journal/${article.slug}`,
      author: {
        '@type': 'Person',
        name: article.author,
      },
      image: `${APP_URL}${article.coverImage}`,
    })),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd) }}
      />

      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Craft Journal', href: '/journal' },
        ]}
        className="mb-6"
      />

      <div className="max-w-3xl mb-10 sm:mb-12">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand-700 mb-2">
          <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Kashmir Stag Editorial</span>
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-text leading-tight">
          Heritage Craft &amp; Garment Care Journal
        </h1>
        <p className="text-base sm:text-lg text-text-secondary mt-3 prose-readable">
          In-depth textile guides on Kani looms, Sozni and Aari needlework, velvet and Pashmina care, and practical sizing across Indian winters.
        </p>
      </div>

      {/* Featured Lead Guide */}
      {leadArticle && (
        <Link
          href={`/journal/${leadArticle.slug}`}
          className="group grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 rounded-2xl border border-border bg-surface-card p-4 sm:p-6 mb-10 shadow-card hover:border-brand-700/50 transition-colors"
        >
          <div className="lg:col-span-6 relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[340px] rounded-xl overflow-hidden bg-surface-secondary">
            <Image
              src={leadArticle.coverImage}
              alt={leadArticle.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-text-tertiary">
              <span className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 font-semibold">
                {leadArticle.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                {leadArticle.readTime}
              </span>
              <span>&bull; {leadArticle.publishedAt}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text group-hover:text-brand-700 transition-colors leading-snug">
              {leadArticle.title}
            </h2>
            <p className="text-sm sm:text-base text-text-secondary prose-readable">
              {leadArticle.excerpt}
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 group-hover:translate-x-1 transition-transform">
                <span>Read Full Guide</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Remaining Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {otherArticles.map((article) => (
          <Link
            key={article.slug}
            href={`/journal/${article.slug}`}
            className="group flex flex-col rounded-2xl border border-border bg-surface-card overflow-hidden shadow-card hover:border-brand-700/50 transition-colors"
          >
            <div className="relative aspect-[16/10] w-full bg-surface-secondary overflow-hidden">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-text-tertiary">
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-secondary text-text font-semibold border border-border">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {article.readTime}
                  </span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-text group-hover:text-brand-700 transition-colors leading-snug">
                  {article.title}
                </h2>
                <p className="text-sm text-text-secondary line-clamp-3 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 pt-1 group-hover:translate-x-1 transition-transform">
                <span>Read Guide</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Editorial Mission & Craft Topics */}
      <section className="mt-14 pt-12 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-2.5">
          <h3 className="font-serif text-lg font-bold text-text">Needlework &amp; Weaving Heritage</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            From fine-needle Sozni motifs to chain-stitch Aari embroidery and wooden-spool Kani weaving, our craft
            notes unpack the history, stitch density, and distinguishing markers of authentic Kashmiri textiles so
            shoppers can buy with confidence.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-2.5">
          <h3 className="font-serif text-lg font-bold text-text">Fabric Preservation &amp; Winter Care</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Proper washing, shade drying, velvet brushing, and cedar storage dramatically extend the life of woollen
            co-ords, embroidered pherans, and reversible wraps. Each guide pairs practical household care tips with
            dry-cleaning cautions.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-2.5">
          <h3 className="font-serif text-lg font-bold text-text">Styling &amp; Fit Across Climates</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Whether layering a knit cardigan in North Indian winters or draping a reversible shawl over festive
            evening wear, we explain proportion, silhouette comfort, and color pairing across every seasonal drop.
          </p>
        </div>
      </section>
    </div>
  );
}
