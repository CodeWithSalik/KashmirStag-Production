import React from 'react';
import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
}

export function BrandMark({ className, size = 'md', tone = 'dark' }: BrandMarkProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-9 h-9',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={cn(iconSizes[size], 'shrink-0')}
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#0F3D2E"
          stroke={tone === 'light' ? '#FAF8F4' : '#0A2B20'}
          strokeWidth="2.5"
        />
        <path
          d="M32 50V33M32 34C25.5 34 21 29.5 19.5 23.5C18.5 19.5 16.5 16.5 13 14.5M19.5 23.5C17 22 14.5 22 12 23M22.5 28.5C21.5 25 22 21 24.5 17.5M32 34C38.5 34 43 29.5 44.5 23.5C45.5 19.5 47.5 16.5 51 14.5M44.5 23.5C47 22 49.5 22 52 23M41.5 28.5C42.5 25 42 21 39.5 17.5"
          stroke="#FAF8F4"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M27.5 36.5L32 42.5L36.5 36.5L32 32.5L27.5 36.5Z" fill="#9E1B24" />
        <circle cx="32" cy="14" r="2.2" fill="#FAF8F4" />
      </svg>
      <span
        className={cn(
          'font-serif font-bold tracking-tight leading-none whitespace-nowrap',
          textSizes[size],
          tone === 'light' ? 'text-white' : 'text-text'
        )}
      >
        Kashmir <span className={tone === 'light' ? 'text-brand-200' : 'text-brand-700'}>Stag</span>
      </span>
    </span>
  );
}
