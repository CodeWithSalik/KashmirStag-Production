"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { formatPrice } from "@/lib/money";
import { cn } from "@/lib/utils";
import { startNavigationProgress } from "@/lib/nav-progress";

interface SearchBarProps {
  expandable?: boolean;
  className?: string;
}

export function SearchBar({ expandable = false, className }: SearchBarProps) {
  const [expanded, setExpanded] = useState(!expandable);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length >= 2) {
      setLoading(true);
      fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=5`)
        .then((res) => res.json())
        .then((data) => {
          setSuggestions(data.products || []);
          setIsOpen(true);
        })
        .catch(() => setSuggestions([]))
        .finally(() => setLoading(false));
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
        if (expandable && !query.trim()) {
          setExpanded(false);
        }
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        if (expandable) setExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [expandable, query]);

  const handleOpenExpand = () => {
    setExpanded(true);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      startNavigationProgress();
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      if (expandable) setExpanded(false);
    }
  };

  if (expandable && !expanded) {
    return (
      <button
        type="button"
        onClick={handleOpenExpand}
        className={cn(
          "w-11 h-11 flex items-center justify-center text-text-secondary hover:text-brand-700 hover:bg-surface-secondary rounded-lg transition-colors",
          className
        )}
        aria-label="Open product search"
      >
        <Search className="w-5 h-5" strokeWidth={1.75} />
      </button>
    );
  }

  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 top-[60px] z-40 bg-surface-inverse/25 transition-opacity animate-fade-in"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div
        className={cn(
          "relative z-50 transition-all duration-200 origin-right",
          expandable ? "w-64 sm:w-72 animate-menu-pop" : "w-full max-w-md",
          className
        )}
        ref={ref}
      >
        <form onSubmit={handleSubmit}>
          <div className="relative flex items-center">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              ref={inputRef}
              type="search"
              placeholder="Search shawls, suits, pherans..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-8 text-sm text-text placeholder:text-text-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 transition-colors"
              aria-expanded={isOpen}
              role="combobox"
              aria-controls="search-suggestions"
              aria-label="Search Kashmir Stag catalog"
            />
            {(query || expandable) && (
              <button
                type="button"
                onClick={() => {
                  if (query) {
                    setQuery("");
                    setSuggestions([]);
                    setIsOpen(false);
                    inputRef.current?.focus();
                  } else if (expandable) {
                    setExpanded(false);
                  }
                }}
                className="absolute right-2 p-1 rounded text-text-tertiary hover:text-text hover:bg-surface-secondary"
                aria-label={query ? "Clear search" : "Close search"}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {isOpen && (
          <div
            id="search-suggestions"
            className="absolute top-full right-0 mt-2 w-full sm:w-96 bg-surface rounded-xl shadow-overlay border border-border z-50 overflow-hidden animate-menu-pop origin-top"
          >
            {loading ? (
              <div className="p-3 space-y-2.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-12 rounded bg-surface-tertiary skeleton-shimmer shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-3/4 rounded bg-surface-tertiary skeleton-shimmer" />
                      <div className="h-3 w-1/3 rounded bg-surface-tertiary skeleton-shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            ) : suggestions.length > 0 ? (
              <ul className="py-1 divide-y divide-border/50">
                {suggestions.map((p) => (
                  <li key={p._id}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={() => {
                        setIsOpen(false);
                        setQuery("");
                        if (expandable) setExpanded(false);
                      }}
                      className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-surface-secondary transition-colors"
                    >
                      <div className="relative w-10 h-12 rounded-md overflow-hidden bg-surface-secondary border border-border shrink-0">
                        {p.images?.[0] && (
                          <Image src={p.images[0]} alt={p.title} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-text truncate">{p.title}</p>
                        {typeof p.basePrice === "number" && (
                          <p className="text-xs font-semibold text-brand-700 tabular-nums mt-0.5">
                            {formatPrice(p.basePrice)}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-brand-700 bg-surface-secondary/50 hover:bg-surface-secondary transition-colors"
                  >
                    View all results for &ldquo;{query.trim()}&rdquo; &rarr;
                  </button>
                </li>
              </ul>
            ) : (
              <div className="p-4 text-xs text-text-secondary">
                No direct matches for &ldquo;{query.trim()}&rdquo;. Try{" "}
                <Link href="/category/kashmiri-embroidered-suits" onClick={() => setIsOpen(false)} className="text-brand-700 font-semibold hover:underline">
                  Suits
                </Link>
                ,{" "}
                <Link href="/category/kashmiri-kani-sozni-shawls" onClick={() => setIsOpen(false)} className="text-brand-700 font-semibold hover:underline">
                  Kani Shawls
                </Link>
                , or{" "}
                <Link href="/category/kashmiri-pherans-kurtis" onClick={() => setIsOpen(false)} className="text-brand-700 font-semibold hover:underline">
                  Pherans
                </Link>
                .
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
