'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
  tone?: 'brand' | 'warning';
}

export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
  tone = 'brand',
}: ToggleSwitchProps) {
  const [stretching, setStretching] = useState(false);

  const handleToggle = () => {
    if (disabled) return;
    setStretching(true);
    onChange(!checked);
    setTimeout(() => setStretching(false), 180);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleToggle}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        checked
          ? tone === 'warning'
            ? 'bg-crimson-600'
            : 'bg-brand-700'
          : 'bg-surface-300'
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none inline-block h-5 rounded-full bg-white shadow-sm transition-all duration-150 ease-out',
          stretching ? 'w-6' : 'w-5',
          checked
            ? stretching
              ? 'translate-x-4'
              : 'translate-x-5'
            : 'translate-x-0'
        )}
      />
    </button>
  );
}
