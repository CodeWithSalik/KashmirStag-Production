import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetailShowcase } from "@/components/product/product-detail-showcase";
import { ProductReviews } from "@/components/product/product-reviews";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getActiveCatalogSlugs, getCachedProductPageData } from "@/lib/catalog-cache";
import { generateProductSeo, resolveAbsoluteUrl } from "@/config/seo";
import { APP_NAME, APP_URL } from "@/config/constants";

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const { productSlugs } = await getActiveCatalogSlugs();
    return productSlugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedProductPageData(slug);
  if (!data) return { title: "Product Not Found" };
  return generateProductSeo({
    name: data.product.title,
    description: data.product.description,
    images: data.product.images,
    slug: data.product.slug,
    categoryName: data.product.category?.name,
    tags: data.product.tags,
    seo: data.product.seo,
  });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCachedProductPageData(slug);
  if (!data) notFound();

  const { product, variants, relatedProducts } = data;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ];
  if (product.category) {
    breadcrumbItems.push({ label: product.category.name, href: `/category/${product.category.slug}` });
  }
  breadcrumbItems.push({ label: product.title, href: `/product/${product.slug}` });

  const resolvedImages = (product.images.length > 0 ? product.images : ["/home.png"]).map((img) =>
    resolveAbsoluteUrl(img)
  );
  const priceValidUntil = new Date(Date.now() + 90 * 86400 * 1000).toISOString().split("T")[0];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: resolvedImages,
    sku: variants[0]?.sku || product.slug,
    ...(product.category?.name ? { category: product.category.name } : {}),
    brand: {
      "@type": "Brand",
      name: APP_NAME,
    },
    offers: {
      "@type": "Offer",
      url: `${APP_URL}/product/${product.slug}`,
      price: (product.basePrice / 100).toFixed(2),
      priceCurrency: "INR",
      priceValidUntil,
      itemCondition: "https://schema.org/NewCondition",
      availability: variants.some((v) => v.availableQty > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: APP_NAME,
        url: APP_URL,
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
      },
    },
    ...(product.reviewCount > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.avgRating,
        reviewCount: product.reviewCount,
      },
    }),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Breadcrumb items={breadcrumbItems} className="mb-6" />

      <ProductDetailShowcase product={product} variants={variants} />

      <div className="mb-16">
        <ProductReviews
          productId={product._id}
          avgRating={product.avgRating || 0}
          reviewCount={product.reviewCount || 0}
        />
      </div>

      <section className="mt-10 mb-14 rounded-2xl border border-border bg-surface p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-text">Craftsmanship &amp; Care Notes</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Hand-finished in measured seasonal batches and photographed under studio lighting to preserve true fabric
            tones and needlework texture. For velvet ensembles, pherans, wool cardigans, and Kani or Sozni weaves,
            gentle dry cleaning or cold mild-detergent hand wash away from direct heat preserves stitch tension and
            pile lustre across winters. Read full preservation tips in our{" "}
            <Link href="/journal" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Craft Journal
            </Link>
            .
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-serif text-lg font-bold text-text">Dispatch, GST Invoice &amp; Support</h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Checked for stitch integrity, color consistency, and size accuracy at our Kupwara dispatch desk before
            moisture-resistant shipping across serviceable Indian PIN codes. Every order includes an itemized GST tax
            invoice, Razorpay prepaid and Cash on Delivery options, and a 7-day{" "}
            <Link href="/returns" className="text-brand-700 underline underline-offset-4 hover:text-brand-800">
              Return &amp; Exchange
            </Link>{" "}
            window for unworn pieces with original tags intact.
          </p>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <h2 className="font-serif text-2xl font-bold text-text">You Might Also Like</h2>
          <ProductGrid products={relatedProducts} />
        </div>
      )}
    </div>
  );
}
