"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/providers/cart-provider";
import { useToast } from "@/providers/toast-provider";
import { VariantSelector } from "@/components/product/variant-selector";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, ArrowRight, Zap } from "lucide-react";
import { startNavigationProgress } from "@/lib/nav-progress";
import { trackAddToCart } from "@/lib/analytics";

export function AddToCartButton({
  product,
  variants,
  selectedVariant: controlledVariant,
  onVariantChange,
}: {
  product: any;
  variants: any[];
  selectedVariant?: any;
  onVariantChange?: (variant: any) => void;
}) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [internalVariant, setInternalVariant] = useState<any>(variants[0] || null);
  const selectedVariant = controlledVariant !== undefined ? controlledVariant : internalVariant;

  const handleVariantChange = (variant: any) => {
    setInternalVariant(variant);
    onVariantChange?.(variant);
  };
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    if (!selectedVariant?._id) {
      toast("Please select a color and size option", "error");
      return;
    }
    setAdding(true);
    try {
      await addItem(selectedVariant._id, product._id, quantity);
      trackAddToCart({
        id: product._id,
        title: product.title,
        pricePaise: selectedVariant.price ?? product.basePrice,
        quantity,
        category: product.category?.name,
        variant: selectedVariant.color || selectedVariant.size,
      });
      setAdded(true);
      toast("Item added to your bag", "success");
      setTimeout(() => setAdded(false), 3500);
    } catch (err: any) {
      toast(err.message || "Unable to add item to bag. Please try again.", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedVariant?._id) {
      toast("Please select a color and size option", "error");
      return;
    }
    setBuyingNow(true);
    try {
      await addItem(selectedVariant._id, product._id, quantity);
      trackAddToCart({
        id: product._id,
        title: product.title,
        pricePaise: selectedVariant.price ?? product.basePrice,
        quantity,
        category: product.category?.name,
        variant: selectedVariant.color || selectedVariant.size,
      });
      startNavigationProgress();
      router.push("/checkout");
    } catch (err: any) {
      toast(err.message || "Unable to start express checkout", "error");
      setBuyingNow(false);
    }
  };

  const maxQty = selectedVariant ? (selectedVariant.availableQty ?? 10) : variants.length > 0 ? 10 : 0;
  const isOutOfStock = variants.length === 0 || maxQty <= 0;

  return (
    <div className="flex flex-col gap-5">
      {variants.length > 0 && (
        <VariantSelector
          variants={variants}
          selectedVariant={selectedVariant}
          onVariantChange={handleVariantChange}
        />
      )}

      {/* Sticky mobile bottom thumb bar keeping Buy Now + Add to Bag in consistent spot */}
      <div className="sticky bottom-0 z-30 -mx-4 px-4 py-3 bg-surface/95 backdrop-blur-sm border-t border-border sm:static sm:mx-0 sm:px-0 sm:py-0 sm:bg-transparent sm:backdrop-blur-none sm:border-0 flex flex-col gap-2.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          <div className="flex items-center rounded-lg border border-border bg-surface-secondary/60 p-1 w-full sm:w-36 justify-between shadow-xs">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-9 h-9 flex items-center justify-center rounded-md text-text-secondary hover:text-text hover:bg-surface transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              disabled={quantity <= 1 || isOutOfStock || adding || buyingNow}
              type="button"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-sm font-semibold text-text select-none tabular-nums">{quantity}</span>
            <button
              onClick={() => setQuantity(Math.min(maxQty, quantity + 1))}
              className="w-9 h-9 flex items-center justify-center rounded-md text-text-secondary hover:text-text hover:bg-surface transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
              disabled={quantity >= maxQty || isOutOfStock || adding || buyingNow}
              type="button"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <Button
            onClick={handleBuyNow}
            isLoading={buyingNow}
            loadingLabel="Opening Checkout..."
            magnetic
            disabled={isOutOfStock || adding}
            className="flex-1 min-h-[48px]"
            size="lg"
          >
            <Zap className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{isOutOfStock ? "Out of Stock" : "Buy Now"}</span>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleAdd}
            isLoading={adding}
            loadingLabel="Adding..."
            isConfirmed={added}
            confirmedLabel="Added to Bag"
            disabled={isOutOfStock || buyingNow}
            className="flex-1 min-h-[44px]"
            size="lg"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{isOutOfStock ? "Unavailable" : "Add to Bag"}</span>
          </Button>

          {added && (
            <Link
              href="/cart"
              className="inline-flex items-center justify-center gap-1.5 px-5 min-h-[44px] text-sm font-semibold rounded-lg border border-brand-700 text-brand-800 bg-brand-50 hover:bg-brand-100 whitespace-nowrap transition-colors shadow-xs animate-handoff"
            >
              <span>View Bag</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          )}
        </div>

        {isOutOfStock && (
          <p className="text-xs text-text-secondary text-center sm:text-left">
            This option is currently sold out. Select another color or size above to order.
          </p>
        )}
      </div>
    </div>
  );
}
