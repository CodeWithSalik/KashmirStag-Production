import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'brand';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-surface-secondary text-text-secondary border border-border',
    success: 'bg-brand-50 text-brand-800 border border-brand-200',
    warning: 'bg-warning-light text-warning border border-warning/30',
    error: 'bg-crimson-600 text-white',
    info: 'bg-brand-50 text-brand-700 border border-brand-200',
    brand: 'bg-brand-700 text-white',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-0.5 text-xs',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full font-medium transition-colors',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
