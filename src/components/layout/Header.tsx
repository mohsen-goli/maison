import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { isDialogActive } from '../../hooks/useDialogA11y';
import { cn } from '../../lib/utils';
import { selectCartCount, useCartStore } from '../../store/cart-store';
import { SearchModal } from '../products/SearchModal';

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
    label: 'Shirts',
    to: '/collections?category=Shirts',
    match: (p, s) =>
      p === '/collections' && new URLSearchParams(s).get('category') === 'Shirts',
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
  const reducedMotion = useReducedMotion();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const count = selectCartCount(items);
  const [scrolledPastShowroom, setScrolledPastShowroom] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeNavItem =
    NAV_ITEMS.find((item) => item.match(location.pathname, location.search)) ??
    NAV_ITEMS[0];

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchOpen) {
          setSearchOpen(false);
        } else if (!isDialogActive()) {
          setMobileMenuOpen(false);
          setSearchOpen(true);
        }
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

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
      <>
        <header className="fixed top-3 sm:top-4 left-0 right-0 z-40 px-2.5 sm:px-4 flex flex-col items-center pointer-events-none">
          <div className="pointer-events-auto flex items-center justify-between md:justify-center gap-1.5 sm:gap-2 w-full md:w-auto max-w-[calc(100vw-16px)]">
            <div
              className={cn(
                'rounded-full px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-center gap-1 min-w-0 transition-colors duration-300',
                scrolledPastShowroom ? 'maison-glass-dark' : 'maison-glass'
              )}
            >
              <Link
                to="/"
                className="font-serif text-[13px] sm:text-sm md:text-base font-semibold tracking-[0.2em] sm:tracking-[0.22em] text-white px-2.5 sm:px-3.5 py-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white rounded-full"
              >
                MAISON
              </Link>
              <span className="h-4 w-px bg-white/30 shrink-0 hidden md:block" aria-hidden="true" />

              {/* Desktop inline navigation */}
              <nav
                aria-label="Primary Showroom Navigation"
                className="hidden md:flex items-center gap-1"
              >
                {NAV_ITEMS.map((item) => {
                  const active = item.match(location.pathname, location.search);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className={cn(
                        'relative px-3.5 py-1.5 rounded-full text-[13px] font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white',
                        active ? 'text-[#171310]' : 'text-white/90 hover:text-white'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="showroom-nav-pill"
                          transition={
                            reducedMotion
                              ? { duration: 0.01 }
                              : { type: 'spring', stiffness: 420, damping: 34 }
                          }
                          className="absolute inset-0 rounded-full bg-white shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile compact menu toggle (shows active section & opens full nav drawer) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-showroom-menu"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden inline-flex items-center gap-1.5 min-h-12 px-2.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium tracking-wide transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                <span className="truncate max-w-[82px]">{activeNavItem.label}</span>
                {mobileMenuOpen ? (
                  <X className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Menu className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => { if (!isDialogActive()) setSearchOpen(true); }}
                aria-label="Search collection"
                className={cn(
                  'shrink-0 h-12 w-12 rounded-full inline-flex items-center justify-center text-white transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-white',
                  scrolledPastShowroom ? 'maison-glass-dark hover:bg-[#171310]' : 'maison-glass hover:bg-white/25'
                )}
              >
                <Search className="w-3.5 h-3.5" />
              </button>

              {/* Persistent Shopping Bag Access across Hero & Scrolled Editorial Sections */}
              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open shopping bag (${count} items)`}
                className={cn(
                  'relative shrink-0 h-9 sm:h-10 min-h-12 px-3 sm:px-3.5 rounded-full inline-flex items-center gap-1.5 text-white text-xs font-medium tracking-wide transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-white',
                  scrolledPastShowroom ? 'maison-glass-dark hover:bg-[#171310]' : 'maison-glass hover:bg-white/25'
                )}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Bag</span>
                <span
                  className={cn(
                    'tabular-nums text-[10px] font-semibold',
                    count > 0
                      ? 'min-w-[17px] h-[17px] px-1 rounded-full bg-white text-[#171310] flex items-center justify-center'
                      : 'text-white/80'
                  )}
                >
                  {count}
                </span>
              </button>
            </div>
          </div>

          {/* Accessible Mobile Navigation Panel */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-showroom-menu"
                aria-label="Mobile Showroom Navigation"
                initial={reducedMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
                className="md:hidden pointer-events-auto mt-2 w-full max-w-[360px] rounded-2xl p-2 flex flex-col gap-1 shadow-xl maison-glass-dark"
              >
                {NAV_ITEMS.map((item) => {
                  const active = item.match(location.pathname, location.search);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'px-3.5 py-2.5 rounded-xl text-xs font-medium tracking-wide flex items-center justify-between transition-colors focus-visible:outline-2 focus-visible:outline-white',
                        active
                          ? 'bg-white text-[#171310] font-semibold'
                          : 'text-white/90 hover:bg-white/12 hover:text-white'
                      )}
                    >
                      <span>{item.label}</span>
                      {active && <span className="text-[10px] uppercase tracking-widest">Active</span>}
                    </Link>
                  );
                })}
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      </>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#F5F1EA]/92 backdrop-blur-md border-b border-[#211B18]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-5 md:px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-3 lg:gap-8">
          <Link
            to="/"
            className="font-serif text-xl md:text-2xl font-semibold tracking-[0.2em] lg:tracking-[0.22em] text-[#171310] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211B18] rounded-sm"
          >
            MAISON
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-4 lg:gap-7 text-[13px] lg:text-sm font-medium text-[#211B18]/75"
          >
            {NAV_ITEMS.map((item) => {
              const active = item.match(location.pathname, location.search);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={cn(
                    'relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211B18] rounded-sm',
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

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => { if (!isDialogActive()) setSearchOpen(true); }}
              aria-label="Search collection"
              className="w-12 h-12 lg:w-auto lg:min-h-12 lg:px-3.5 rounded-full border border-[#211B18]/18 bg-[#FAF9F6] text-[#171310] hover:border-[#211B18]/40 transition-colors inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping bag (${count} items)`}
              className="inline-flex items-center gap-2 min-h-12 px-3.5 sm:px-4 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({count})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-editorial-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-12 h-12 rounded-full border border-[#211B18]/20 bg-[#FAF9F6] flex items-center justify-center text-[#171310] hover:bg-[#211B18]/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Expandable Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-editorial-menu"
              aria-label="Mobile Navigation"
              initial={reducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
              className="md:hidden overflow-hidden border-t border-[#211B18]/10 bg-[#FAF9F6]"
            >
              <div className="px-4 py-3 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = item.match(location.pathname, location.search);
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'px-3 py-3 min-h-12 rounded-xl text-xs font-medium tracking-wide flex items-center justify-between transition-colors focus-visible:outline-2 focus-visible:outline-[#211B18]',
                        active
                          ? 'bg-[#211B18] text-[#FAF9F6] font-semibold'
                          : 'text-[#211B18]/85 hover:bg-[#211B18]/6 hover:text-[#171310]'
                      )}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
