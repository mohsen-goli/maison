import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  Check,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductCard } from '../components/products/ProductCard';
import { SeoHead } from '../components/seo/SeoHead';
import { PRODUCTS } from '../data/products';
import { isDialogActive, useDialogA11y } from '../hooks/useDialogA11y';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { getCollectionsSeo, getSiteOrigin } from '../lib/seo';
import {
  CATALOG_FACETS,
  type CatalogFilterState,
  countActiveFilters,
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
  PRICE_BRACKETS,
  parseFiltersFromSearchParams,
  productMatchesColorFamily,
  serializeFiltersToSearchParams,
  type ProductCollectionName,
  type ProductStockStatus,
  type SortOption,
} from '../lib/catalog-filters';
import type { GarmentCategory, GarmentSize } from '../types/product';

function toggleArrayItem<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

interface FilterPanelProps {
  filters: CatalogFilterState;
  availableSizesForCategory: GarmentSize[];
  onToggleCollection: (col: ProductCollectionName) => void;
  onToggleSize: (size: GarmentSize) => void;
  onToggleColorFamily: (familyId: string) => void;
  onToggleAvailability: (status: ProductStockStatus) => void;
  onSetPriceRange: (min?: number, max?: number) => void;
  onResetAll: () => void;
  activeCount: number;
}

