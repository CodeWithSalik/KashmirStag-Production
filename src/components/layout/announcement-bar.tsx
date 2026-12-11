'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Sparkles } from 'lucide-react';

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
    <div className="bg-brand-700 text-white border-b border-gold-500/30 text-[12px] sm:text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center">
        <span className="inline-flex items-center gap-1.5 font-medium text-surface">
          <Sparkles className="w-3.5 h-3.5 text-gold-300 shrink-0" strokeWidth={1.75} />
          <span>
            Season&rsquo;s Finest Drop is Live &mdash;{' '}
            <strong className="text-gold-200 font-semibold">Enjoy 30% Off</strong> + Free Shipping on Prepaid Orders Over ₹999.
          </span>
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 rounded bg-white/10 hover:bg-white/20 border border-gold-400/50 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-gold-200 transition-colors cursor-pointer"
          aria-label="Copy coupon code KASHMIR30"
        >
          <span>KASHMIR30</span>
          {copied ? (
            <Check className="w-3 h-3 text-emerald-300" strokeWidth={2} />
          ) : (
            <Copy className="w-3 h-3" strokeWidth={1.75} />
          )}
        </button>
        <Link
          href="/shop"
          className="hidden sm:inline-flex font-semibold text-gold-300 hover:text-gold-200 underline underline-offset-4 transition-colors"
        >
          Claim the Offer &rarr;
        </Link>
      </div>
    </div>
  );
}
