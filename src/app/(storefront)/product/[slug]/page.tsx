import { cache, Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";
import Category from "@/models/Category";
import { ProductDetailShowcase } from "@/components/product/product-detail-showcase";
import { ProductReviews } from "@/components/product/product-reviews";
import { RelatedProducts } from "@/components/product/related-products";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { generateProductSeo } from "@/config/seo";

export const dynamic = "force-dynamic";

const getProductBySlug = cache(async (slug: string) => {
  await connectDB();
  return Product.findOne({ slug, status: "active" }).lean() as Promise<any>;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found | KashmirStag" };
  return generateProductSeo({
    name: product.title,
    description: product.description,
    images: product.images,
    slug: product.slug,
  });
}

function RelatedProductsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-7 w-48 rounded bg-surface-secondary" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2.5">
            <div className="aspect-square rounded-lg bg-surface-secondary border border-border" />
            <div className="h-4 w-3/4 rounded bg-surface-secondary" />
            <div className="h-4 w-1/3 rounded bg-surface-secondary" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const productDoc = await getProductBySlug(slug);
  if (!productDoc) notFound();

  const [categoryDoc, variantsDocs] = await Promise.all([
    productDoc.categoryId
      ? (Category.findById(productDoc.categoryId).select("name slug").lean() as Promise<any>)
      : Promise.resolve(null),
    ProductVariant.find({
      productId: productDoc._id,
      isActive: true,
    }).lean() as Promise<any[]>,
  ]);

  const product = JSON.parse(
    JSON.stringify({
      ...productDoc,
      _id: productDoc._id.toString(),
      categoryId: productDoc.categoryId ? productDoc.categoryId.toString() : null,
      collectionIds: Array.isArray(productDoc.collectionIds)
        ? productDoc.collectionIds.map((id: any) => id.toString())
        : [],
      category: categoryDoc ? { ...categoryDoc, _id: categoryDoc._id.toString() } : null,
    })
  );

  const variants = JSON.parse(
    JSON.stringify(
      variantsDocs.map((v) => ({
        ...v,
        _id: v._id.toString(),
        productId: v.productId ? v.productId.toString() : "",
        product: v.productId ? v.productId.toString() : "",
      }))
    )
  );

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ];
  if (product.category) {
    breadcrumbItems.push({ label: product.category.name, href: `/category/${product.category.slug}` });
  }
  breadcrumbItems.push({ label: product.title, href: `/product/${product.slug}` });

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images && product.images.length > 0 ? product.images : undefined,
    brand: {
      "@type": "Brand",
      name: "KashmirStag",
    },
    offers: {
      "@type": "Offer",
      price: (product.basePrice / 100).toFixed(2),
      priceCurrency: "INR",
      availability: variants.some((v: any) => (v.availableQty || 0) > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${process.env.NEXT_PUBLIC_APP_URL || "https://kashmirstag.com"}/product/${product.slug}`,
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
    <div className="container mx-auto px-4 py-8">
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

      {product.categoryId && (
        <Suspense fallback={<RelatedProductsSkeleton />}>
          <RelatedProducts productId={product._id} categoryId={product.categoryId.toString()} />
        </Suspense>
      )}
    </div>
  );
}
