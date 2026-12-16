import { unstable_cache } from 'next/cache';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Collection from '@/models/Collection';
import Coupon from '@/models/Coupon';
import Product from '@/models/Product';
import ProductVariant from '@/models/ProductVariant';
import type { ProductCardType } from '@/components/product/product-card';

function toCard(doc: any, categoryNameMap?: Map<string, string>): ProductCardType {
  const catId = doc.categoryId ? String(doc.categoryId) : '';
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    image: doc.images?.[0] || '',
    secondaryImage: doc.images?.[1],
    basePrice: doc.basePrice,
    compareAtPrice: doc.compareAtPrice,
    avgRating: doc.avgRating || 0,
    reviewCount: doc.reviewCount || 0,
    categoryName: categoryNameMap ? categoryNameMap.get(catId) : doc.categoryId?.name,
  };
}

export const getCachedActiveCategories = unstable_cache(
  async () => {
    await connectDB();
    const docs = await Category.find({ isActive: { $ne: false } })
      .select('name slug description image sortOrder')
      .sort({ sortOrder: 1 })
      .lean();

    return docs.map((c: any) => ({
      id: String(c._id),
      name: c.name as string,
      slug: c.slug as string,
      description: (c.description as string) || '',
      image: (c.image as string) || '',
    }));
  },
  ['catalog-active-categories'],
  { revalidate: 120, tags: ['catalog'] }
);

export const getCachedCategoriesWithCount = unstable_cache(
  async () => {
    await connectDB();
    const categories = await Category.find({ isActive: { $ne: false } })
      .select('name slug description image sortOrder seo')
      .sort({ sortOrder: 1 })
      .lean();

    const categoryIds = categories.map((c: any) => c._id);
    const countAggregations = categoryIds.length
      ? await Product.aggregate([
          {
            $match: {
              status: 'active',
              $or: [{ categoryId: { $in: categoryIds } }, { category: { $in: categoryIds } }],
            },
          },
          {
            $group: {
              _id: { $ifNull: ['$categoryId', '$category'] },
              count: { $sum: 1 },
            },
          },
        ])
      : [];

    const countMap = new Map<string, number>(
      countAggregations.map((item: any) => [String(item._id), item.count])
    );

    return categories.map((cat: any) => ({
      id: String(cat._id),
      name: cat.name as string,
      slug: cat.slug as string,
      description: (cat.description as string) || '',
      image: (cat.image as string) || '',
      seo: cat.seo || null,
      productCount: countMap.get(String(cat._id)) || 0,
    }));
  },
  ['catalog-categories-with-count'],
  { revalidate: 120, tags: ['catalog'] }
);

