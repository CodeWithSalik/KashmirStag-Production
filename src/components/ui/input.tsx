'use client';

import React, { forwardRef } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  isValid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, isValid = false, required, id, 'aria-describedby': ariaDescribedBy, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    const messageId = `${inputId}-msg`;
    const hasMessage = Boolean(error || hint);

    return (
      <div className={cn('w-full flex flex-col gap-1.5', className)}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-text leading-snug">
            {label} {required && <span className="text-error" aria-hidden="true">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={hasMessage ? `${messageId}${ariaDescribedBy ? ` ${ariaDescribedBy}` : ''}` : ariaDescribedBy}
            className={cn(
              'flex h-11 w-full rounded-md border bg-surface px-3 py-2 text-base sm:text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
              error
                ? 'border-error pr-9 focus-visible:ring-error'
                : isValid
                ? 'border-success/70 pr-9 focus-visible:ring-success'
                : 'border-border'
            )}
            {...props}
          />
          {error && (
            <AlertCircle
              className="w-4 h-4 text-error absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
          {!error && isValid && (
            <CheckCircle2
              className="w-4 h-4 text-success absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none animate-handoff"
              strokeWidth={2}
              aria-hidden="true"
            />
          )}
        </div>
        {hint && !error && (
          <span id={messageId} className="text-xs font-normal text-text-secondary leading-relaxed">
            {hint}
          </span>
        )}
        {error && (
          <span id={messageId} role="alert" className="text-xs font-medium text-error leading-relaxed flex items-center gap-1">
            {error}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
