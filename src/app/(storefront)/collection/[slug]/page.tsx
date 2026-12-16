import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getActiveCatalogSlugs, getCachedCollectionPageData } from "@/lib/catalog-cache";
import { generateCollectionSeo, resolveAbsoluteUrl } from "@/config/seo";
import { APP_URL } from "@/config/constants";

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const { collectionSlugs } = await getActiveCatalogSlugs();
    return collectionSlugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedCollectionPageData(slug);
  if (!data) return { title: "Collection Not Found" };
  return generateCollectionSeo({
    name: data.collection.name,
    description: data.collection.description,
    slug: data.collection.slug,
    image: data.collection.image || data.products[0]?.image,
    seo: data.collection.seo,
  });
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCachedCollectionPageData(slug);
  if (!data) notFound();

  const { collection, products } = data;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: collection.name,
    description: collection.description || `Browse ${collection.name} at Kashmir Stag`,
    url: `${APP_URL}/collection/${collection.slug}`,
    ...(collection.image || products[0]?.image
      ? { image: resolveAbsoluteUrl(collection.image || products[0]?.image) }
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Shop", href: "/shop" },
          { label: collection.name, href: `/collection/${collection.slug}` },
        ]}
        className="mb-6"
      />

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2 text-text">{collection.name}</h1>
        {collection.description && <p className="text-text-secondary prose-readable">{collection.description}</p>}
      </div>

      <ProductGrid products={products} />
    </div>
  );
}
