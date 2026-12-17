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

      <section className="mt-14 pt-10 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-text">
            About the {collection.name} Collection
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Curated in measured small batches by Kashmir Stag, the {collection.name} collection highlights winter
            garments and heritage textiles designed to balance warmth, visual richness, and enduring wearability. Every
            piece in this assortment is photographed in studio lighting so colorways, border embroidery, and woven
            textures remain true to the delivered garment.
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Switch between available color and size variants on any product page to inspect matching imagery and
            real-time stock. Orders across India ship with tracked courier dispatch and itemized GST tax invoicing, with
            dedicated assistance available if you need help comparing fits or fabric care before checkout.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-2.5 text-sm">
          <h3 className="font-serif font-bold text-text text-base">Craft &amp; Care Highlights</h3>
          <ul className="space-y-1.5 text-text-secondary list-disc pl-4">
            <li>Dry clean or gentle cold care recommended for embroidered velvet and woollen weaves.</li>
            <li>Store folded in breathable muslin away from direct sunlight and dampness.</li>
            <li>Prepaid online checkout and Cash on Delivery supported across serviceable PIN codes.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
