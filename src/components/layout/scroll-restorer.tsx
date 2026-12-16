'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const STORAGE_KEY = 'ks_scroll_positions_v1';

export function ScrollRestorer() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentKeyRef = useRef('');
  const isPopNavRef = useRef(false);

  const fullKey = `${pathname}${searchParams?.toString() ? `?${searchParams.toString()}` : ''}`;

  useEffect(() => {
    const onPopState = () => {
      isPopNavRef.current = true;
    };

    const saveCurrentScroll = () => {
      const key = currentKeyRef.current;
      if (!key) return;
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        const map = raw ? JSON.parse(raw) : {};
        map[key] = window.scrollY;
        const keys = Object.keys(map);
        if (keys.length > 25) {
          delete map[keys[0]];
        }
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(map));
      } catch {
        // Ignore storage errors
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('pagehide', saveCurrentScroll);
    document.addEventListener('click', saveCurrentScroll, true);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pagehide', saveCurrentScroll);
      document.removeEventListener('click', saveCurrentScroll, true);
    };
  }, []);

  useEffect(() => {
    currentKeyRef.current = fullKey;
    if (!isPopNavRef.current) return;
    isPopNavRef.current = false;

    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const map = raw ? JSON.parse(raw) : {};
      const savedY = map[fullKey];
      if (typeof savedY === 'number' && savedY > 0) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, [fullKey]);

  return null;
}
