"use client";

import { useEffect, useMemo, useState } from "react";
import { Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { trackViewItem } from "@/lib/analytics";
import { ProductGallery } from "./product-gallery";
import { StarRating } from "@/components/ui/star-rating";
import { Price } from "@/components/ui/price";
import { WishlistHeartButton } from "@/components/ui/wishlist-heart-button";
import { AddToCartButton } from "@/app/(storefront)/product/[slug]/add-to-cart-button";

interface ProductDetailShowcaseProps {
  product: any;
  variants: any[];
}

export function ProductDetailShowcase({
  product,
  variants,
}: ProductDetailShowcaseProps) {
  const galleryImages = useMemo(() => {
    const merged: string[] = [];
    const seen = new Set<string>();
    for (const img of product.images || []) {
      if (img && !seen.has(img)) {
        seen.add(img);
        merged.push(img);
      }
    }
    for (const v of variants || []) {
      if (v.image && !seen.has(v.image)) {
        seen.add(v.image);
        merged.push(v.image);
      }
    }
    return merged;
  }, [product.images, variants]);

  const [selectedVariant, setSelectedVariant] = useState<any>(variants?.[0] || null);
  const [selectedImage, setSelectedImage] = useState<string | null>(
    variants?.[0]?.image || galleryImages[0] || null
  );

  useEffect(() => {
    if (!product?._id) return;
    trackViewItem({
      id: product._id,
      title: product.title,
      pricePaise: variants?.[0]?.price ?? product.basePrice,
      category: product.category?.name,
      variant: variants?.[0]?.color || variants?.[0]?.size,
    });
    // Track initial item view once per product page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product._id]);

  const handleVariantChange = (variant: any) => {
    setSelectedVariant(variant);
    if (variant?.image) {
      setSelectedImage(variant.image);
      return;
    }
    if (variant?.color) {
      const siblingWithImage = variants.find((v) => v.color === variant.color && v.image);
      if (siblingWithImage?.image) {
        setSelectedImage(siblingWithImage.image);
      }
    }
  };

  const activePrice =
    typeof selectedVariant?.price === "number" && selectedVariant.price > 0
      ? selectedVariant.price
      : product.basePrice;
  const activeCompareAtPrice =
    typeof selectedVariant?.compareAtPrice === "number" && selectedVariant.compareAtPrice > activePrice
      ? selectedVariant.compareAtPrice
      : product.compareAtPrice;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
      <ProductGallery
        images={galleryImages}
        title={product.title}
        selectedImage={selectedImage}
        onSelectImage={setSelectedImage}
      />

      <div className="flex flex-col gap-6">
        <div>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {product.category?.name && (
                <span className="inline-block text-xs font-semibold uppercase tracking-widest text-brand-700 mb-1.5">
                  {product.category.name}
                </span>
              )}
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-text mb-2.5 leading-tight">
                {product.title}
              </h1>
            </div>
            <WishlistHeartButton
              productId={product._id}
              productTitle={product.title}
              size="md"
              className="shrink-0 mt-1"
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <StarRating rating={product.avgRating || 0} size="sm" readonly />
              <span className="text-sm text-text-secondary tabular-nums">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Price amount={activePrice} compareAt={activeCompareAtPrice} size="lg" />
          <p className="text-xs font-medium text-brand-700 bg-brand-50 border border-brand-200/70 rounded-lg px-3 py-2 inline-flex items-center gap-1.5">
            <span>
              Extra <strong className="text-crimson-600">30% OFF</strong> at checkout with code{' '}
              <strong className="code-token">KASHMIR30</strong> (orders ₹999+)
            </span>
          </p>
        </div>

        <div className="text-sm text-text-secondary prose-readable whitespace-pre-line">
          {product.description}
        </div>

        <AddToCartButton
          product={product}
          variants={variants}
          selectedVariant={selectedVariant}
          onVariantChange={handleVariantChange}
        />

        <div className="border-t border-border pt-6 mt-6 space-y-3 bg-surface-secondary/50 p-4 rounded-xl border border-border">
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <Truck className="w-4 h-4 text-brand-700 shrink-0" />
            <span>
              <strong className="text-text">Free Express Shipping</strong> on all orders above ₹999
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <RotateCcw className="w-4 h-4 text-brand-700 shrink-0" />
            <span>
              <strong className="text-text">7-Day Easy Returns</strong> — full refund or exchange
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0" />
            <span>
              <strong className="text-text">Authentic Guarantee</strong> — master-crafted Kashmiri quality
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
