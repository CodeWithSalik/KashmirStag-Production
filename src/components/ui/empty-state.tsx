import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface EmptyStateSuggestion {
  label: string;
  href: string;
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  suggestions?: EmptyStateSuggestion[];
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  suggestions,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-10 text-center rounded-xl border border-dashed border-border bg-surface-secondary/70',
        className
      )}
      {...props}
    >
      {icon && (
        <div className="mb-4 text-text-tertiary">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-text mb-2">
        {title}
      </h3>
      <p className="text-sm text-text-secondary prose-readable mb-6">
        {description}
      </p>
      {suggestions && suggestions.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-medium text-text-tertiary mr-1">Suggested:</span>
          {suggestions.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-surface border border-border hover:border-brand-700 hover:text-brand-700 text-xs font-medium text-text transition-colors shadow-xs whitespace-nowrap"
            >
              {s.label}
            </Link>
          ))}
        </div>
      )}
      {action && (
        <div>{action}</div>
      )}
    </div>
  );
}
