"use client";

import { useState } from "react";
import { Check, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { ProductVariant } from "@/types/product";
import { cn } from "@/lib/utils";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant | null;
  onVariantChange: (variant: ProductVariant) => void;
}

function isLightHex(hex?: string): boolean {
  if (!hex) return true;
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 165;
}

export function VariantSelector({
  variants,
  selectedVariant,
  onVariantChange,
}: VariantSelectorProps) {
  const colors = Array.from(
    new Map(
      variants
        .filter((v) => v.color)
        .map((v) => [v.color, { color: v.color, colorHex: v.colorHex }])
    ).values()
  );
  const sizes = Array.from(new Set(variants.filter((v) => v.size).map((v) => v.size)));

  const [selectedColor, setSelectedColor] = useState<string | null>(
    selectedVariant?.color || colors[0]?.color || null
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    selectedVariant?.size || sizes[0] || null
  );

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    const matchingVariants = variants.filter((v) => v.color === color);
    const newVariant =
      matchingVariants.find((v) => v.size === selectedSize && (v.availableQty ?? 0) > 0) ||
      matchingVariants.find((v) => v.size === selectedSize) ||
      matchingVariants.find((v) => (v.availableQty ?? 0) > 0) ||
      matchingVariants[0];

    if (newVariant) {
      if (newVariant.size !== selectedSize) setSelectedSize(newVariant.size || null);
      onVariantChange(newVariant);
    }
  };

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    const matchingVariants = variants.filter((v) => v.size === size);
    const newVariant =
      matchingVariants.find((v) => v.color === selectedColor && (v.availableQty ?? 0) > 0) ||
      matchingVariants.find((v) => v.color === selectedColor) ||
      matchingVariants.find((v) => (v.availableQty ?? 0) > 0) ||
      matchingVariants[0];

    if (newVariant) {
      if (newVariant.color !== selectedColor) setSelectedColor(newVariant.color || null);
      onVariantChange(newVariant);
    }
  };

  const qty = selectedVariant?.availableQty ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {colors.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-text">
              Color: <span className="font-semibold text-brand-800">{selectedColor}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colors.map((c) => {
              const isSelected = selectedColor === c.color;
              const light = isLightHex(c.colorHex);
              return (
                <button
                  key={c.color}
                  type="button"
                  onClick={() => handleColorChange(c.color!)}
                  aria-label={`Select color ${c.color}`}
                  aria-pressed={isSelected}
                  title={c.color}
                  className={cn(
                    "h-9 w-9 rounded-full border transition-all duration-100 relative flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2",
                    isSelected
                      ? "border-brand-700 ring-2 ring-brand-700 ring-offset-2 scale-105"
                      : "border-border-strong hover:border-text-secondary hover:scale-105"
                  )}
                  style={{ backgroundColor: c.colorHex || "#ccc" }}
                >
                  {isSelected && (
                    <Check
                      className={cn(
                        "w-4 h-4 animate-handoff",
                        light ? "text-text" : "text-white"
                      )}
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-text">
              Size: <span className="font-semibold text-brand-800">{selectedSize}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const isSelected = selectedSize === s;
              const isAvailable = variants.some(
                (v) => v.size === s && v.color === selectedColor && (v.availableQty ?? 0) > 0
              );

              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSizeChange(s!)}
                  disabled={!isAvailable}
                  aria-pressed={isSelected}
                  aria-label={`Select size ${s}`}
                  className={cn(
                    "inline-flex items-center justify-center gap-1.5 min-w-[3rem] min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border transition-all duration-100 whitespace-nowrap",
                    isSelected
                      ? "border-brand-700 bg-brand-50 text-brand-800 font-semibold ring-1 ring-brand-700 shadow-xs"
                      : isAvailable
                      ? "border-border bg-surface hover:border-brand-600 hover:text-brand-700 text-text active:scale-95"
                      : "border-border/60 bg-surface-secondary text-text-tertiary cursor-not-allowed line-through opacity-50"
                  )}
                >
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  )}
                  <span>{s}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedVariant && (
        <div className="flex items-center gap-2 text-xs font-medium pt-0.5">
          {qty <= 0 ? (
            <span className="inline-flex items-center gap-1.5 text-crimson-600 bg-crimson-50 border border-crimson-100 px-2.5 py-1 rounded-md">
              <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>Out of Stock — Choose another option</span>
            </span>
          ) : qty <= 5 ? (
            <span className="inline-flex items-center gap-1.5 text-crimson-700 bg-crimson-50 border border-crimson-100 px-2.5 py-1 rounded-md">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-crimson-600" strokeWidth={2} />
              <span>Low stock: Only {qty} left in this size</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>In Stock &amp; Ready to Dispatch</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
