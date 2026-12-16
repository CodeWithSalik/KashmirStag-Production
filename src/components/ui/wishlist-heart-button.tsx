'use client';

import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { cn } from '@/lib/utils';

export interface WishlistHeartButtonProps {
  productId: string;
  productTitle?: string;
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

export function WishlistHeartButton({
  productId,
  productTitle,
  size = 'md',
  showLabel = false,
  className,
}: WishlistHeartButtonProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || !productId) return;
    let active = true;
    fetch('/api/wishlist')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !Array.isArray(json?.data)) return;
        const found = json.data.some((p: any) => String(p._id || p.id) === String(productId));
        setSaved(found);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, productId]);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast('Sign in to save pieces to your wishlist', 'info');
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (busy) return;
    const nextSaved = !saved;
    setSaved(nextSaved);
    setAnimating(true);
    setBusy(true);
    setTimeout(() => setAnimating(false), 440);

    try {
      const res = await fetch(
        nextSaved ? '/api/wishlist' : `/api/wishlist?productId=${encodeURIComponent(productId)}`,
        {
          method: nextSaved ? 'POST' : 'DELETE',
          headers: nextSaved ? { 'Content-Type': 'application/json' } : undefined,
          body: nextSaved ? JSON.stringify({ productId }) : undefined,
        }
      );
      if (!res.ok) throw new Error('Could not update wishlist');
      toast(
        nextSaved
          ? `${productTitle ? `${productTitle} saved` : 'Saved'} to Wishlist`
          : 'Removed from Wishlist',
        nextSaved ? 'success' : 'info'
      );
    } catch {
      setSaved(!nextSaved);
      toast('Unable to update wishlist right now', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 whitespace-nowrap',
        saved
          ? 'border-crimson-600/40 bg-crimson-50 text-crimson-600'
          : 'border-border bg-surface text-text-secondary hover:text-crimson-600 hover:border-crimson-600/40 hover:bg-surface-secondary',
        size === 'sm' ? 'min-h-[36px] px-2.5 text-xs' : 'min-h-[44px] px-3.5 text-sm font-medium',
        className
      )}
    >
      <Heart
        className={cn(
          'w-4 h-4 shrink-0 transition-transform',
          animating && 'animate-liquid-heart',
          saved ? 'fill-crimson-600 text-crimson-600' : 'fill-transparent'
        )}
        strokeWidth={1.75}
      />
      {showLabel && <span>{saved ? 'Saved' : 'Wishlist'}</span>}
    </button>
  );
}
