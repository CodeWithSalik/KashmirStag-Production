'use client';

import React, { forwardRef, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Spinner } from './spinner';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isConfirmed?: boolean;
  confirmedLabel?: string;
  loadingLabel?: string;
  magnetic?: boolean;
  fullWidth?: boolean;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isConfirmed = false,
      confirmedLabel,
      loadingLabel = 'Working...',
      magnetic = false,
      disabled = false,
      fullWidth = false,
      asChild = false,
      children,
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef<HTMLButtonElement | null>(null);
    const [magOffset, setMagOffset] = useState({ x: 0, y: 0 });

    const setMergedRef = (el: HTMLButtonElement | null) => {
      innerRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };

    const handlePointerMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseMove?.(e);
      if (!magnetic || disabled || isLoading || !innerRef.current) return;
      if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
      const rect = innerRef.current.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
      setMagOffset({ x: dx, y: dy });
    };

    const handlePointerLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(e);
      if (magnetic) setMagOffset({ x: 0, y: 0 });
    };

    const activeVariant = isConfirmed ? 'success' : variant;

    const baseStyles =
      'inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap transition-[transform,background-color,border-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.98]';

    const variants = {
      primary: 'bg-brand-700 text-white hover:bg-brand-800 active:bg-brand-900 shadow-brand-tint',
      secondary: 'bg-surface-secondary text-text border border-border hover:bg-surface-tertiary active:bg-surface-200',
      outline: 'border border-border text-text bg-surface hover:bg-surface-secondary hover:border-brand-300 active:bg-surface-tertiary',
      ghost: 'text-text-secondary hover:text-text hover:bg-surface-secondary active:bg-surface-tertiary',
      danger: 'bg-error text-white hover:bg-crimson-700 active:bg-crimson-700 shadow-crimson-tint',
      success: 'bg-success text-white shadow-brand-tint animate-pulse-confirm',
    };

    const sizes = {
      sm: 'min-h-[36px] px-3 text-xs gap-1.5',
      md: 'min-h-[44px] px-4 py-2 text-sm gap-2',
      lg: 'min-h-[48px] px-6 text-base gap-2.5',
    };

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<any>;
      return React.cloneElement(child, {
        ref: setMergedRef,
        className: cn(
          baseStyles,
          variants[activeVariant],
          sizes[size],
          fullWidth && 'w-full',
          child.props?.className,
          className
        ),
        disabled: isLoading || disabled,
        ...props,
      } as any);
    }

    return (
      <button
        ref={setMergedRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        style={
          magnetic && (magOffset.x !== 0 || magOffset.y !== 0)
            ? { transform: `translate3d(${magOffset.x.toFixed(1)}px, ${magOffset.y.toFixed(1)}px, 0)` }
            : undefined
        }
        className={cn(
          baseStyles,
          variants[activeVariant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        disabled={isLoading || disabled}
        {...props}
      >
        {isLoading ? (
          <span className="inline-flex items-center gap-2 animate-handoff">
            <Spinner size="sm" />
            <span>{loadingLabel}</span>
          </span>
        ) : isConfirmed ? (
          <span className="inline-flex items-center gap-1.5 animate-handoff">
            <Check className="w-4 h-4 shrink-0" strokeWidth={2.25} />
            <span>{confirmedLabel || children}</span>
          </span>
        ) : (
          <span
            className="inline-flex items-center justify-center gap-2"
            style={
              magnetic && (magOffset.x !== 0 || magOffset.y !== 0)
                ? { transform: `translate3d(${(magOffset.x * 0.45).toFixed(1)}px, ${(magOffset.y * 0.45).toFixed(1)}px, 0)` }
                : undefined
            }
          >
            {children}
          </span>
        )}
      </button>
    );
  }
);
Button.displayName = 'Button';
