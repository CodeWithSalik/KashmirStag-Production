'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Tag } from 'lucide-react';

export function AnnouncementBar() {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText('KASHMIR30');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback noop if clipboard unavailable
    }
  };

  return (
    <div className="bg-surface-inverse text-surface border-b border-white/10 text-[12px] sm:text-xs py-2.5 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center">
        <span className="inline-flex items-center gap-2 font-medium text-surface">
          <Tag className="w-3.5 h-3.5 text-crimson-500 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>
            Season&rsquo;s Finest Drop is Live &mdash;{' '}
            <strong className="text-white font-semibold">Enjoy 30% Off</strong> + Free Shipping on Prepaid Orders Over ₹999
          </span>
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1.5 rounded bg-crimson-600 hover:bg-crimson-500 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-white transition-colors cursor-pointer"
          aria-label="Copy coupon code KASHMIR30"
        >
          <span>KASHMIR30</span>
          {copied ? (
            <Check className="w-3 h-3 text-white" strokeWidth={2.25} />
          ) : (
            <Copy className="w-3 h-3 text-white/90" strokeWidth={1.75} />
          )}
        </button>
        <Link
          href="/shop"
          className="hidden sm:inline-flex font-semibold text-surface-200 hover:text-white underline underline-offset-4 transition-colors"
        >
          Shop Collection &rarr;
        </Link>
      </div>
    </div>
  );
}
