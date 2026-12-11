import Link from 'next/link';
import Image from 'next/image';
import { connectDB } from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { Breadcrumb } from '@/components/ui/breadcrumb';

export const revalidate = 60;

export const metadata = {
  title: 'Categories | KashmirStag',
  description: 'Browse all categories of premium clothing and lifestyle products from KashmirStag.',
};

export default async function CategoriesPage() {
  await connectDB();
  const categories = await Category.find({ isActive: { $ne: false } })
    .select('name slug description image sortOrder')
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
    countAggregations.map((item: any) => [item._id?.toString(), item.count])
  );

  const categoriesWithCount = categories.map((cat: any) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0,
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
        ]}
        className="mb-6"
      />

      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-600">Curated Heritage</span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text mt-1 mb-3">Shop by Category</h1>
        <p className="text-text-secondary">
          Explore our exclusive collections handcrafted and selected for comfort, style, and quality.
        </p>
      </div>

      {categoriesWithCount.length === 0 ? (
        <div className="text-center py-16 text-text-secondary">
          No categories found. Check back soon!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoriesWithCount.map((cat: any) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group relative flex flex-col justify-end aspect-[4/5] sm:aspect-auto sm:h-80 overflow-hidden rounded-2xl bg-surface-secondary p-6 border border-border transition-all duration-200 hover:shadow-elevated hover:border-brand-700/60"
            >
              {cat.image ? (
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-brand-900/50 to-surface-secondary" />
              )}
              <div className="hero-scrim absolute inset-0 z-10" />
              <div className="relative z-20 text-white">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-gold-300">
                  {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                </span>
                <h2 className="font-serif text-2xl font-bold mt-1 text-white group-hover:text-gold-200 transition-colors">
                  {cat.name}
                </h2>
                {cat.description && (
                  <p className="text-sm text-surface-200 mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-gold-300 mt-3 group-hover:translate-x-1 transition-transform">
                  Explore the Collection &rarr;
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
