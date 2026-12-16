import { ProductCard, ProductCardType } from './product-card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, EmptyStateSuggestion } from '@/components/ui/empty-state';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface ProductGridProps {
  products: ProductCardType[];
  loading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  suggestions?: EmptyStateSuggestion[];
}

const DEFAULT_SUGGESTIONS: EmptyStateSuggestion[] = [
  { label: 'Embroidered Suits', href: '/category/kashmiri-embroidered-suits' },
  { label: 'Kani & Sozni Shawls', href: '/category/kashmiri-kani-sozni-shawls' },
  { label: 'Pherans & Co-ord Sets', href: '/category/kashmiri-pherans-kurtis' },
  { label: 'Stoles & Wraps', href: '/category/kashmiri-stoles-wraps' },
];

export function ProductGrid({
  products,
  loading = false,
  emptyTitle = 'No matching styles found',
  emptyMessage = 'Try clearing active filters or jump straight into one of our signature categories.',
  suggestions = DEFAULT_SUGGESTIONS,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 md:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/5] w-full rounded-xl" />
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (!products.length) {
    return (
      <EmptyState
        icon={<ShoppingBag className="w-8 h-8 opacity-60" strokeWidth={1.5} />}
        title={emptyTitle}
        description={emptyMessage}
        suggestions={suggestions}
        action={
          <Link href="/shop">
            <Button variant="outline" size="sm">
              Browse All Products
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:gap-6 md:grid-cols-3 lg:grid-cols-4 animate-handoff">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
