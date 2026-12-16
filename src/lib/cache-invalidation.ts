import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Safely invalidates Next.js Data Cache tags and storefront ISR paths after
 * catalog, inventory, category, collection, or coupon changes.
 * Swallows runtime errors when executed outside a Next.js request context (e.g. CLI scripts).
 */
export function invalidateCatalogCache(options?: {
  productSlug?: string;
  categorySlug?: string;
  collectionSlug?: string;
}) {
  try {
    revalidateTag('catalog');
    if (options?.productSlug) {
      revalidateTag(`product:${options.productSlug}`);
      revalidatePath(`/product/${options.productSlug}`);
    }
    if (options?.categorySlug) {
      revalidateTag(`category:${options.categorySlug}`);
      revalidatePath(`/category/${options.categorySlug}`);
    }
    if (options?.collectionSlug) {
      revalidateTag(`collection:${options.collectionSlug}`);
      revalidatePath(`/collection/${options.collectionSlug}`);
    }
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/categories');
    revalidatePath('/sitemap.xml');
  } catch {
    // No-op when executed in standalone Node/CLI scripts
  }
}
