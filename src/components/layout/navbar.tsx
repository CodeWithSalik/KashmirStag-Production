'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, User, ShoppingBag, Menu } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { useCart } from '@/providers/cart-provider';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown';
import { BrandMark } from '@/components/ui/brand-mark';
import { SearchBar } from '@/components/shared/search-bar';
import { mainNavLinks } from '@/config/navigation';
import { MobileNav } from './mobile-nav';
import { cn } from '@/lib/utils';
import { startNavigationProgress } from '@/lib/nav-progress';

export function Navbar() {
  const { user, logout, isLoading } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const navigate = (href: string) => {
    startNavigationProgress();
    router.push(href);
  };

  const getAccountItems = () => {
    if (user) {
      const items: DropdownItem[] = [
        { label: 'My Account', onClick: () => navigate('/account') },
        { label: 'Orders', onClick: () => navigate('/account/orders') },
        { label: 'Wishlist', onClick: () => navigate('/wishlist') },
      ];

      if (user.role === 'admin' || user.role === 'manager') {
        items.push({ label: 'Admin Panel', onClick: () => navigate('/admin') });
      }

      items.push({ label: 'Logout', onClick: () => logout(), variant: 'danger' as const });
      return items;
    }

    return [
      { label: 'Sign In', onClick: () => navigate('/login') },
      { label: 'Create Account', onClick: () => navigate('/signup') },
    ];
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[60px] flex items-center justify-between">
          {/* Mobile Menu & Brand */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(true)}
              className="w-11 h-11 -ml-2 flex items-center justify-center text-text hover:bg-surface-secondary rounded-lg transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5 text-text" strokeWidth={1.75} />
            </button>
            <Link href="/" className="flex items-center py-1" aria-label="Kashmir Stag Home">
              <BrandMark size="sm" />
            </Link>
          </div>

          {/* Desktop Brand & Single-Row Nav */}
          <div className="hidden lg:flex items-center gap-9">
            <Link href="/" className="flex items-center" aria-label="Kashmir Stag Home">
              <BrandMark size="md" />
            </Link>
            <nav className="flex items-center gap-1" aria-label="Main Navigation">
              {mainNavLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'px-3.5 py-2 text-sm font-medium rounded-lg transition-colors duration-200',
                      isActive
                        ? 'text-brand-700 font-semibold bg-surface-secondary'
                        : 'text-text-secondary hover:text-brand-700 hover:bg-surface-secondary/70'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Actions (44px min tap targets on mobile) */}
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden md:flex items-center">
              <SearchBar expandable />
            </div>
            <Link
              href="/search"
              className="md:hidden w-11 h-11 flex items-center justify-center text-text-secondary hover:text-brand-700 hover:bg-surface-secondary rounded-lg transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" strokeWidth={1.75} />
            </Link>

            {isLoading ? (
              <div className="hidden sm:block h-9 w-20 bg-surface-secondary animate-pulse rounded-lg" />
            ) : user ? (
              <div className="hidden sm:block">
                <Dropdown
                  trigger={
                    <div className="flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 text-text hover:bg-surface-secondary rounded-lg transition-colors cursor-pointer border border-transparent hover:border-border">
                      <User className="w-4 h-4 text-brand-700" strokeWidth={1.75} />
                      <span className="text-xs font-semibold max-w-[120px] truncate">{user.name.split(' ')[0]}</span>
                    </div>
                  }
                  items={getAccountItems()}
                  align="right"
                />
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center min-h-[44px] px-3 text-xs font-semibold text-text-secondary hover:text-brand-700 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center min-h-[40px] px-4 text-xs font-semibold text-white bg-brand-700 hover:bg-brand-800 rounded-lg transition-colors shadow-xs"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <Link
              href="/cart"
              className="w-11 h-11 flex items-center justify-center text-text-secondary hover:text-brand-700 hover:bg-surface-secondary rounded-lg transition-colors relative"
              aria-label={`Shopping cart with ${itemCount} items`}
            >
              <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
              {itemCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-crimson-600 text-[10px] font-bold text-white tabular-nums shadow-xs">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        user={user}
        logout={logout}
      />
    </>
  );
}
