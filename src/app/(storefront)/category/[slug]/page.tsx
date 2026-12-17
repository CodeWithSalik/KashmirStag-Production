import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { CategoryTabPills } from "@/components/shared/category-tab-pills";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getActiveCatalogSlugs, getCachedCategoryPageData } from "@/lib/catalog-cache";
import { generateCategorySeo, resolveAbsoluteUrl } from "@/config/seo";
import { APP_URL } from "@/config/constants";

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const { categorySlugs } = await getActiveCatalogSlugs();
    return categorySlugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedCategoryPageData(slug);
  if (!data) return { title: "Category Not Found" };
  return generateCategorySeo({
    name: data.category.name,
    description: data.category.description,
    slug: data.category.slug,
    image: data.category.image || data.products[0]?.image,
    productCount: data.products.length,
    seo: data.category.seo,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCachedCategoryPageData(slug);
  if (!data) notFound();

  const { category, allCategories, products } = data;

  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description || `Shop ${category.name} at Kashmir Stag`,
    url: `${APP_URL}/category/${category.slug}`,
    ...(category.image || products[0]?.image
      ? { image: resolveAbsoluteUrl(category.image || products[0]?.image) }
      : {}),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${APP_URL}/product/${p.slug}`,
        name: p.title,
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          { label: category.name, href: `/category/${category.slug}` },
        ]}
        className="mb-6"
      />

      <CategoryTabPills categories={allCategories} activeSlug={category.slug} basePath="/category" />

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2 text-text">{category.name}</h1>
        {category.description && <p className="text-text-secondary prose-readable">{category.description}</p>}
      </div>

      <ProductGrid products={products} />

      <section className="mt-14 pt-10 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-text">
            Selecting {category.name} at Kashmir Stag
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Our {category.name} assortment brings together thoughtfully finished winter essentials crafted for warmth,
            clean drape, and distinctive Kashmiri detailing. Click into any piece to compare variant colorways, verify
            exact size availability, and read fabric notes tailored to the silhouette.
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Whether you are building an everyday cold-weather wardrobe or choosing a giftable heritage weave, every
            order is dispatched directly from Kupwara, Jammu &amp; Kashmir with secure packaging, courier tracking, and
            GST invoice documentation.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-2.5 text-sm">
          <h3 className="font-serif font-bold text-text text-base">Shopping Assistance</h3>
          <p className="text-text-secondary leading-relaxed">
            Need help with measurements, fabric care, or delivery timelines for {category.name}?
          </p>
          <div className="flex flex-col gap-2 pt-1 font-medium">
            <Link href="/journal" className="text-brand-700 hover:text-brand-800 underline underline-offset-4">
              Craft &amp; Care Guides &rarr;
            </Link>
            <Link href="/returns" className="text-brand-700 hover:text-brand-800 underline underline-offset-4">
              7-Day Return &amp; Exchange Policy &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
