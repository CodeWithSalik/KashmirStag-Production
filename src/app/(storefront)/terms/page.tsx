import type { Metadata } from 'next';
import Link from 'next/link';
import {
  APP_NAME,
  APP_URL,
  BUSINESS_LEGAL_INFO,
  COD_FEE_PAISE,
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_FEE_PAISE,
} from '@/config/constants';
import { generateStaticPageSeo } from '@/config/seo';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Terms & Conditions',
  description: `Terms of service, pricing, Cash on Delivery, shipping, GST invoicing, and returns governing purchases on ${APP_NAME}.`,
  path: '/terms',
  keywords: [`${APP_NAME} terms and conditions`, 'Kashmir Stag store policy', 'COD terms India', 'GST billing'],
});

const inr = (paise: number) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      <div className="mb-10 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700 mb-2">Storefront Policies</p>
        <h1 className="text-4xl font-serif font-bold text-brand-800 mb-3">Terms &amp; Conditions</h1>
        <p className="text-sm text-text-secondary">
          Last updated: December 2026 &middot; Governing{' '}
          <a href={APP_URL} className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
            {APP_URL}
          </a>
        </p>
      </div>

      <div className="prose prose-lg max-w-none text-text-secondary space-y-8">
        <section>
          <h2 className="text-2xl font-bold text-text mb-3">1. Agreement to Terms &amp; Business Identity</h2>
          <p>
            These Terms and Conditions constitute a legally binding agreement between you (&ldquo;Customer&rdquo; or
            &ldquo;you&rdquo;) and {APP_NAME} (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;), owned and
            operated by {BUSINESS_LEGAL_INFO.legalName} under the trade name {BUSINESS_LEGAL_INFO.tradeName}, with
            registered place of business at {BUSINESS_LEGAL_INFO.addressLine1}, {BUSINESS_LEGAL_INFO.addressLine2}{' '}
            (GSTIN: {BUSINESS_LEGAL_INFO.gstin}). By accessing {APP_URL}, browsing collections, or placing an order, you
            agree to comply with these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">2. Products, Craftsmanship &amp; Pricing</h2>
          <p>
            {APP_NAME} curates small-batch Kashmiri winter apparel, embroidered velvet and woollen co-ord sets, Kani and
            Sozni weaves, knitwear cardigans, and heritage accessories. Because handcrafted embroidery, reversible weaves,
            and dyed fabrics carry natural artisan character, slight variations in motif placement or screen tone across
            calibrated displays may occur.
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>All prices are listed in Indian Rupees (INR) inclusive of applicable GST unless stated otherwise.</li>
            <li>
              Stock availability is tracked per variant (size and color). Placing an item in your cart does not reserve
              inventory until order confirmation.
            </li>
            <li>
              We reserve the right to correct typographical pricing errors or cancel orders affected by unforeseen stock
              discrepancies prior to dispatch, with full refund for prepaid amounts.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">3. Orders, Payments &amp; Cash on Delivery</h2>
          <p>
            Orders may be placed via your registered customer account or guest checkout using accurate shipping and
            contact details.
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>
              <strong>Prepaid Payments:</strong> Online transactions (UPI, cards, net banking, and supported wallets) are
              processed through Razorpay. Orders move to confirmed status upon successful payment verification.
            </li>
            <li>
              <strong>Cash on Delivery (COD):</strong> When enabled at checkout, COD orders carry an additional{' '}
              {inr(COD_FEE_PAISE)} COD handling fee displayed transparently before confirmation.
            </li>
            <li>
              <strong>Shipping Charges:</strong> Prepaid and eligible orders at or above{' '}
              {inr(FREE_SHIPPING_THRESHOLD_PAISE)} qualify for complimentary standard shipping; orders below that
              threshold incur a {inr(STANDARD_SHIPPING_FEE_PAISE)} shipping charge.
            </li>
            <li>
              <strong>Promotional Coupons:</strong> Discount codes (such as seasonal offers) apply subject to validity,
              minimum order rules, and single-use terms per checkout.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">4. GST Invoicing &amp; Shipping</h2>
          <p>
            A GST-compliant tax invoice detailing item HSN/sac breakdown, discounts, shipping/COD fees, and GSTIN{' '}
            {BUSINESS_LEGAL_INFO.gstin} is issued for fulfilled orders. Delivery timelines vary by serviceability
            between Srinagar/Jammu &amp; Kashmir and destination PIN codes across India. Full delivery estimates are
            outlined on our{' '}
            <Link href="/shipping-info" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Shipping &amp; Delivery
            </Link>{' '}
            page.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">5. Cancellations, Returns &amp; Refunds</h2>
          <p>
            Orders may be cancelled prior to dispatch in accordance with the order workflow in your account. Return
            eligibility, inspection conditions (unworn, unwashed, original tags intact), and refund timelines are
            governed by our{' '}
            <Link href="/returns" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Returns &amp; Refunds Policy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">6. Intellectual Property &amp; Acceptable Use</h2>
          <p>
            All studio photography, garment descriptions, craft journal articles, brand marks, and website layouts on{' '}
            {APP_URL} belong to {APP_NAME} or its licensors and may not be scraped, reproduced, or republished
            commercially without prior written permission. You agree not to interfere with site security, automated
            checkout protections, or inventory integrity.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">7. Limitation of Liability &amp; Governing Law</h2>
          <p>
            To the fullest extent permitted by applicable Indian law, {APP_NAME}&apos;s maximum aggregate liability in
            connection with any purchase shall not exceed the total amount paid by you for the specific order giving
            rise to the claim. These Terms are governed by the laws of India, with jurisdiction in Jammu &amp; Kashmir.
          </p>
          <p className="mt-3">
            Questions regarding these Terms may be directed to{' '}
            <a href={`mailto:${BUSINESS_LEGAL_INFO.email}`} className="text-brand-700 underline underline-offset-4">
              {BUSINESS_LEGAL_INFO.email}
            </a>{' '}
            or via our{' '}
            <Link href="/contact" className="text-brand-700 underline underline-offset-4">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
