import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_NAME, APP_URL, BUSINESS_LEGAL_INFO } from '@/config/constants';
import { generateStaticPageSeo } from '@/config/seo';

export const metadata: Metadata = generateStaticPageSeo({
  title: 'Privacy Policy',
  description: `How ${APP_NAME} collects, uses, and protects your personal information, order records, analytics, and Google AdSense cookies.`,
  path: '/privacy',
  keywords: [`${APP_NAME} privacy policy`, 'Kashmir Stag data protection', 'cookie policy', 'Google AdSense disclosure'],
});

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      <div className="mb-10 border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700 mb-2">Legal &amp; Compliance</p>
        <h1 className="text-4xl font-serif font-bold text-brand-800 mb-3">Privacy Policy</h1>
        <p className="text-sm text-text-secondary">
          Last updated: December 2026 &middot; Effective for{' '}
          <a href={APP_URL} className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
            {APP_URL}
          </a>
        </p>
      </div>

      <div className="prose prose-lg max-w-none text-text-secondary space-y-8">
        <section>
          <h2 className="text-2xl font-bold text-text mb-3">1. Who We Are &amp; Information We Collect</h2>
          <p>
            At {APP_NAME} (operated by {BUSINESS_LEGAL_INFO.tradeName}, Proprietor: {BUSINESS_LEGAL_INFO.legalName}), we
            respect your privacy and are committed to safeguarding personal information shared when you browse{' '}
            {APP_URL}, create an account, subscribe to updates, or place an order.
          </p>
          <p className="mt-3">
            Depending on how you interact with the storefront, we may collect personal and transactional details you
            voluntarily provide, including:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>
              <strong>Identity &amp; Contact Details:</strong> Full name, email address, phone number, billing address,
              and shipping address provided during account registration, guest checkout, or contact inquiries.
            </li>
            <li>
              <strong>Order &amp; Invoice Records:</strong> Purchased items, selected variants (size and color), coupon
              codes, order reference numbers, GST tax invoice data, and fulfillment/shipping updates.
            </li>
            <li>
              <strong>Payment Metadata:</strong> Online payments are processed securely by Razorpay. {APP_NAME} does
              not store your credit/debit card numbers, CVV, UPI PINs, or net-banking credentials on our servers; we
              retain only transaction verification references and payment status.
            </li>
            <li>
              <strong>Technical &amp; Usage Information:</strong> Browser type, device viewport, IP-derived region,
              referring pages, and pages viewed on our website for security, performance, and analytics.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">2. How We Use Your Information</h2>
          <p>We use collected data strictly for legitimate storefront operations and legal compliance, including:</p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>Processing, packing, shipping, and delivering prepaid or Cash on Delivery (COD) orders across India.</li>
            <li>Sending order confirmations, OTP sign-in codes, shipment tracking alerts, and GST-compliant PDF invoices.</li>
            <li>Managing cancellations, return requests, refunds, and responsive customer support inquiries.</li>
            <li>Preventing fraudulent orders, unauthorized account access, and abuse of promotional coupons.</li>
            <li>Maintaining accurate statutory tax records under Indian GST regulations (GSTIN: {BUSINESS_LEGAL_INFO.gstin}).</li>
            <li>Improving site speed, product discovery, mobile usability, and catalog merchandising.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">3. Cookies, Google Analytics &amp; Google AdSense</h2>
          <p>
            {APP_NAME} uses essential cookies and local browser storage to preserve your shopping cart, wishlist, and
            authenticated session. We also use third-party measurement and advertising technologies:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>
              <strong>Google Tag Manager &amp; Google Analytics:</strong> We load Google Tag Manager (container{' '}
              <code>GTM-5W3ZVZKM</code>) to understand aggregate visitor traffic, popular categories, and page
              performance so we can improve your shopping experience.
            </li>
            <li>
              <strong>Google AdSense &amp; Third-Party Advertising Cookies:</strong> Third-party vendors, including
              Google, use cookies (such as the DoubleClick DART cookie and AdSense cookies) to serve ads based on a
              user&apos;s prior visits to {APP_URL} or other websites across the internet.
            </li>
            <li>
              <strong>Personalized Advertising Opt-Out:</strong> Google&apos;s use of advertising cookies enables it and
              its partners to serve relevant advertisements. You may opt out of personalized advertising at any time by
              visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-700 underline underline-offset-4 hover:text-brand-800"
              >
                Google Ads Settings
              </a>
              . You can also opt out of some third-party vendors&apos; uses of cookies for personalized advertising by
              visiting{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-700 underline underline-offset-4 hover:text-brand-800"
              >
                www.aboutads.info/choices
              </a>
              .
            </li>
          </ul>
          <p className="mt-3">
            You can instruct your browser to refuse non-essential cookies or alert you when cookies are sent; however,
            disabling strictly necessary cookies may affect cart persistence or checkout sign-in.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">4. Data Sharing &amp; Third-Party Services</h2>
          <p>
            We never sell, rent, or trade your personal information to data brokers. We share only the minimum data
            needed with trusted service partners that power {APP_NAME}:
          </p>
          <ul className="list-disc pl-6 space-y-2 mt-2">
            <li>Payment processing partners (Razorpay) to authorize and verify online transactions.</li>
            <li>Logistics and courier partners (such as Shiprocket-integrated carriers) to deliver orders to your address.</li>
            <li>Transactional email delivery providers to send order status, invoice, and OTP verification emails.</li>
            <li>Cloud hosting, database, analytics, and advertising infrastructure providers (Vercel, MongoDB Atlas, Google).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">5. Data Security, Retention &amp; Your Rights</h2>
          <p>
            All communication between your browser and {APP_URL} is encrypted over HTTPS. Passwords are hashed using
            secure cryptographic algorithms, and administrative actions are access-controlled and audited. We retain
            order and GST invoice records for the statutory period required under applicable Indian tax laws, while
            optional profile and saved address details can be updated or removed from your account or upon request.
          </p>
          <p className="mt-3">
            You have the right to request access to the personal data we hold about you, ask for correction of
            inaccurate details, or request deletion of optional account data (subject to mandatory legal and accounting
            retention obligations).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-text mb-3">6. Contact &amp; Grievance Officer</h2>
          <p>
            If you have questions about this Privacy Policy, cookie usage, or your personal data rights, please contact
            our Grievance &amp; Support team:
          </p>
          <div className="mt-4 rounded-xl border border-border bg-surface p-5 text-sm leading-relaxed not-prose">
            <p className="font-semibold text-text">
              {BUSINESS_LEGAL_INFO.tradeName} (Proprietor: {BUSINESS_LEGAL_INFO.legalName})
            </p>
            <p className="text-text-secondary">
              {BUSINESS_LEGAL_INFO.addressLine1}, {BUSINESS_LEGAL_INFO.addressLine2}
            </p>
            <p className="text-text-secondary mt-1">
              Email:{' '}
              <a href={`mailto:${BUSINESS_LEGAL_INFO.email}`} className="text-brand-700 underline underline-offset-4">
                {BUSINESS_LEGAL_INFO.email}
              </a>{' '}
              &middot; Phone: {BUSINESS_LEGAL_INFO.phone}
            </p>
            <p className="text-text-secondary mt-1">GSTIN: {BUSINESS_LEGAL_INFO.gstin}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-4 text-sm not-prose">
            <Link href="/terms" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Read Terms &amp; Conditions
            </Link>
            <Link href="/returns" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Returns &amp; Refunds Policy
            </Link>
            <Link href="/contact" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Contact Us
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