export const getCachedHomeData = unstable_cache(
  async () => {
    await connectDB();

    const [categoriesDocs, collectionsDocs, activeCoupon, productsDocs, totalActiveProducts] = await Promise.all([
      Category.find({ isActive: { $ne: false } })
        .select('name slug description image sortOrder')
        .sort({ sortOrder: 1 })
        .lean(),
      Collection.find({ isActive: true })
        .select('name slug description image')
        .sort({ createdAt: -1 })
        .limit(2)
        .lean(),
      Coupon.findOne({ isActive: true, code: 'KASHMIR30' })
        .select('code type value minOrderAmount')
        .lean(),
      Product.find({ status: 'active', isVisible: true })
        .select('title slug images basePrice compareAtPrice avgRating reviewCount categoryId')
        .sort({ totalSold: -1, createdAt: -1 })
        .limit(8)
        .lean(),
      Product.countDocuments({ status: 'active', isVisible: true }),
    ]);

    const categoryNameMap = new Map<string, string>(
      categoriesDocs.map((c: any) => [String(c._id), c.name])
    );
    const categoryIds = categoriesDocs.map((c: any) => c._id);

    const countAggregations = categoryIds.length
      ? await Product.aggregate([
          {
            $match: {
              status: 'active',
              $or: [{ categoryId: { $in: categoryIds } }, { category: { $in: categoryIds } }],
            },
          },
          {
            $group: {
              _id: { $ifNull: ['$categoryId', '$category'] },
              count: { $sum: 1 },
            },
          },
        ])
      : [];

    const countMap = new Map<string, number>(
      countAggregations.map((item: any) => [String(item._id), item.count])
    );

    const categories = categoriesDocs.map((cat: any) => ({
      id: String(cat._id),
      name: cat.name as string,
      slug: cat.slug as string,
      description: (cat.description as string) || '',
      image: (cat.image as string) || '',
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    const featuredCollection = collectionsDocs[0]
      ? {
          id: String((collectionsDocs[0] as any)._id),
          name: (collectionsDocs[0] as any).name as string,
          slug: (collectionsDocs[0] as any).slug as string,
          description: ((collectionsDocs[0] as any).description as string) || '',
          image: ((collectionsDocs[0] as any).image as string) || '',
        }
      : null;

    const featuredProducts = productsDocs.map((doc: any) => toCard(doc, categoryNameMap));

    return {
      categories,
      featuredCollection,
      activeCoupon: activeCoupon
        ? {
            code: (activeCoupon as any).code as string,
            value: Number((activeCoupon as any).value || 30),
          }
        : null,
      featuredProducts,
      totalActiveProducts,
    };
  },
  ['catalog-home-data'],
  { revalidate: 120, tags: ['catalog'] }
);

export const getCachedShopProducts = unstable_cache(
  async (params: {
    categorySlug: string | null;
    inStockOnly: boolean;
    sort: string;
    page: number;
    limit: number;
  }) => {
    await connectDB();

    const categoriesDocs = (await Category.find({ $or: [{ isActive: true }, { status: 'active' }] })
      .select('name slug sortOrder')
      .sort({ sortOrder: 1 })
      .lean()) as any[];

    const categories = categoriesDocs.map((c) => ({
      id: String(c._id),
      name: c.name as string,
      slug: c.slug as string,
    }));
    const categoryNameMap = new Map<string, string>(categories.map((c) => [c.id, c.name]));

    const query: any = { status: 'active' };

    if (params.categorySlug) {
      const cat = categoriesDocs.find((c) => c.slug === params.categorySlug);
      if (cat) {
        query.$or = [{ categoryId: cat._id }, { category: cat._id }];
      }
    }

    if (params.inStockOnly) {
      const inStockProdIds = await ProductVariant.distinct('productId', {
        isActive: true,
        availableQty: { $gt: 0 },
      });
      query._id = { $in: inStockProdIds };
    }

    let sortObj: any = { createdAt: -1 };
    if (params.sort === 'price_asc') sortObj = { basePrice: 1 };
    else if (params.sort === 'price_desc') sortObj = { basePrice: -1 };
    else if (params.sort === 'popular') sortObj = { totalSold: -1, createdAt: -1 };
    else if (params.sort === 'rating') sortObj = { avgRating: -1, reviewCount: -1 };

    const safePage = Math.max(1, params.page || 1);

    const [productsDocs, totalDocs] = await Promise.all([
      Product.find(query)
        .select('title slug images basePrice compareAtPrice avgRating reviewCount categoryId')
        .sort(sortObj)
        .skip((safePage - 1) * params.limit)
        .limit(params.limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    return {
      products: productsDocs.map((doc: any) => toCard(doc, categoryNameMap)),
      totalDocs,
      categories,
      totalPages: Math.ceil(totalDocs / params.limit),
    };
  },
  ['catalog-shop-products'],
  { revalidate: 60, tags: ['catalog'] }
);

export const getCachedCategoryPageData = unstable_cache(
  async (slug: string) => {
    await connectDB();
    const [categoryDoc, allCategoriesDocs] = await Promise.all([
      Category.findOne({ slug }).select('name slug description image seo').lean() as Promise<any>,
      Category.find({ isActive: { $ne: false } }).select('name slug').sort({ sortOrder: 1 }).lean() as Promise<any[]>,
    ]);

    if (!categoryDoc) return null;

    const productsDocs = (await Product.find({
      $or: [{ categoryId: categoryDoc._id }, { category: categoryDoc._id }],
      status: 'active',
    })
      .select('title slug images basePrice compareAtPrice avgRating reviewCount')
      .sort({ totalSold: -1, createdAt: -1 })
      .lean()) as any[];

    return {
      category: {
        id: String(categoryDoc._id),
        name: categoryDoc.name as string,
        slug: categoryDoc.slug as string,
        description: (categoryDoc.description as string) || '',
        image: (categoryDoc.image as string) || '',
        seo: categoryDoc.seo || null,
      },
      allCategories: allCategoriesDocs.map((c) => ({
        id: String(c._id),
        name: c.name as string,
        slug: c.slug as string,
      })),
      products: productsDocs.map((doc) => ({
        id: String(doc._id),
        title: doc.title,
        slug: doc.slug,
        image: doc.images?.[0] || '',
        secondaryImage: doc.images?.[1],
        basePrice: doc.basePrice,
        compareAtPrice: doc.compareAtPrice,
        avgRating: doc.avgRating || 0,
        reviewCount: doc.reviewCount || 0,
        categoryName: categoryDoc.name as string,
      })),
    };
  },
  ['catalog-category-page'],
  { revalidate: 120, tags: ['catalog'] }
);

export const getCachedCollectionPageData = unstable_cache(
  async (slug: string) => {
    await connectDB();
    const collectionDoc = (await Collection.findOne({ slug, isActive: true })
      .select('name slug description image seo')
      .lean()) as any;
    if (!collectionDoc) return null;

    const productsDocs = (await Product.find({
      collectionIds: collectionDoc._id,
      status: 'active',
    })
      .select('title slug images basePrice compareAtPrice avgRating reviewCount')
      .sort({ totalSold: -1, createdAt: -1 })
      .lean()) as any[];

    return {
      collection: {
        id: String(collectionDoc._id),
        name: collectionDoc.name as string,
        slug: collectionDoc.slug as string,
        description: (collectionDoc.description as string) || '',
        image: (collectionDoc.image as string) || '',
        seo: collectionDoc.seo || null,
      },
      products: productsDocs.map((doc) => toCard(doc)),
    };
  },
  ['catalog-collection-page'],
  { revalidate: 120, tags: ['catalog'] }
);

export const getCachedProductPageData = unstable_cache(
  async (slug: string) => {
    await connectDB();
    const productDoc = (await Product.findOne({ slug, status: 'active' })
      .select('title slug description shortDescription images categoryId collectionIds tags basePrice compareAtPrice status isVisible seo avgRating reviewCount totalSold')
      .lean()) as any;

    if (!productDoc) return null;

    const [categoryDoc, variantsDocs, relatedDocs] = await Promise.all([
      productDoc.categoryId
        ? (Category.findById(productDoc.categoryId).select('name slug').lean() as Promise<any>)
        : Promise.resolve(null),
      ProductVariant.find({ productId: productDoc._id, isActive: true })
        .select('productId sku size color colorHex material price compareAtPrice availableQty image isActive')
        .lean() as Promise<any[]>,
      productDoc.categoryId
        ? (Product.find({
            $or: [{ categoryId: productDoc.categoryId }, { category: productDoc.categoryId }],
            _id: { $ne: productDoc._id },
            status: 'active',
          })
            .select('title slug images basePrice compareAtPrice avgRating reviewCount')
            .limit(4)
            .lean() as Promise<any[]>)
        : Promise.resolve([]),
    ]);

    return {
      product: {
        _id: String(productDoc._id),
        title: productDoc.title as string,
        slug: productDoc.slug as string,
        description: productDoc.description as string,
        shortDescription: productDoc.shortDescription || undefined,
        images: Array.isArray(productDoc.images) ? (productDoc.images as string[]) : [],
        categoryId: productDoc.categoryId ? String(productDoc.categoryId) : null,
        collectionIds: Array.isArray(productDoc.collectionIds)
          ? productDoc.collectionIds.map((id: any) => String(id))
          : [],
        tags: Array.isArray(productDoc.tags) ? (productDoc.tags as string[]) : [],
        basePrice: Number(productDoc.basePrice),
        compareAtPrice: productDoc.compareAtPrice ? Number(productDoc.compareAtPrice) : undefined,
        status: productDoc.status,
        isVisible: Boolean(productDoc.isVisible),
        seo: productDoc.seo || undefined,
        avgRating: Number(productDoc.avgRating || 0),
        reviewCount: Number(productDoc.reviewCount || 0),
        category: categoryDoc
          ? { _id: String(categoryDoc._id), name: categoryDoc.name as string, slug: categoryDoc.slug as string }
          : null,
      },
      variants: variantsDocs.map((v) => ({
        _id: String(v._id),
        productId: String(v.productId || productDoc._id),
        product: String(v.productId || productDoc._id),
        sku: v.sku as string,
        size: v.size || undefined,
        color: v.color || undefined,
        colorHex: v.colorHex || undefined,
        material: v.material || undefined,
        price: v.price !== undefined ? Number(v.price) : undefined,
        compareAtPrice: v.compareAtPrice !== undefined ? Number(v.compareAtPrice) : undefined,
        availableQty: Number(v.availableQty || 0),
        image: v.image || undefined,
        isActive: Boolean(v.isActive),
      })),
      relatedProducts: relatedDocs.map((doc) => toCard(doc)),
    };
  },
  ['catalog-product-page'],
  { revalidate: 120, tags: ['catalog'] }
);

export async function getActiveCatalogSlugs() {
  await connectDB();
  const [products, categories, collections] = await Promise.all([
    Product.find({ status: 'active', isVisible: true }, 'slug').lean(),
    Category.find({ isActive: { $ne: false } }, 'slug').lean(),
    Collection.find({ isActive: true }, 'slug').lean(),
  ]);

  return {
    productSlugs: products.map((p: any) => String(p.slug)),
    categorySlugs: categories.map((c: any) => String(c.slug)),
    collectionSlugs: collections.map((col: any) => String(col.slug)),
  };
}
