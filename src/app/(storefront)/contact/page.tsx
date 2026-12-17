import { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from './contact-form';
import { APP_NAME, BUSINESS_LEGAL_INFO } from '@/config/constants';
import { generateStaticPageSeo } from '@/config/seo';
import { MapPin, Mail, Clock } from 'lucide-react';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Contact Us',
  description: `Get in touch with ${APP_NAME} customer support for order assistance, sizing queries, and heritage craftsmanship inquiries.`,
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-6xl">
      <div className="text-center mb-16">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text mb-4">Contact Us</h1>
        <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto">
          Have a question or need assistance? We&apos;re here to help. Reach out to our customer concierge team and we&apos;ll get back to you promptly.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 flex flex-col gap-8">
          <div className="bg-surface p-8 rounded-2xl border border-border shadow-xs">
            <h3 className="text-xl font-bold text-text mb-6">Contact Information</h3>
            
            <div className="flex flex-col gap-6">
              <div className="flex items-start gap-4">
                <div className="bg-brand-50 p-3 rounded-full text-brand-700 border border-brand-200/70 shrink-0">
                  <Mail className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="font-semibold text-text mb-1">Email Us</h4>
                  <p className="text-text-secondary text-xs mb-1.5">Our support team responds within 24 hours.</p>
                  <a href="mailto:pirzadasalik116@gmail.com" className="text-brand-700 hover:text-brand-800 font-medium text-sm transition-colors">
                    pirzadasalik116@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-brand-50 p-3 rounded-full text-brand-700 border border-brand-200/70 shrink-0">
                  <MapPin className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="font-semibold text-text mb-1">Store Headquarters</h4>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    {BUSINESS_LEGAL_INFO.tradeName}<br />
                    {BUSINESS_LEGAL_INFO.addressLine1}<br />
                    {BUSINESS_LEGAL_INFO.addressLine2}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-brand-50 p-3 rounded-full text-brand-700 border border-brand-200/70 shrink-0">
                  <Clock className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h4 className="font-semibold text-text mb-1">Working Hours</h4>
                  <p className="text-text-secondary text-xs leading-relaxed">
                    Monday &ndash; Saturday<br />
                    9:00 AM &ndash; 6:00 PM (IST)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border text-xs text-text-secondary space-y-2 leading-relaxed">
              <p>
                <strong className="text-text">Direct Support Phone:</strong> {BUSINESS_LEGAL_INFO.phone}
              </p>
              <p>
                <strong className="text-text">Registered GSTIN:</strong>{' '}
                <span className="font-mono">{BUSINESS_LEGAL_INFO.gstin}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <ContactForm />
        </div>
      </div>

      {/* Customer Assistance Topics & Helpful Resources */}
      <section className="mt-16 pt-12 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="font-serif text-lg font-bold text-text mb-2">Order Tracking &amp; Dispatch Help</h3>
          <p className="text-sm text-text-secondary leading-relaxed mb-3">
            Need a shipment update, courier AWB clarification, or GST tax invoice copy? Include your{' '}
            <span className="font-medium text-text">KS-</span> order number in your message so our Kupwara fulfillment
            desk can pull up your exact dispatch timeline right away.
          </p>
          <Link href="/shipping-info" className="text-xs font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800">
            View Shipping Timelines &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="font-serif text-lg font-bold text-text mb-2">Sizing, Wool Care &amp; Craft Advice</h3>
          <p className="text-sm text-text-secondary leading-relaxed mb-3">
            Unsure between M&ndash;4XL velvet co-ord sizes, 13&ndash;20 years teen winter cardigans, or Free Size
            embroidered pherans and reversible Kani shawls? Write to us with your height or fit preference before ordering.
          </p>
          <Link href="/journal" className="text-xs font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800">
            Read the Kashmir Craft Journal &rarr;
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-surface p-6">
          <h3 className="font-serif text-lg font-bold text-text mb-2">Returns, Refunds &amp; Inquiries</h3>
          <p className="text-sm text-text-secondary leading-relaxed mb-3">
            Have an unopened garment for return within our 7-day window, or want to inquire about seasonal gifting and
            studio batch availability? Check our quick answers or send a request above for a response within 24 working hours.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/returns" className="text-xs font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Return Policy &rarr;
            </Link>
            <Link href="/faq" className="text-xs font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Browse FAQs &rarr;
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-border bg-surface p-6 sm:p-8 space-y-3">
        <h2 className="font-serif text-xl font-bold text-text">How Our Kupwara Customer Desk Assists You</h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          When contacting Kashmir Stag about an existing purchase, sharing your registered email address or{' '}
          <span className="font-medium text-text">KS-</span> order reference helps us verify dispatch records, courier
          tracking updates, and variant availability right away. For payment or Cash on Delivery questions, our team
          coordinates directly with billing records to provide duplicate GST tax invoices or refund status timelines
          without unnecessary delays.
        </p>
        <p className="text-sm text-text-secondary leading-relaxed">
          Customers seeking bulk festive gifting, custom sizing inquiries across our Velvet Co-ord Sets, Knitwear
          Cardigans, Pherans, and Reversible Kani Shawls, or business compliance verification can also write to{' '}
          <a href={`mailto:${BUSINESS_LEGAL_INFO.email}`} className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
            {BUSINESS_LEGAL_INFO.email}
          </a>{' '}
          during Monday to Saturday working hours (9:00 AM &ndash; 6:00 PM IST).
        </p>
      </section>
    </div>
  );
}
