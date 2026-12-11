"use client";

import { useMemo, useState } from "react";
import { Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { ProductGallery } from "./product-gallery";
import { StarRating } from "@/components/ui/star-rating";
import { Price } from "@/components/ui/price";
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
          <h1 className="text-3xl font-bold text-text mb-2">{product.title}</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <StarRating rating={product.avgRating || 0} />
              <span className="text-sm text-text-secondary">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-baseline gap-3">
          <Price amount={activePrice} className="text-2xl font-bold text-brand-700" />
          {activeCompareAtPrice && activeCompareAtPrice > activePrice && (
            <Price
              amount={activeCompareAtPrice}
              className="text-lg text-text-secondary line-through"
            />
          )}
        </div>

        <div className="prose prose-sm text-text-secondary whitespace-pre-line">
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
