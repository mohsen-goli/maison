import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { ProductCard } from '../components/products/ProductCard';
import { GARMENT_CATEGORIES, PRODUCTS } from '../data/products';
import type { GarmentCategory } from '../types/product';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export const CollectionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = (searchParams.get('category') as 'All' | GarmentCategory) || 'All';
  const initialSort = (searchParams.get('sort') as SortOption) || 'featured';

  const [selectedCategory, setSelectedCategory] = useState<'All' | GarmentCategory>(
    GARMENT_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    ['featured', 'price-asc', 'price-desc'].includes(initialSort)
      ? initialSort
      : 'featured'
  );

  useEffect(() => {
    const paramCat = searchParams.get('category') as 'All' | GarmentCategory | null;
    const paramSort = searchParams.get('sort') as SortOption | null;
    if (paramCat && GARMENT_CATEGORIES.includes(paramCat)) {
      setSelectedCategory(paramCat);
    } else if (!paramCat) {
      setSelectedCategory('All');
    }
    if (paramSort && ['featured', 'price-asc', 'price-desc'].includes(paramSort)) {
      setSortBy(paramSort);
    }
  }, [searchParams]);

  const handleCategoryChange = (cat: 'All' | GarmentCategory) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') {
      next.delete('category');
    } else {
      next.set('category', cat);
    }
    setSearchParams(next, { replace: true });
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    const next = new URLSearchParams(searchParams);
    if (sort === 'featured') {
      next.delete('sort');
    } else {
      next.set('sort', sort);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => p.category === selectedCategory);

    if (sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [selectedCategory, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <Header mode="editorial" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-12 md:py-16">
        {/* Collection Header */}
        <div className="pb-10 border-b border-[#211B18]/10 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
            Ready-to-Wear &amp; Tailoring
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#171310] [text-wrap:balance]">
              {selectedCategory === 'All' ? 'The Complete Collection' : selectedCategory}
            </h1>
            <p className="text-sm text-[#211B18]/65 tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'garment' : 'garments'}
            </p>
          </div>
        </div>

        {/* Filter Bar & Sort Control */}
        <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#211B18]/10">
          <div
            role="tablist"
            aria-label="Filter by garment category"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
          >
            {GARMENT_CATEGORIES.map((category) => {
              const active = category === selectedCategory;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#211B18] text-[#FAF9F6]'
                      : 'bg-[#FAF9F6] text-[#211B18]/75 hover:text-[#171310] border border-[#211B18]/10'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start lg:self-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#765D4B]" />
            <label htmlFor="collection-sort" className="text-xs text-[#211B18]/65">
              Sort:
            </label>
            <select
              id="collection-sort"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="bg-[#FAF9F6] border border-[#211B18]/15 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#171310] focus:outline-none focus:ring-1 focus:ring-[#211B18] cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <p className="font-serif text-2xl text-[#171310]">No garments found</p>
            <button
              type="button"
              onClick={() => handleCategoryChange('All')}
              className="px-5 py-2 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-10">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
