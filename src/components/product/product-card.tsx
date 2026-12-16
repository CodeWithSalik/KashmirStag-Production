'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Price } from '@/components/ui/price';
import { StarRating } from '@/components/ui/star-rating';

export type ProductCardType = {
  id: string;
  title: string;
  slug: string;
  image: string;
  secondaryImage?: string;
  basePrice: number;
  compareAtPrice?: number;
  avgRating: number;
  reviewCount: number;
  categoryName?: string;
};

export function ProductCard({ product }: { product: ProductCardType }) {
  const [imgSrc, setImgSrc] = useState<string>(product.image || '/images/placeholder.svg');
  const [secondaryError, setSecondaryError] = useState(false);
  const [showSecondary, setShowSecondary] = useState(false);

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > product.basePrice);
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.basePrice) / product.compareAtPrice!) * 100)
    : 0;

  const hasSecondary = Boolean(
    showSecondary && product.secondaryImage && product.secondaryImage !== product.image && !secondaryError
  );

  return (
    <Link
      href={`/product/${product.slug}`}
      onMouseEnter={() => setShowSecondary(true)}
      onFocus={() => setShowSecondary(true)}
      className="group isolate flex flex-col gap-3 rounded-xl p-2 -m-2 transition-colors duration-150 hover:bg-surface-card"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-surface-secondary border border-border group-hover:border-brand-700/35 transition-colors duration-150">
        <Image
          src={imgSrc}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          onError={() => setImgSrc('/images/placeholder.svg')}
        />
        {hasSecondary && (
          <Image
            src={product.secondaryImage!}
            alt={`${product.title} alternate view`}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100"
            onError={() => setSecondaryError(true)}
          />
        )}
        {hasDiscount && (
          <span className="absolute left-2.5 top-2.5 z-10 bg-crimson-600 text-white text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded shadow-crimson-tint tabular-nums">
            FLAT {discountPercent}% OFF
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        {product.categoryName && (
          <span className="text-[11px] uppercase tracking-wider font-semibold text-text-tertiary">
            {product.categoryName}
          </span>
        )}
        <h3 className="text-sm sm:text-[15px] font-semibold text-text line-clamp-2 group-hover:text-brand-700 transition-colors leading-snug">
          {product.title}
        </h3>
        <div className="flex items-center gap-1.5 mt-0.5">
          <StarRating rating={product.avgRating} size="sm" readonly />
          <span className="text-xs text-text-tertiary tabular-nums">({product.reviewCount})</span>
        </div>
        <div className="mt-1">
          <Price amount={product.basePrice} compareAt={product.compareAtPrice} size="sm" />
        </div>
      </div>
    </Link>
  );
}
