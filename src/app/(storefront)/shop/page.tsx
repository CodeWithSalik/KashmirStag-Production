import { Metadata } from "next";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { FilterSidebar } from "@/components/shared/filter-sidebar";
import { SortDropdown } from "@/components/shared/sort-dropdown";
import { CategoryTabPills } from "@/components/shared/category-tab-pills";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Pagination } from "@/components/ui/pagination";
import { getCachedShopProducts } from "@/lib/catalog-cache";
import { generateStaticPageSeo, CORE_SEO_KEYWORDS } from "@/config/seo";
import { APP_URL } from "@/config/constants";

export const revalidate = 60;

export const metadata: Metadata = generateStaticPageSeo({
  title: "Shop All Kashmiri Suits, Velvet Co-ords & Heritage Shawls",
  description:
    "Browse the complete Kashmir Stag collection: velvet co-ord sets, Aari & Tilla embroidered suits, Kani & Sozni shawls, pherans, stoles, and winter knitwear.",
  path: "/shop",
  keywords: CORE_SEO_KEYWORDS,
});

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await searchParams;
  const page = typeof resolvedParams.page === "string" ? Math.max(1, parseInt(resolvedParams.page) || 1) : 1;
  const limit = 12;
  const categorySlug = typeof resolvedParams.category === "string" ? resolvedParams.category : null;
  const inStockOnly = resolvedParams.inStock === "true";
  const sort = typeof resolvedParams.sort === "string" ? resolvedParams.sort : "newest";

  const { products, totalDocs, categories, totalPages } = await getCachedShopProducts({
    categorySlug,
    inStockOnly,
    sort,
    page,
    limit,
  });

  const shopJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Shop All Products | Kashmir Stag",
    url: `${APP_URL}/shop`,
    numberOfItems: totalDocs,
    mainEntity: {
      "@type": "ItemList",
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(shopJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
        ]}
        className="mb-6"
      />

      <Suspense fallback={null}>
        <CategoryTabPills categories={categories} activeSlug={categorySlug} />
      </Suspense>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <FilterSidebar categories={categories} />
        </aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-serif text-2xl font-bold text-text">All Products ({totalDocs})</h1>
            <SortDropdown />
          </div>

          <ProductGrid products={products} />

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <Pagination currentPage={page} totalPages={totalPages} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
