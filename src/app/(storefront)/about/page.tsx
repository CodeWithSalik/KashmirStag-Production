import { Metadata } from 'next';
import Link from 'next/link';
import { APP_NAME, BUSINESS_LEGAL_INFO } from '@/config/constants';
import { generateStaticPageSeo } from '@/config/seo';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'About Kashmir Stag — Heritage Craftsmanship & Legal Identity',
  description: `Learn about ${APP_NAME}, our Srinagar heritage craftsmanship, GSTIN ${BUSINESS_LEGAL_INFO.gstin}, and authentic Kashmiri winter collections.`,
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      <h1 className="text-4xl md:text-5xl font-bold text-brand-800 text-center mb-8">
        About {APP_NAME}
      </h1>
      
      <div className="prose prose-lg max-w-none text-text-secondary">
        <p className="text-xl leading-relaxed text-center mb-12">
          Bringing the authentic quality and rich heritage of Kashmir to your doorstep through premium fashion and lifestyle products.
        </p>

        <div className="my-12 p-8 sm:p-12 rounded-2xl bg-surface-inverse text-white relative overflow-hidden border border-brand-800 shadow-card">
          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-surface-200 bg-white/10 px-3 py-1 rounded-full border border-white/20">
              Centuries of Artisanship
            </span>
            <blockquote className="font-serif text-2xl sm:text-3xl italic text-surface leading-relaxed">
              &ldquo;True elegance is never hurried. It is woven thread by thread, refined stitch by stitch, and passed through generations in the valley of Kashmir.&rdquo;
            </blockquote>
            <p className="text-xs text-brand-200 font-medium tracking-wide uppercase">
              &mdash; Master Artisans of Srinagar
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 mt-12">
          <div>
            <h2 className="text-2xl font-bold text-brand-800 mb-4">Our Story</h2>
            <p className="mb-4">
              Born from a deep appreciation for the majestic landscapes and rich artisanship of the Kashmir valley, {APP_NAME} was created to share this unique heritage with the world. We believe that true quality comes from a blend of traditional craftsmanship and modern design.
            </p>
            <p>
              Every piece in our collection—from embroidered velvet co-ord sets and Aari &amp; Tilla woolen suits to Kani &amp; Sozni shawls, winter pherans, and textured knitwear—is curated in measured batches for lasting warmth, authentic finishing, and timeless appeal.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-brand-800 mb-4">Our Mission</h2>
            <p className="mb-4">
              Our mission is to provide premium fashion that doesn&apos;t just look good, but feels authentic. We aim to build a brand that stands for uncompromising quality, sustainable practices, and a deep respect for the origins of our materials and inspirations.
            </p>
            <p>
              We strive to create a seamless shopping experience, bringing the essence of Kashmir&apos;s elegance directly to your wardrobe.
            </p>
          </div>
        </div>

        <div className="mt-16 bg-surface-secondary p-8 rounded-2xl border border-border">
          <h2 className="font-serif text-2xl font-bold text-brand-700 mb-4 text-center">Our Core Values</h2>
          <ul className="grid md:grid-cols-3 gap-6 text-center mt-8">
            <li>
              <h3 className="font-bold text-brand-700 mb-2">Authenticity</h3>
              <p className="text-sm">Genuine products that reflect true craftsmanship and heritage.</p>
            </li>
            <li>
              <h3 className="font-bold text-brand-700 mb-2">Quality</h3>
              <p className="text-sm">Uncompromising standards in every stitch and material we use.</p>
            </li>
            <li>
              <h3 className="font-bold text-brand-700 mb-2">Customer First</h3>
              <p className="text-sm">Dedicated to providing an exceptional experience from discovery to delivery.</p>
            </li>
          </ul>
        </div>

        <section className="mt-12 space-y-6 text-text-secondary leading-relaxed">
          <h2 className="text-2xl font-serif font-bold text-text">Craft Sourcing &amp; Quality Verification</h2>
          <p>
            Operating from Kupwara in Jammu &amp; Kashmir, Kashmir Stag works closely with skilled regional artisans,
            embroidery workshops, and specialized knitwear producers to curate winter garments engineered for real cold
            rather than disposable seasonal trends. Every product enters our catalog in measured batches so each stitch,
            hem, and seam can be inspected prior to photography and dispatch.
          </p>
          <p>
            Our collection spans traditional Sozni and Aari needlework, rich Tilla metallic borders on dense winter
            velvet, reversible Kani-inspired Jacquard weaves, relaxed pherans in Free Size silhouettes, M&ndash;4XL
            coordinated winter suit sets, and soft knit cardigans tailored for ages 13&ndash;20. Before packaging, each
            piece undergoes verification for color accuracy, needlework tension, button or fastener durability, and
            accurate size labeling.
          </p>

          <h2 className="text-2xl font-serif font-bold text-text pt-2">Transparent Fulfillment &amp; Garment Stewardship</h2>
          <p>
            Trustworthy commerce goes beyond design. Every confirmed order generates itemized GST tax invoicing under
            verified registration, tracked courier dispatch across India, and clear support for exchanges or returns
            within our published 7-day policy window. Through our{' '}
            <Link href="/journal" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Kashmir Craft Journal
            </Link>
            , we also share practical guides on preserving natural fibres, steaming velvet pile, and storing fine wool
            shawls across seasons so your garments endure for years.
          </p>
        </section>

        <div className="mt-12 rounded-xl border border-border bg-surface p-6 sm:p-8 shadow-xs">
          <h2 className="text-lg font-bold text-text mb-4">Business &amp; Tax Registration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wider text-text-tertiary font-semibold">Trade Name</p>
              <p className="font-medium text-text mt-0.5">{BUSINESS_LEGAL_INFO.tradeName}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-text-tertiary font-semibold">GSTIN</p>
              <p className="font-mono font-semibold text-text mt-0.5">{BUSINESS_LEGAL_INFO.gstin}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-text-tertiary font-semibold">Principal Place of Business</p>
              <p className="text-text-secondary mt-0.5">
                {BUSINESS_LEGAL_INFO.addressLine1}, {BUSINESS_LEGAL_INFO.addressLine2}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-text-tertiary font-semibold">Authorised Signatory</p>
              <p className="text-text-secondary mt-0.5">{BUSINESS_LEGAL_INFO.authorisedSignatory}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
