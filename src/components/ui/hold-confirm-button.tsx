'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface HoldConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  label?: string;
  holdingLabel?: string;
  disabled?: boolean;
  isLoading?: boolean;
  holdDurationMs?: number;
  className?: string;
}

/**
 * Press-and-hold safety trigger for destructive actions.
 * Fills cleanly during hold and drains back smoothly if released before completion.
 */
export function HoldConfirmButton({
  onConfirm,
  label = 'Hold to Delete',
  holdingLabel = 'Keep Holding...',
  disabled = false,
  isLoading = false,
  holdDurationMs = 900,
  className,
}: HoldConfirmButtonProps) {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const firedRef = useRef(false);

  const stopHold = () => {
    setIsHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!firedRef.current) {
      setProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = () => {
    if (disabled || isLoading || firedRef.current) return;
    setIsHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / holdDurationMs) * 100);
      setProgress(pct);
      if (pct >= 100) {
        firedRef.current = true;
        setIsHolding(false);
        Promise.resolve(onConfirm()).finally(() => {
          firedRef.current = false;
          setProgress(0);
        });
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <button
      type="button"
      disabled={disabled || isLoading}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') stopHold();
      }}
      className={cn(
        'relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-crimson-600/40 bg-crimson-50 text-crimson-700 font-semibold text-xs sm:text-sm whitespace-nowrap select-none cursor-pointer transition-colors hover:bg-crimson-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      aria-label={`${label}. Press and hold to confirm destructive action.`}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-y-0 left-0 bg-crimson-600 pointer-events-none',
          isHolding ? 'transition-none' : 'transition-[width] duration-200 ease-out'
        )}
        style={{ width: `${isLoading ? 100 : progress}%` }}
      />
      <span
        className={cn(
          'relative z-10 inline-flex items-center gap-1.5 transition-colors duration-150',
          progress > 48 || isLoading ? 'text-white' : 'text-crimson-700'
        )}
      >
        <Trash2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
        <span>{isLoading ? 'Deleting...' : isHolding ? holdingLabel : label}</span>
      </span>
    </button>
  );
}
