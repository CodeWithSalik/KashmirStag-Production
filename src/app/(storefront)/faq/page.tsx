import { Metadata } from 'next';
import { FAQAccordion } from './faq-accordion';
import { APP_NAME } from '@/config/constants';
import { generateStaticPageSeo } from '@/config/seo';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Frequently Asked Questions',
  description: `Find answers to common questions about shipping, 7-day returns, Razorpay & COD payments, sizing, and authentic Kashmiri apparel at ${APP_NAME}.`,
  path: '/faq',
});

const faqs = [
  {
    question: "What is your shipping policy?",
    answer: "We offer free standard shipping on all prepaid orders over ₹999. Orders are typically processed within 1-2 business days and standard delivery takes 3-7 business days depending on your location in India."
  },
  {
    question: "Do you ship internationally?",
    answer: "Currently, we only ship within India. We are working hard to expand our logistics network to offer international shipping soon."
  },
  {
    question: "What is your return/exchange policy?",
    answer: "We offer a hassle-free 7-day return and exchange policy from the date of delivery. The items must be unused, unwashed, and have original tags attached. Please visit our Returns page to initiate a return."
  },
  {
    question: "How can I track my order?",
    answer: "Once your order is shipped, you will receive an email and SMS with the tracking link and courier details. You can also track your order by logging into your account and visiting the 'Orders' section."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major Credit/Debit Cards, UPI, Net Banking, and popular wallets through our secure payment gateway (Razorpay). We also offer Cash on Delivery (COD) for eligible pin codes."
  },
  {
    question: "Are your products authentically rooted in Kashmiri craftsmanship?",
    answer: "Yes. Kashmir Stag specializes in Kashmiri heritage and winter silhouettes—spanning Aari and Tilla embroidered woolen suits, Kani and Sozni shawls, reversible wraps, pherans, plush velvet co-ord sets, and winter cardigans—quality-checked by our team in Jammu & Kashmir before dispatch."
  },
  {
    question: "How do I choose my correct size?",
    answer: "Velvet co-ord sets and embroidered suits are tailored in standard Indian sizes from M to 4XL, winter knitwear cardigans are fitted for teens and young adults (13–20 years), and traditional pherans, shawls, and stoles come in comfortable Free Size drapes. Each product page shows live variant stock, and you can email pirzadasalik116@gmail.com for specific garment measurements."
  },
  {
    question: "Do I receive a GST tax invoice with my order?",
    answer: "Yes. Every paid prepaid or Cash on Delivery order is issued an official GST-compliant PDF invoice under Kashmir Stag (GSTIN: 01PVMPS4360B1ZG) accessible directly from your Orders dashboard."
  }
];

export default function FAQPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-brand-800 mb-4">Frequently Asked Questions</h1>
        <p className="text-lg text-text-secondary">
          Find answers to common questions about our products, shipping, and returns.
        </p>
      </div>

      <div className="bg-surface-secondary p-6 md:p-10 rounded-2xl border border-border">
        <FAQAccordion faqs={faqs} />
      </div>

      {/* Quick Buyer Reference Summary */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-surface p-6 space-y-2.5">
          <h2 className="font-serif text-xl font-bold text-text">Sizing &amp; Fit Standards</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Our velvet and woollen embroidered co-ord sets are stocked across structured sizes M through 4XL, winter
            knit cardigans cover teen sizes 13&ndash;20 years, and traditional Kashmiri pherans and reversible Kani
            shawls come in generous Free Size silhouettes designed for comfortable layering over thermal wear.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-6 space-y-2.5">
          <h2 className="font-serif text-xl font-bold text-text">Orders, Payments &amp; GST Invoices</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Shop with an account or guest checkout using Razorpay (UPI, cards, net banking) or Cash on Delivery across
            serviceable Indian PIN codes. Guests who register later with the same checkout email automatically see their
            previous orders and downloadable GST invoices inside My Orders.
          </p>
        </div>
      </section>
      
      <div className="mt-12 text-center">
        <p className="text-text-secondary mb-4">Still have questions?</p>
        <a 
          href="/contact" 
          className="inline-flex items-center justify-center h-10 px-6 rounded-md font-medium bg-brand-700 text-white hover:bg-brand-800 transition-colors"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
}
