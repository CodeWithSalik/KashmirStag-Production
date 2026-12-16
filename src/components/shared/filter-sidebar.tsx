"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { cn } from "@/lib/utils";
import { startNavigationProgress } from "@/lib/nav-progress";

interface FilterSidebarProps {
  categories: { id: string; name: string; slug: string }[];
}

export function FilterSidebar({ categories }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const createQueryString = useCallback(
    (name: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      params.delete("page");
      return params.toString();
    },
    [searchParams]
  );

  const currentCategory = searchParams.get("category");
  const inStock = searchParams.get("inStock") === "true";

  const toggleFilter = (name: string, value: string | null) => {
    const qs = createQueryString(name, value);
    startNavigationProgress();
    router.push(qs ? `?${qs}` : "?", { scroll: false });
  };

  const clearFilters = () => {
    startNavigationProgress();
    router.push("?", { scroll: false });
  };

  return (
    <div className="w-full lg:w-64 shrink-0">
      <div className="flex items-center justify-between lg:hidden mb-4">
        <span className="text-sm font-semibold text-text">Refine Selection</span>
        <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)}>
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{isOpen ? "Hide Filters" : "Filters"}</span>
        </Button>
      </div>

      <div className={`space-y-6 ${isOpen ? "block animate-handoff" : "hidden"} lg:block`}>
        <div className="flex justify-between items-center pb-2.5 border-b border-border">
          <h3 className="font-semibold text-sm text-text uppercase tracking-wider">Filters</h3>
          {(currentCategory || inStock) && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-brand-700 hover:text-brand-800 transition-colors whitespace-nowrap"
            >
              Reset All
            </button>
          )}
        </div>

        <div className="space-y-2">
          <h4 className="font-medium text-xs uppercase tracking-wider text-text-tertiary mb-2">Categories</h4>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => toggleFilter("category", null)}
              className={cn(
                "w-full flex items-center justify-between gap-2 -mx-2 px-2.5 py-2 rounded-lg text-sm text-left transition-colors duration-75",
                !currentCategory
                  ? "bg-brand-50 text-brand-800 font-semibold"
                  : "text-text-secondary hover:bg-surface-secondary hover:text-text"
              )}
            >
              <span className="truncate">All Categories</span>
              {!currentCategory && <Check className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={2.25} />}
            </button>
            {categories.map((cat) => {
              const selected = currentCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleFilter("category", selected ? null : cat.slug)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 -mx-2 px-2.5 py-2 rounded-lg text-sm text-left transition-colors duration-75",
                    selected
                      ? "bg-brand-50 text-brand-800 font-semibold"
                      : "text-text-secondary hover:bg-surface-secondary hover:text-text"
                  )}
                >
                  <span className="truncate">{cat.name}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-brand-700 shrink-0" strokeWidth={2.25} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="font-medium text-sm text-text">Ready to Ship</h4>
              <p className="text-xs text-text-secondary">Show in-stock pieces only</p>
            </div>
            <ToggleSwitch
              checked={inStock}
              onChange={(next) => toggleFilter("inStock", next ? "true" : null)}
              ariaLabel="Show in stock items only"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
