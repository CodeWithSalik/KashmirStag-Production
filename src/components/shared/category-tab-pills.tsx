'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { startNavigationProgress } from '@/lib/nav-progress';

interface CategoryTab {
  slug: string;
  label: string;
}

export function CategoryTabPills({
  categories,
  activeSlug,
  basePath = '/shop',
}: {
  categories: { id: string; name: string; slug: string }[];
  activeSlug?: string | null;
  basePath?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs: CategoryTab[] = [
    { slug: '', label: 'All Styles' },
    ...categories.map((c) => ({ slug: c.slug, label: c.name })),
  ];

  const currentSlug = activeSlug ?? searchParams.get('category') ?? '';
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  useEffect(() => {
    const activeEl = pillRefs.current[currentSlug];
    const parentEl = containerRef.current;
    if (activeEl && parentEl) {
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
      });
    }
  }, [currentSlug, categories.length]);

  const handleSelect = (slug: string) => {
    startNavigationProgress();
    if (basePath !== '/shop') {
      router.push(slug ? `/category/${slug}` : '/shop');
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    if (slug) params.set('category', slug);
    else params.delete('category');
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `/shop?${qs}` : '/shop', { scroll: false });
  };

  return (
    <div className="mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto overscroll-x-contain scrollbar-hide">
      <div
        ref={containerRef}
        role="tablist"
        aria-label="Filter by category"
        className="relative inline-flex items-center gap-1 p-1 rounded-xl bg-surface-secondary border border-border min-w-max"
      >
        {indicator.width > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-lg bg-surface border border-border shadow-card transition-[transform,width] duration-200 ease-out pointer-events-none"
            style={{
              width: `${indicator.width}px`,
              transform: `translate3d(${indicator.left - 4}px, 0, 0)`,
            }}
          />
        )}
        {tabs.map((tab) => {
          const isActive = currentSlug === tab.slug;
          return (
            <button
              key={tab.slug || 'all'}
              ref={(el) => {
                pillRefs.current[tab.slug] = el;
              }}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => handleSelect(tab.slug)}
              className={cn(
                'relative z-10 min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors duration-100',
                isActive ? 'text-brand-700 font-semibold' : 'text-text-secondary hover:text-text'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
