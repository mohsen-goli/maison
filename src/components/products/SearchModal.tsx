import React, {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CATALOG_FACETS, matchesSearchQuery } from '../../lib/catalog-filters';
import { formatPrice } from '../../lib/utils';
import type { GarmentCategory } from '../../types/product';
import { ProductImage } from './ProductImage';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_CATEGORIES: Array<'All' | GarmentCategory> = [
  'All',
  'T-Shirts',
  'Shirts',
  'Jackets',
  'Coats',
  'Trousers',
  'Footwear',
  'Accessories',
];

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const [query, setQuery] = useState('');
  const [scopedCategory, setScopedCategory] = useState<'All' | GarmentCategory>('All');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const deferredQuery = useDeferredValue(query);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useDialogA11y({
    isOpen,
    onClose,
    containerRef,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!isOpen) {
      setHighlightedIndex(-1);
    }
  }, [isOpen]);

  const matchingProducts = useMemo(() => {
    const base =
      scopedCategory === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === scopedCategory);

    if (!deferredQuery.trim()) {
      return base.filter((p) => p.featured).slice(0, 6);
    }
    return base.filter((p) => matchesSearchQuery(p, deferredQuery));
  }, [deferredQuery, scopedCategory]);

  const displayedResults = useMemo(
    () => matchingProducts.slice(0, 8),
    [matchingProducts]
  );

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [deferredQuery, scopedCategory]);

  const handleOpenCollections = (targetQuery = query, targetCat = scopedCategory) => {
    const params = new URLSearchParams();
    if (targetQuery.trim()) params.set('q', targetQuery.trim());
    if (targetCat !== 'All') params.set('category', targetCat);
    const qs = params.toString();
    onClose();
    navigate(qs ? `/collections?${qs}` : '/collections');
  };

  const handleReset = () => {
    setQuery('');
    setScopedCategory('All');
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      if (displayedResults.length === 0) return;
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < displayedResults.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      if (displayedResults.length === 0) return;
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : displayedResults.length - 1
      );
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && displayedResults[highlightedIndex]) {
        e.preventDefault();
        const chosen = displayedResults[highlightedIndex];
        onClose();
        navigate(`/product/${chosen.slug}`);
      } else if (query.trim() || scopedCategory !== 'All') {
        e.preventDefault();
        handleOpenCollections();
      }
    }
  };

  const hasActiveSearch = Boolean(query.trim()) || scopedCategory !== 'All';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 md:pt-16">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#171310]/60 backdrop-blur-xs"
          />

          <motion.div
            ref={containerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Search MAISON Collection"
            tabIndex={-1}
            initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl rounded-3xl bg-[#FAF9F6] text-[#211B18] shadow-2xl border border-[#211B18]/12 overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Search Input Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-[#211B18]/10 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#765D4B] shrink-0" aria-hidden="true" />
              <label htmlFor="global-maison-search" className="sr-only">
                Search garments, fabrics, colors, or categories
              </label>
              <input
                ref={inputRef}
                id="global-maison-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search garments, fabrics, colors, or sizes..."
                autoComplete="off"
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#171310] placeholder:text-[#211B18]/45 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="px-2.5 py-1 rounded-full text-xs font-medium text-[#765D4B] hover:text-[#171310] hover:bg-[#211B18]/6 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-9 h-9 rounded-full hover:bg-[#211B18]/8 flex items-center justify-center text-[#211B18] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Quick Scope */}
            <div className="px-4 sm:px-6 py-3 border-b border-[#211B18]/10 bg-[#F5F1EA]/65 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_CATEGORIES.filter((cat) =>
                CATALOG_FACETS.categories.includes(cat)
              ).map((cat) => {
                const active = scopedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setScopedCategory(cat)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                      active
                        ? 'bg-[#211B18] text-[#FAF9F6]'
                        : 'bg-[#FAF9F6] text-[#211B18]/75 hover:text-[#171310] border border-[#211B18]/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Live Results */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#765D4B]">
                <span className="uppercase tracking-[0.16em]">
                  {deferredQuery.trim()
                    ? 'Matching Pieces'
                    : scopedCategory === 'All'
                      ? 'Featured Archive'
                      : scopedCategory}
                </span>
                <span className="tabular-nums" aria-live="polite">
                  {matchingProducts.length}{' '}
                  {matchingProducts.length === 1 ? 'result' : 'results'}
                </span>
              </div>

              {displayedResults.length === 0 ? (
                <div className="py-10 text-center space-y-4">
                  <div className="space-y-1.5">
                    <p className="font-serif text-2xl text-[#171310]">
                      No garments match your search
                    </p>
                    <p className="text-sm text-[#211B18]/65 max-w-sm mx-auto">
                      Try searching by garment type, fabric such as Supima or cashmere,
                      or a colorway such as espresso or camel.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wide hover:bg-[#171310] transition-colors cursor-pointer"
                    >
                      Reset Search
                    </button>
                    <Link
                      to="/collections"
                      onClick={onClose}
                      className="px-4 py-2 rounded-full border border-[#211B18]/20 text-xs font-medium text-[#171310] hover:bg-[#211B18]/5 transition-colors"
                    >
                      View All {PRODUCTS.length} Pieces
                    </Link>
                  </div>
                </div>
              ) : (
                <ul role="listbox" aria-label="Matching garments" className="divide-y divide-[#211B18]/8">
                  {displayedResults.map((product, idx) => {
                    const highlighted = idx === highlightedIndex;
                    return (
                      <li key={product.id} role="option" aria-selected={highlighted}>
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={onClose}
                          className={`flex items-center gap-3.5 py-3 px-2.5 -mx-2.5 rounded-2xl transition-colors focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                            highlighted ? 'bg-[#F5F1EA]' : 'hover:bg-[#F5F1EA]/70'
                          }`}
                        >
                          <div className="w-12 h-16 rounded-xl bg-[#F5F1EA] border border-[#211B18]/10 overflow-hidden shrink-0">
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              silhouette={product.silhouette}
                              colorHex={product.primaryColorHex}
                              position={product.imagePosition}
                              scale={product.imageScale}
                              origin={product.imageOrigin}
                              sizes="64px"
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#765D4B] truncate">
                              {product.category} · {product.collection}
                            </p>
                            <p className="text-sm font-semibold text-[#171310] truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-[#211B18]/65 truncate">
                              {product.subtitle}
                            </p>
                          </div>

                          <div className="text-right shrink-0 space-y-0.5">
                            <p className="text-sm font-semibold tabular-nums text-[#171310]">
                              {formatPrice(product.price)}
                            </p>
                            <p className="text-[11px] text-[#211B18]/55">
                              {product.variants.length} shades
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-6 py-3.5 border-t border-[#211B18]/10 bg-[#F5F1EA] flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#211B18]/60 hidden sm:inline">
                Use ↑↓ to browse, Enter to open, or Esc to close
              </span>
              <div className="flex items-center gap-2 ml-auto">
                {hasActiveSearch && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2 rounded-full border border-[#211B18]/20 text-xs font-medium text-[#171310] hover:bg-[#211B18]/5 transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenCollections()}
                  className="px-4 py-2 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wide inline-flex items-center gap-1.5 hover:bg-[#171310] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {hasActiveSearch
                      ? `View all ${matchingProducts.length} in Collections`
                      : 'Explore Full Collection'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
