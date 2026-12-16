import { Metadata } from "next";
import { ProductGrid } from "@/components/product/product-grid";
import { FilterSidebar } from "@/components/shared/filter-sidebar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { connectDB } from "@/lib/db";
import Product from '@/models/Product';
import { getCachedActiveCategories } from '@/lib/catalog-cache';
import { ProductCardType } from "@/components/product/product-card";
import { generateStaticPageSeo } from "@/config/seo";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = generateStaticPageSeo({
  title: "Search Products",
  description: "Search authentic Kashmiri suits, shawls, velvet co-ords, and winter knitwear at Kashmir Stag.",
  path: "/search",
  noIndex: true,
});

export default async function SearchPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ q?: string }> 
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || "";
  await connectDB();

  const [productsDocs, categories] = await Promise.all([
    query.trim()
      ? (async () => {
          const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const searchRegex = new RegExp(escaped, "i");
          return Product.find({
            status: 'active',
            $or: [
              { title: searchRegex },
              { description: searchRegex },
              { tags: { $in: [searchRegex] } }
            ]
          })
            .select('title slug images basePrice compareAtPrice avgRating reviewCount categoryId')
            .limit(48)
            .lean() as Promise<any[]>;
        })()
      : Promise.resolve([]),
    getCachedActiveCategories(),
  ]);

  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

  const products: ProductCardType[] = productsDocs.map(doc => ({
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    image: doc.images?.[0] || "",
    secondaryImage: doc.images?.[1],
    basePrice: doc.basePrice,
    compareAtPrice: doc.compareAtPrice,
    avgRating: doc.avgRating || 0,
    reviewCount: doc.reviewCount || 0,
    categoryName: doc.categoryId ? categoryNameMap.get(doc.categoryId.toString()) : undefined
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Search", href: "/search" }]} className="mb-6" />
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text">
          {query ? `Search results for "${query}"` : "Search Products"}
        </h1>
        <p className="text-text-secondary mt-2">{products.length} results found</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 shrink-0">
          <FilterSidebar categories={categories} />
        </aside>
        <div className="flex-1">
          <ProductGrid
            products={products}
            emptyTitle={query ? `No matches for "${query}"` : "Explore Kashmir Stag"}
            emptyMessage={
              query
                ? "Try a shorter term or jump straight into one of our signature categories below."
                : "Type a garment or craft name above, or pick a category below to start browsing."
            }
          />
        </div>
      </div>
    </div>
  );
}
