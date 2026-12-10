import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '../../lib/utils';
import { selectCartCount, useCartStore } from '../../store/cart-store';

export interface NavItem {
  label: string;
  to: string;
  match: (pathname: string, search: string) => boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Discover',
    to: '/',
    match: (p) => p === '/',
  },
  {
    label: 'New Arrivals',
    to: '/collections?sort=featured',
    match: (p, s) =>
      p === '/collections' && s.includes('featured') && !s.includes('category='),
  },
  {
    label: 'Clothing',
    to: '/collections?category=Shirts',
    match: (p, s) => p === '/collections' && s.includes('category='),
  },
  {
    label: 'Collections',
    to: '/collections',
    match: (p, s) =>
      p === '/collections' && !s.includes('featured') && !s.includes('category='),
  },
  {
    label: 'Our Story',
    to: '/story',
    match: (p) => p === '/story',
  },
];

interface HeaderProps {
  mode?: 'glass' | 'editorial';
}

export const Header: React.FC<HeaderProps> = ({ mode = 'editorial' }) => {
  const location = useLocation();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const count = selectCartCount(items);
  const [scrolledPastShowroom, setScrolledPastShowroom] = useState(false);

  useEffect(() => {
    if (mode !== 'glass') return;
    const onScroll = () => {
      const threshold = Math.max(420, window.innerHeight - 96);
      setScrolledPastShowroom(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mode]);

  if (mode === 'glass') {
    return (
      <header className="fixed top-4 left-0 right-0 z-40 px-4 flex items-center justify-center pointer-events-none">
        <nav
          aria-label="Primary Showroom Navigation"
          className={cn(
            'pointer-events-auto rounded-full px-2 py-1.5 flex items-center gap-1 max-w-[calc(100vw-24px)] overflow-x-auto no-scrollbar transition-colors duration-300',
            scrolledPastShowroom ? 'maison-glass-dark' : 'maison-glass'
          )}
        >
          <Link
            to="/"
            className="font-serif text-sm md:text-base font-semibold tracking-[0.22em] text-white px-3.5 py-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white rounded-full"
          >
            MAISON
          </Link>
          <span className="h-4 w-px bg-white/30 shrink-0 hidden sm:block" aria-hidden="true" />
          <div className="flex items-center gap-0.5 sm:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.match(location.pathname, location.search);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={cn(
                    'relative px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white',
                    active ? 'text-[#171310]' : 'text-white/90 hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="showroom-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-[#F5F1EA]/92 backdrop-blur-md border-b border-[#211B18]/10">
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="font-serif text-xl md:text-2xl font-semibold tracking-[0.22em] text-[#171310] whitespace-nowrap shrink-0"
        >
          MAISON
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#211B18]/75"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(location.pathname, location.search);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={cn(
                  'relative py-1 transition-colors whitespace-nowrap shrink-0',
                  active
                    ? 'text-[#171310] font-semibold'
                    : 'hover:text-[#171310]'
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#211B18]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">Bag ({count})</span>
          </button>
        </div>
      </div>

      {/* Compact mobile horizontal nav row */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden flex items-center gap-4 px-5 pb-3 overflow-x-auto no-scrollbar text-xs font-medium text-[#211B18]/75"
      >
        {NAV_ITEMS.map((item) => {
          const active = item.match(location.pathname, location.search);
          return (
            <Link
              key={item.label}
              to={item.to}
              className={cn(
                'whitespace-nowrap shrink-0 pb-1 transition-colors',
                active
                  ? 'text-[#171310] border-b border-[#211B18] font-semibold'
                  : 'hover:text-[#171310]'
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
};
