import { Suspense } from "react";
import { Metadata } from "next";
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

      <Suspense fallback={null}>
        <CategoryTabPills categories={allCategories} activeSlug={category.slug} basePath="/category" />
      </Suspense>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2 text-text">{category.name}</h1>
        {category.description && <p className="text-text-secondary prose-readable">{category.description}</p>}
      </div>

      <ProductGrid products={products} />
    </div>
  );
}
