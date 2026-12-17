"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_PROGRESS_EVENT } from "@/lib/nav-progress";

export function NavigationProgress() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const visibleRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const failSafeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUrlRef = useRef("");

  const clearTimers = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (failSafeRef.current) clearTimeout(failSafeRef.current);
    if (hideRef.current) clearTimeout(hideRef.current);
    timerRef.current = null;
    failSafeRef.current = null;
    hideRef.current = null;
  }, []);

  const finishProgress = useCallback(() => {
    clearTimers();
    if (!visibleRef.current) return;
    setProgress(100);
    hideRef.current = setTimeout(() => {
      visibleRef.current = false;
      setVisible(false);
      setProgress(0);
    }, 220);
  }, [clearTimers]);

  const startProgress = useCallback(() => {
    clearTimers();
    visibleRef.current = true;
    setVisible(true);
    setProgress(14);
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return Math.min(90, prev + Math.max(1.8, (92 - prev) * 0.14));
      });
    }, 120);
    failSafeRef.current = setTimeout(() => {
      finishProgress();
    }, 12000);
  }, [clearTimers, finishProgress]);

  useEffect(() => {
    const qs = typeof window !== "undefined" ? window.location.search : "";
    currentUrlRef.current = `${pathname}${qs}`;
    if (visibleRef.current) {
      finishProgress();
    }
  }, [pathname, finishProgress]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      try {
        const nextUrl = new URL(href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = `${window.location.pathname}${window.location.search}`;
        const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
        if (nextFull === currentFull) return;
        startProgress();
      } catch {
        // Ignore invalid URLs
      }
    };

    const handleCustomEvent = (e: Event) => {
      const custom = e as CustomEvent<{ type?: string }>;
      if (custom.detail?.type === "stop") {
        finishProgress();
      } else {
        startProgress();
      }
    };

    const handlePopState = () => {
      startProgress();
    };

    // Safely observe programmatic router.push navigations and finish bar on URL commit
    const origPushState = window.history.pushState.bind(window.history);
    const origReplaceState = window.history.replaceState.bind(window.history);

    window.history.pushState = function (
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) {
      const res = origPushState(data, unused, url);
      if (url) {
        try {
          const nextUrl = new URL(url.toString(), window.location.origin);
          const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
          if (nextUrl.origin === window.location.origin && nextFull !== currentUrlRef.current) {
            currentUrlRef.current = nextFull;
            if (visibleRef.current) finishProgress();
            else startProgress();
          }
        } catch {
          // Ignore malformed history URL
        }
      }
      return res;
    };

    window.history.replaceState = function (
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) {
      const res = origReplaceState(data, unused, url);
      if (url) {
        try {
          const nextUrl = new URL(url.toString(), window.location.origin);
          const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
          if (nextUrl.origin === window.location.origin && nextFull !== currentUrlRef.current) {
            currentUrlRef.current = nextFull;
            if (visibleRef.current) finishProgress();
          }
        } catch {
          // Ignore malformed history URL
        }
      }
      return res;
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener(NAV_PROGRESS_EVENT, handleCustomEvent);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener(NAV_PROGRESS_EVENT, handleCustomEvent);
      window.history.pushState = origPushState;
      window.history.replaceState = origReplaceState;
      clearTimers();
    };
  }, [startProgress, finishProgress, clearTimers]);

  return (
    <div
      role="progressbar"
      aria-label="Page loading progress"
      aria-hidden={!visible}
      aria-valuenow={visible ? Math.round(progress) : undefined}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`fixed top-0 left-0 right-0 z-[120] h-[3.5px] pointer-events-none transition-opacity duration-200 ${
        visible ? "opacity-100 bg-surface/90 shadow-xs" : "opacity-0"
      }`}
    >
      <div
        className="h-full bg-gradient-to-r from-crimson-700 via-crimson-600 to-crimson-500 transition-[width] duration-150 ease-out shadow-[0_0_8px_rgba(158,27,36,0.45)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