const FilterPanelContent: React.FC<FilterPanelProps> = ({
  filters,
  availableSizesForCategory,
  onToggleCollection,
  onToggleSize,
  onToggleColorFamily,
  onToggleAvailability,
  onSetPriceRange,
  onResetAll,
  activeCount,
}) => {
  const [minDraft, setMinDraft] = useState(
    filters.minPrice !== undefined ? String(filters.minPrice) : ''
  );
  const [maxDraft, setMaxDraft] = useState(
    filters.maxPrice !== undefined ? String(filters.maxPrice) : ''
  );

  useEffect(() => {
    setMinDraft(filters.minPrice !== undefined ? String(filters.minPrice) : '');
    setMaxDraft(filters.maxPrice !== undefined ? String(filters.maxPrice) : '');
  }, [filters.minPrice, filters.maxPrice]);

  const applyCustomPrice = (nextMinRaw: string, nextMaxRaw: string) => {
    const parsedMin =
      nextMinRaw.trim() !== '' ? Math.max(0, Number(nextMinRaw)) : undefined;
    const parsedMax =
      nextMaxRaw.trim() !== '' ? Math.max(0, Number(nextMaxRaw)) : undefined;
    onSetPriceRange(
      parsedMin !== undefined && Number.isFinite(parsedMin) ? parsedMin : undefined,
      parsedMax !== undefined && Number.isFinite(parsedMax) ? parsedMax : undefined
    );
  };

  const categoryScopedProducts = useMemo(
    () =>
      filters.category === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === filters.category),
    [filters.category]
  );

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between pb-3 border-b border-[#211B18]/10">
        <span className="text-xs uppercase tracking-[0.18em] text-[#765D4B] font-medium">
          Refine Selection
        </span>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetAll}
            className="text-xs font-medium text-[#171310] underline underline-offset-4 hover:text-[#765D4B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Collection Filter */}
      <fieldset className="space-y-2.5">
        <legend className="text-xs uppercase tracking-[0.16em] text-[#765D4B] font-medium">
          Collection
        </legend>
        <div className="space-y-1.5 pt-1">
          {CATALOG_FACETS.collections.map((collection) => {
            const checked = filters.collections.includes(collection);
            const count = categoryScopedProducts.filter(
              (p) => p.collection === collection
            ).length;
            return (
              <button
                key={collection}
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={count === 0 && !checked}
                onClick={() => onToggleCollection(collection)}
                className={`w-full min-h-[38px] px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                  checked
                    ? 'bg-[#211B18] text-[#FAF9F6] font-medium'
                    : 'bg-[#FAF9F6] text-[#211B18]/85 hover:bg-[#211B18]/6 border border-[#211B18]/10'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'border-[#FAF9F6] bg-[#FAF9F6] text-[#171310]'
                        : 'border-[#211B18]/30'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span className="truncate">{collection}</span>
                </span>
                <span
                  className={`tabular-nums text-[11px] ${
                    checked ? 'text-[#FAF9F6]/80' : 'text-[#211B18]/50'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Size Filter (dynamically derived from active category products) */}
      <fieldset className="space-y-2.5 pt-2 border-t border-[#211B18]/10">
        <legend className="text-xs uppercase tracking-[0.16em] text-[#765D4B] font-medium">
          Size
        </legend>
        <div className="flex flex-wrap gap-2 pt-1">
          {availableSizesForCategory.map((size) => {
            const active = filters.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleSize(size)}
                className={`min-w-[42px] h-10 px-3 rounded-full text-xs font-semibold tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                  active
                    ? 'bg-[#211B18] text-[#FAF9F6]'
                    : 'bg-[#FAF9F6] text-[#211B18]/80 hover:bg-[#211B18]/8 border border-[#211B18]/12'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Color Shade Family Filter */}
      <fieldset className="space-y-2.5 pt-2 border-t border-[#211B18]/10">
        <legend className="text-xs uppercase tracking-[0.16em] text-[#765D4B] font-medium">
          Color Shade
        </legend>
        <div className="grid grid-cols-2 gap-2 pt-1">
          {CATALOG_FACETS.colorFamilies.map((family) => {
            const active = filters.colorFamilies.includes(family.id);
            const count = categoryScopedProducts.filter((p) =>
              productMatchesColorFamily(p, family.id)
            ).length;
            return (
              <button
                key={family.id}
                type="button"
                aria-pressed={active}
                disabled={count === 0 && !active}
                onClick={() => onToggleColorFamily(family.id)}
                className={`min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                  active
                    ? 'bg-[#211B18] text-[#FAF9F6]'
                    : 'bg-[#FAF9F6] text-[#211B18]/85 hover:bg-[#211B18]/6 border border-[#211B18]/10'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                    active ? 'border-white/60' : 'border-[#211B18]/25'
                  }`}
                  style={{ backgroundColor: family.swatchHex }}
                />
                <span className="truncate">{family.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Price Range Filter */}
      <fieldset className="space-y-3 pt-2 border-t border-[#211B18]/10">
        <legend className="text-xs uppercase tracking-[0.16em] text-[#765D4B] font-medium">
          Price Range
        </legend>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRICE_BRACKETS.map((bracket) => {
            const active =
              filters.minPrice === bracket.min && filters.maxPrice === bracket.max;
            return (
              <button
                key={bracket.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  active
                    ? onSetPriceRange(undefined, undefined)
                    : onSetPriceRange(bracket.min, bracket.max)
                }
                className={`px-3 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                  active
                    ? 'bg-[#211B18] text-[#FAF9F6]'
                    : 'bg-[#FAF9F6] text-[#211B18]/80 hover:bg-[#211B18]/8 border border-[#211B18]/12'
                }`}
              >
                {bracket.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-[11px] text-[#211B18]/65 mb-1"
            >
              Min (${CATALOG_FACETS.minCatalogPrice})
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              max={CATALOG_FACETS.maxCatalogPrice}
              inputMode="numeric"
              value={minDraft}
              placeholder={String(CATALOG_FACETS.minCatalogPrice)}
              onChange={(e) => {
                setMinDraft(e.target.value);
                applyCustomPrice(e.target.value, maxDraft);
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#211B18]/15 text-xs tabular-nums text-[#171310] focus:outline-none focus:border-[#211B18]"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-[11px] text-[#211B18]/65 mb-1"
            >
              Max (${CATALOG_FACETS.maxCatalogPrice})
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              max={CATALOG_FACETS.maxCatalogPrice * 2}
              inputMode="numeric"
              value={maxDraft}
              placeholder={String(CATALOG_FACETS.maxCatalogPrice)}
              onChange={(e) => {
                setMaxDraft(e.target.value);
                applyCustomPrice(minDraft, e.target.value);
              }}
              className="w-full h-10 px-3 rounded-xl bg-[#FAF9F6] border border-[#211B18]/15 text-xs tabular-nums text-[#171310] focus:outline-none focus:border-[#211B18]"
            />
          </div>
        </div>
      </fieldset>

      {/* Availability Filter (only existing catalog statuses) */}
      <fieldset className="space-y-2.5 pt-2 border-t border-[#211B18]/10">
        <legend className="text-xs uppercase tracking-[0.16em] text-[#765D4B] font-medium">
          Availability
        </legend>
        <div className="space-y-1.5 pt-1">
          {CATALOG_FACETS.availability.map((status) => {
            const checked = filters.availability.includes(status);
            const count = categoryScopedProducts.filter(
              (p) => p.stockStatus === status
            ).length;
            return (
              <button
                key={status}
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={count === 0 && !checked}
                onClick={() => onToggleAvailability(status)}
                className={`w-full min-h-[38px] px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                  checked
                    ? 'bg-[#211B18] text-[#FAF9F6] font-medium'
                    : 'bg-[#FAF9F6] text-[#211B18]/85 hover:bg-[#211B18]/6 border border-[#211B18]/10'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                      checked
                        ? 'border-[#FAF9F6] bg-[#FAF9F6] text-[#171310]'
                        : 'border-[#211B18]/30'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5" />}
                  </span>
                  <span>{status}</span>
                </span>
                <span
                  className={`tabular-nums text-[11px] ${
                    checked ? 'text-[#FAF9F6]/80' : 'text-[#211B18]/50'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};

export const CollectionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const reducedMotion = useReducedMotion();

  const [filters, setFilters] = useState<CatalogFilterState>(() =>
    parseFiltersFromSearchParams(searchParams)
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const restoreDesktopFocusRef = useRef(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;
  const deferredQuery = useDeferredValue(filters.query);

  useDialogA11y({
    isOpen: mobileFiltersOpen,
    onClose: () => setMobileFiltersOpen(false),
    containerRef: drawerRef,
  });

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    // Match Tailwind's lg breakpoint, where the mobile drawer is hidden.
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = () => {
      if (desktop.matches) {
        restoreDesktopFocusRef.current = true;
        setMobileFiltersOpen(false);
      }
    };
    closeOnDesktop();
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [mobileFiltersOpen]);

  useEffect(() => {
    if (mobileFiltersOpen || !restoreDesktopFocusRef.current) return;
    restoreDesktopFocusRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      // The mobile trigger is hidden on desktop; do not steal focus from a new dialog.
      if (window.matchMedia('(min-width: 64rem)').matches && !isDialogActive()) {
        searchInputRef.current?.focus();
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [mobileFiltersOpen]);

  // Sync state when URL search params change (e.g. Header links, browser back/forward)
  const serializedParams = searchParams.toString();
  useEffect(() => {
    const parsed = parseFiltersFromSearchParams(new URLSearchParams(serializedParams));
    filtersRef.current = parsed;
    setFilters(parsed);
  }, [serializedParams]);

  const commitFilters = useCallback(
    (updater: (prev: CatalogFilterState) => CatalogFilterState) => {
      const next = updater(filtersRef.current);
      filtersRef.current = next;
      setFilters(next);
      setSearchParams(serializeFiltersToSearchParams(next), { replace: true });
    },
    [setSearchParams]
  );

  const availableSizesForCategory = useMemo(() => {
    const scope =
      filters.category === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === filters.category);
    const present = new Set(scope.flatMap((p) => p.availableSizes));
    return CATALOG_FACETS.sizes.filter((sz) => present.has(sz));
  }, [filters.category]);

  const effectiveFilters = useMemo(
    () => ({ ...filters, query: deferredQuery }),
    [filters, deferredQuery]
  );

  const filteredProducts = useMemo(
    () => filterAndSortProducts(PRODUCTS, effectiveFilters),
    [effectiveFilters]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters]
  );

  const handleCategoryChange = useCallback(
    (cat: 'All' | GarmentCategory) => {
      commitFilters((prev) => {
        const scope =
          cat === 'All' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
        const validSizes = new Set(scope.flatMap((p) => p.availableSizes));
        return {
          ...prev,
          category: cat,
          sizes: prev.sizes.filter((sz) => validSizes.has(sz)),
        };
      });
    },
    [commitFilters]
  );

  const handleResetAll = useCallback(() => {
    commitFilters(() => ({ ...DEFAULT_CATALOG_FILTERS }));
  }, [commitFilters]);

  const activeChips = useMemo(() => {
    const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

    if (filters.query.trim()) {
      chips.push({
        id: 'query',
        label: `Search: "${filters.query.trim()}"`,
        onRemove: () => commitFilters((p) => ({ ...p, query: '' })),
      });
    }
    if (filters.category !== 'All') {
      chips.push({
        id: 'category',
        label: `Category: ${filters.category}`,
        onRemove: () => handleCategoryChange('All'),
      });
    }
    for (const col of filters.collections) {
      chips.push({
        id: `col-${col}`,
        label: col,
        onRemove: () =>
          commitFilters((p) => ({
            ...p,
            collections: toggleArrayItem(p.collections, col),
          })),
      });
    }
    for (const sz of filters.sizes) {
      chips.push({
        id: `sz-${sz}`,
        label: `Size ${sz}`,
        onRemove: () =>
          commitFilters((p) => ({
            ...p,
            sizes: toggleArrayItem(p.sizes, sz),
          })),
      });
    }
    for (const cfId of filters.colorFamilies) {
      const cf = CATALOG_FACETS.colorFamilies.find((c) => c.id === cfId);
      if (cf) {
        chips.push({
          id: `cf-${cfId}`,
          label: `Shade: ${cf.label}`,
          onRemove: () =>
            commitFilters((p) => ({
              ...p,
              colorFamilies: toggleArrayItem(p.colorFamilies, cfId),
            })),
        });
      }
    }
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const minLabel = filters.minPrice !== undefined ? `$${filters.minPrice}` : '$0';
      const maxLabel = filters.maxPrice !== undefined ? `$${filters.maxPrice}` : 'Max';
      chips.push({
        id: 'price',
        label: `Price: ${minLabel} – ${maxLabel}`,
        onRemove: () =>
          commitFilters((p) => ({ ...p, minPrice: undefined, maxPrice: undefined })),
      });
    }
    for (const status of filters.availability) {
      chips.push({
        id: `avail-${status}`,
        label: status,
        onRemove: () =>
          commitFilters((p) => ({
            ...p,
            availability: toggleArrayItem(p.availability, status),
          })),
      });
    }
    return chips;
  }, [commitFilters, filters, handleCategoryChange]);

  const collectionsSeo = useMemo(
    () =>
      getCollectionsSeo(
        {
          category: filters.category,
          hasFilterParams: serializedParams.length > 0,
        },
        getSiteOrigin()
      ),
    [filters.category, serializedParams]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <SeoHead metadata={collectionsSeo} />
      <Header mode="editorial" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-16">
        {/* Collection Header */}
        <div className="pb-8 border-b border-[#211B18]/10 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
            Ready-to-Wear &amp; Tailoring
          </p>
          <p className="text-sm text-[#765D4B]">
            Portfolio demo · Prices and availability are illustrative; no purchases can be made.
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#171310] [text-wrap:balance]">
              {filters.category === 'All'
                ? 'The Complete Collection'
                : filters.category}
            </h1>
            <p
              aria-live="polite"
              className="text-sm text-[#211B18]/70 tabular-nums"
            >
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'garment' : 'garments'}
              {filteredProducts.length !== PRODUCTS.length
                ? ` of ${PRODUCTS.length}`
                : ''}
            </p>
          </div>
        </div>

        {/* Discovery Toolbar: Search + Mobile Filters + Category Quick Tabs + Sort */}
        <div className="py-5 space-y-4 border-b border-[#211B18]/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Inline Collection Search */}
            <div className="relative flex-1 max-w-xl">
              <Search
                className="w-4 h-4 text-[#765D4B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="collections-search-input" className="sr-only">
                Search garments by name, category, fabric, or shade
              </label>
              <input
                ref={searchInputRef}
                id="collections-search-input"
                type="search"
                value={filters.query}
                onChange={(e) => {
                  const val = e.target.value;
                  commitFilters((p) => ({ ...p, query: val }));
                }}
                placeholder="Search garments, fabrics, colors, or sizes..."
                className="w-full h-11 pl-10 pr-16 rounded-full bg-[#FAF9F6] border border-[#211B18]/15 text-sm text-[#171310] placeholder:text-[#211B18]/45 focus:outline-none focus:border-[#211B18]"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => {
                    commitFilters((p) => ({ ...p, query: '' }));
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-xs font-medium text-[#765D4B] hover:text-[#171310] hover:bg-[#211B18]/6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              {/* Mobile & Tablet Filter Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10 px-4 rounded-full bg-[#FAF9F6] border border-[#211B18]/18 text-xs font-semibold text-[#171310] inline-flex items-center gap-2 hover:border-[#211B18]/40 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#765D4B]" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#211B18] text-[#FAF9F6] text-[10px] tabular-nums flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Selector */}
              <div className="flex items-center gap-2">
                <ArrowUpDown
                  className="w-3.5 h-3.5 text-[#765D4B] shrink-0"
                  aria-hidden="true"
                />
                <label
                  htmlFor="collection-sort"
                  className="text-xs text-[#211B18]/70 hidden sm:inline"
                >
                  Sort:
                </label>
                <select
                  id="collection-sort"
                  value={filters.sort}
                  onChange={(e) => {
                    const nextSort = e.target.value as SortOption;
                    commitFilters((p) => ({ ...p, sort: nextSort }));
                  }}
                  className="h-10 bg-[#FAF9F6] border border-[#211B18]/15 rounded-full px-3.5 text-xs font-medium text-[#171310] focus:outline-none focus:ring-1 focus:ring-[#211B18] cursor-pointer"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Horizontal Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter by garment category"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          >
            {CATALOG_FACETS.categories.map((category) => {
              const active = category === filters.category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18] ${
                    active
                      ? 'bg-[#211B18] text-[#FAF9F6]'
                      : 'bg-[#FAF9F6] text-[#211B18]/80 hover:text-[#171310] border border-[#211B18]/10'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Active Filters Summary Bar */}
          {activeChips.length > 0 && (
            <div
              aria-label="Active filters"
              className="flex flex-wrap items-center gap-2 pt-1"
            >
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove filter ${chip.label}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#211B18]/15 text-xs text-[#171310] hover:border-[#211B18]/45 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3 text-[#765D4B]" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetAll}
                className="px-2.5 py-1.5 text-xs font-medium text-[#765D4B] hover:text-[#171310] underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Desktop Sidebar + Responsive Product Grid */}
        <div className="pt-8 lg:grid lg:grid-cols-12 lg:gap-10 items-start">
          {/* Desktop Sidebar Filters */}
          <aside
            aria-label="Collection Filters"
            className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 p-5 rounded-2xl bg-[#FAF9F6]/75 border border-[#211B18]/10"
          >
            <FilterPanelContent
              filters={filters}
              availableSizesForCategory={availableSizesForCategory}
              onToggleCollection={(col) =>
                commitFilters((p) => ({
                  ...p,
                  collections: toggleArrayItem(p.collections, col),
                }))
              }
              onToggleSize={(sz) =>
                commitFilters((p) => ({
                  ...p,
                  sizes: toggleArrayItem(p.sizes, sz),
                }))
              }
              onToggleColorFamily={(cf) =>
                commitFilters((p) => ({
                  ...p,
                  colorFamilies: toggleArrayItem(p.colorFamilies, cf),
                }))
              }
              onToggleAvailability={(status) =>
                commitFilters((p) => ({
                  ...p,
                  availability: toggleArrayItem(p.availability, status),
                }))
              }
              onSetPriceRange={(minPrice, maxPrice) =>
                commitFilters((p) => ({ ...p, minPrice, maxPrice }))
              }
              onResetAll={handleResetAll}
              activeCount={activeFilterCount}
            />
          </aside>

          {/* Product Grid / Empty State */}
          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="py-20 px-6 rounded-3xl bg-[#FAF9F6] border border-[#211B18]/10 text-center space-y-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
                  No Matching Garments
                </p>
                <h2 className="font-serif text-3xl text-[#171310]">
                  Your selection returned 0 pieces
                </h2>
                <p className="text-sm text-[#211B18]/65 max-w-md mx-auto leading-relaxed">
                  Adjust or clear one of your active filters to explore the full
                  MAISON seasonal collection.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-semibold tracking-wider hover:bg-[#171310] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
                {filteredProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    activeColorFamilies={filters.colorFamilies}
                    priority={idx < 3}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Accessible Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-[#171310]/55 backdrop-blur-xs"
            />

            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filter Collection"
              tabIndex={-1}
              initial={reducedMotion ? false : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reducedMotion ? undefined : { x: '100%' }}
              transition={
                reducedMotion
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 360, damping: 36 }
              }
              className="relative z-10 w-full max-w-sm bg-[#F5F1EA] text-[#211B18] h-full flex flex-col shadow-2xl border-l border-[#211B18]/10"
            >
              <div className="px-6 py-4 border-b border-[#211B18]/10 bg-[#FAF9F6] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#765D4B]" aria-hidden="true" />
                  <h2 className="font-serif text-xl font-semibold text-[#171310]">
                    Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-9 h-9 rounded-full hover:bg-[#211B18]/8 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#211B18]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                <FilterPanelContent
                  filters={filters}
                  availableSizesForCategory={availableSizesForCategory}
                  onToggleCollection={(col) =>
                    commitFilters((p) => ({
                      ...p,
                      collections: toggleArrayItem(p.collections, col),
                    }))
                  }
                  onToggleSize={(sz) =>
                    commitFilters((p) => ({
                      ...p,
                      sizes: toggleArrayItem(p.sizes, sz),
                    }))
                  }
                  onToggleColorFamily={(cf) =>
                    commitFilters((p) => ({
                      ...p,
                      colorFamilies: toggleArrayItem(p.colorFamilies, cf),
                    }))
                  }
                  onToggleAvailability={(status) =>
                    commitFilters((p) => ({
                      ...p,
                      availability: toggleArrayItem(p.availability, status),
                    }))
                  }
                  onSetPriceRange={(minPrice, maxPrice) =>
                    commitFilters((p) => ({ ...p, minPrice, maxPrice }))
                  }
                  onResetAll={handleResetAll}
                  activeCount={activeFilterCount}
                />
              </div>

              <div className="px-6 py-4 border-t border-[#211B18]/10 bg-[#FAF9F6] flex items-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-4 py-3 rounded-full border border-[#211B18]/20 text-xs font-medium text-[#171310] hover:bg-[#211B18]/5 cursor-pointer whitespace-nowrap"
                  >
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-3 px-5 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-semibold tracking-wider hover:bg-[#171310] transition-colors cursor-pointer tabular-nums"
                >
                  Show {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'Garment' : 'Garments'}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};
