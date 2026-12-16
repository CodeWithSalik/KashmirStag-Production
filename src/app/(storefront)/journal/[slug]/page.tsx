import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { JOURNAL_ARTICLES, getJournalArticleBySlug } from '@/data/journal';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { APP_NAME, APP_URL } from '@/config/constants';
import { resolveAbsoluteUrl } from '@/config/seo';

export const revalidate = 3600;

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getJournalArticleBySlug(slug);
  if (!article) return { title: 'Article Not Found' };

  const url = `${APP_URL}/journal/${article.slug}`;
  const imageUrl = resolveAbsoluteUrl(article.coverImage);

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.keywords,
    authors: [{ name: article.author }],
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: 'en_IN',
      siteName: APP_NAME,
      title: `${article.title} | ${APP_NAME}`,
      description: article.excerpt,
      url,
      publishedTime: article.publishedAt,
      authors: [article.author],
      images: [{ url: imageUrl, alt: article.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${article.title} | ${APP_NAME}`,
      description: article.excerpt,
      images: [imageUrl],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getJournalArticleBySlug(slug);
  if (!article) notFound();

  const relatedArticles = JOURNAL_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: [resolveAbsoluteUrl(article.coverImage)],
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: APP_NAME,
      url: APP_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${APP_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${APP_URL}/journal/${article.slug}`,
    },
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Craft Journal', href: '/journal' },
          { label: article.title, href: `/journal/${article.slug}` },
        ]}
        className="mb-6"
      />

      <header className="space-y-4 mb-8">
        <span className="inline-block px-3 py-1 rounded-full bg-brand-50 text-brand-800 border border-brand-200 text-xs font-semibold uppercase tracking-wider">
          {article.category}
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-text leading-tight">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
          {article.excerpt}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm text-text-tertiary border-t border-border">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
            {article.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
            {article.publishedAt}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
            {article.readTime}
          </span>
        </div>
      </header>

      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-surface-secondary mb-10 shadow-card">
        <Image
          src={article.coverImage}
          alt={article.title}
          fill
          priority
          sizes="(max-width: 896px) 100vw, 896px"
          className="object-cover"
        />
      </div>

      <div className="space-y-10 text-text-secondary leading-relaxed">
        {article.sections.map((section, idx) => (
          <section key={idx} className="space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-text">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="text-base sm:text-[17px] leading-[1.75]">
                {p}
              </p>
            ))}
            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2.5 bg-surface-secondary border border-border rounded-xl p-5 sm:p-6 text-sm sm:text-base text-text">
                {section.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-700 mt-2 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Curated Internal Storefront CTA */}
      <div className="mt-12 rounded-2xl bg-surface-inverse text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-brand-800">
        <div>
          <p className="text-xs uppercase tracking-widest text-brand-200 font-semibold">
            Shop Featured Craft
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-bold mt-1">
            Ready to Explore Authentic Pieces in This Style?
          </h3>
        </div>
        <Link
          href={article.relatedCategoryHref}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-surface hover:bg-surface-secondary text-brand-800 text-sm font-bold whitespace-nowrap transition-colors shrink-0"
        >
          <span>{article.relatedCategoryLabel}</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>

      {/* More Guides */}
      <div className="mt-12 pt-8 border-t border-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-bold text-text">More Craft Guides</h2>
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span>All Guides</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {relatedArticles.map((rel) => (
            <Link
              key={rel.slug}
              href={`/journal/${rel.slug}`}
              className="group rounded-xl border border-border bg-surface-card p-5 hover:border-brand-700/50 transition-colors space-y-2"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">
                {rel.category} &bull; {rel.readTime}
              </span>
              <h3 className="font-serif text-lg font-bold text-text group-hover:text-brand-700 transition-colors">
                {rel.title}
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary line-clamp-2">
                {rel.excerpt}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
