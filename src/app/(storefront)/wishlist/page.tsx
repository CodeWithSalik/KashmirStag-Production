'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2, Heart } from 'lucide-react';
import { ProductCard } from '@/components/product/product-card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

interface WishlistProduct {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  basePrice: number;
  compareAtPrice?: number;
  avgRating: number;
  reviewCount: number;
}

export default function WishlistPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/wishlist');
      return;
    }
    if (user) {
      fetch('/api/wishlist')
        .then((res) => res.json())
        .then((data) => {
          setProducts(data.data || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleRemove = async (productId: string) => {
    setProducts((prev) => prev.filter((p) => p._id !== productId));
    await fetch(`/api/wishlist?productId=${productId}`, { method: 'DELETE' });
  };

  if (authLoading || loading) {
    return (
      <div className="container-page py-8">
        <Skeleton className="h-8 w-44 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/5] w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="font-serif text-3xl font-bold text-text mb-8">My Wishlist</h1>
      {products.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-8 h-8 opacity-60" strokeWidth={1.5} />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any suit, shawl, or pheran to save pieces you love for later."
          suggestions={[
            { label: 'Embroidered Suits', href: '/category/kashmiri-embroidered-suits' },
            { label: 'Kani & Sozni Shawls', href: '/category/kashmiri-kani-sozni-shawls' },
            { label: 'Pherans & Co-ord Sets', href: '/category/kashmiri-pherans-kurtis' },
          ]}
          action={
            <Link href="/shop">
              <Button size="sm">Browse All Products</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 animate-handoff">
          {products.map((product) => (
            <div key={product._id} className="relative group">
              <ProductCard
                product={{
                  id: product._id,
                  title: product.title,
                  slug: product.slug,
                  image: product.images?.[0] || '',
                  compareAtPrice: product.compareAtPrice,
                  basePrice: product.basePrice,
                  avgRating: product.avgRating,
                  reviewCount: product.reviewCount,
                }}
              />
              <button
                type="button"
                onClick={() => handleRemove(product._id)}
                className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center bg-surface/95 border border-border rounded-full shadow-card sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity text-text-secondary hover:text-crimson-600 hover:border-crimson-600/40"
                aria-label={`Remove ${product.title} from wishlist`}
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
