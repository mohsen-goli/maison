import { GARMENT_CATEGORIES, PRODUCTS } from '../data/products';
import type {
  GarmentCategory,
  GarmentSize,
  Product,
} from '../types/product';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export type ProductCollectionName = Product['collection'];
export type ProductStockStatus = Product['stockStatus'];

export interface ColorFamilyOption {
  id: string;
  label: string;
  swatchHex: string;
}

export const COLOR_FAMILIES: ColorFamilyOption[] = [
  { id: 'ivory-white', label: 'Ivory & White', swatchHex: '#F5F1EA' },
  { id: 'stone-sand', label: 'Stone & Taupe', swatchHex: '#C6C2BA' },
  { id: 'camel-cognac', label: 'Camel & Cognac', swatchHex: '#B48A5E' },
  { id: 'espresso-mocha', label: 'Espresso & Mocha', swatchHex: '#3B281E' },
  { id: 'charcoal-slate', label: 'Charcoal & Slate', swatchHex: '#3A3B3E' },
  { id: 'black-noir', label: 'Black & Noir', swatchHex: '#181716' },
];

export interface PriceBracket {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

export const PRICE_BRACKETS: PriceBracket[] = [
  { id: 'under-150', label: 'Under $150', max: 149 },
  { id: '150-300', label: '$150 – $300', min: 150, max: 300 },
  { id: 'over-300', label: '$300+', min: 301 },
];

export interface CatalogFilterState {
  query: string;
  category: 'All' | GarmentCategory;
  collections: ProductCollectionName[];
  sizes: GarmentSize[];
  colorFamilies: string[];
  availability: ProductStockStatus[];
  minPrice?: number;
  maxPrice?: number;
  sort: SortOption;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilterState = {
  query: '',
  category: 'All',
  collections: [],
  sizes: [],
  colorFamilies: [],
  availability: [],
  minPrice: undefined,
  maxPrice: undefined,
  sort: 'featured',
};

/**
 * Classifies a garment variant color name by its primary shade token
 * (the portion before any "/" contrast trim note) into an editorial color family.
 */
export function getColorFamilyIdForVariantName(variantName: string): string {
  const primary = variantName.split('/')[0].trim().toLowerCase();

  if (/\b(ivory|alabaster|chalk|ecru|white)\b/.test(primary)) {
    return 'ivory-white';
  }
  if (/\b(camel|cognac|tobacco|havana|amber)\b/.test(primary)) {
    return 'camel-cognac';
  }
  if (/\b(espresso|mocha)\b/.test(primary)) {
    return 'espresso-mocha';
  }
  if (/\b(charcoal|slate|anthracite)\b/.test(primary)) {
    return 'charcoal-slate';
  }
  if (/\b(noir|black|obsidian|carbon)\b/.test(primary)) {
    return 'black-noir';
  }
  return 'stone-sand';
}

export function productMatchesColorFamily(
  product: Product,
  familyId: string
): boolean {
  return product.variants.some(
    (v) => getColorFamilyIdForVariantName(v.name) === familyId
  );
}

/**
 * Precomputed catalog facets derived strictly from PRODUCTS so no unsupported
 * filter option is ever presented.
 */
export const CATALOG_FACETS = (() => {
  const prices = PRODUCTS.map((p) => p.price);
  const collections = Array.from(
    new Set(PRODUCTS.map((p) => p.collection))
  ) as ProductCollectionName[];
  const sizesOrder: GarmentSize[] = ['S', 'M', 'L', 'XL', 'One Size', '40', '41', '42', '43', '44'];
  const existingSizes = new Set(PRODUCTS.flatMap((p) => p.availableSizes));
  const sizes = sizesOrder.filter((sz) => existingSizes.has(sz));

  const existingAvailability = Array.from(
    new Set(PRODUCTS.map((p) => p.stockStatus))
  ) as ProductStockStatus[];

  const colorFamilies = COLOR_FAMILIES.filter((cf) =>
    PRODUCTS.some((p) => productMatchesColorFamily(p, cf.id))
  );

  return {
    categories: GARMENT_CATEGORIES,
    collections,
    sizes,
    colorFamilies,
    availability: existingAvailability,
    minCatalogPrice: Math.min(...prices),
    maxCatalogPrice: Math.max(...prices),
  };
})();

export function matchesSearchQuery(product: Product, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const haystack = [
    product.id,
    product.name,
    product.subtitle,
    product.category,
    product.collection,
    product.material,
    product.fitNote,
    product.stockStatus,
    product.description,
    product.showroomCategory ?? '',
    ...product.variants.map((v) => v.name),
    ...product.availableSizes,
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState
): Product[] {
  const filtered = products.filter((product) => {
    if (!matchesSearchQuery(product, filters.query)) {
      return false;
    }
    if (filters.category !== 'All' && product.category !== filters.category) {
      return false;
    }
    if (
      filters.collections.length > 0 &&
      !filters.collections.includes(product.collection)
    ) {
      return false;
    }
    if (
      filters.sizes.length > 0 &&
      !filters.sizes.some((sz) => product.availableSizes.includes(sz))
    ) {
      return false;
    }
    if (
      filters.colorFamilies.length > 0 &&
      !filters.colorFamilies.some((cf) => productMatchesColorFamily(product, cf))
    ) {
      return false;
    }
    if (
      filters.availability.length > 0 &&
      !filters.availability.includes(product.stockStatus)
    ) {
      return false;
    }
    if (
      typeof filters.minPrice === 'number' &&
      !Number.isNaN(filters.minPrice) &&
      product.price < filters.minPrice
    ) {
      return false;
    }
    if (
      typeof filters.maxPrice === 'number' &&
      !Number.isNaN(filters.maxPrice) &&
      product.price > filters.maxPrice
    ) {
      return false;
    }
    return true;
  });

  if (filters.sort === 'price-asc') {
    return [...filtered].sort((a, b) => a.price - b.price);
  }
  if (filters.sort === 'price-desc') {
    return [...filtered].sort((a, b) => b.price - a.price);
  }
  return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
}

export function parseFiltersFromSearchParams(
  params: URLSearchParams
): CatalogFilterState {
  const query = params.get('q') ?? '';

  const rawCategory = params.get('category') as 'All' | GarmentCategory | null;
  const category =
    rawCategory && GARMENT_CATEGORIES.includes(rawCategory) ? rawCategory : 'All';

  const rawCollections = (params.get('collection') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is ProductCollectionName =>
      CATALOG_FACETS.collections.includes(s as ProductCollectionName)
    );

  const rawSizes = (params.get('size') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is GarmentSize =>
      CATALOG_FACETS.sizes.includes(s as GarmentSize)
    );

  const validColorIds = new Set(CATALOG_FACETS.colorFamilies.map((c) => c.id));
  const rawColors = (params.get('color') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => validColorIds.has(s));

  const rawAvailability = (params.get('availability') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is ProductStockStatus =>
      CATALOG_FACETS.availability.includes(s as ProductStockStatus)
    );

  const minRaw = params.get('minPrice');
  const maxRaw = params.get('maxPrice');
  const minParsed =
    minRaw !== null && minRaw.trim() !== '' ? Number(minRaw) : undefined;
  const maxParsed =
    maxRaw !== null && maxRaw.trim() !== '' ? Number(maxRaw) : undefined;

  const minPrice =
    typeof minParsed === 'number' && Number.isFinite(minParsed) && minParsed >= 0
      ? minParsed
      : undefined;
  const maxPrice =
    typeof maxParsed === 'number' && Number.isFinite(maxParsed) && maxParsed >= 0
      ? maxParsed
      : undefined;

  const rawSort = params.get('sort') as SortOption | null;
  const sort: SortOption =
    rawSort && ['featured', 'price-asc', 'price-desc'].includes(rawSort)
      ? rawSort
      : 'featured';

  return {
    query,
    category,
    collections: Array.from(new Set(rawCollections)),
    sizes: Array.from(new Set(rawSizes)),
    colorFamilies: Array.from(new Set(rawColors)),
    availability: Array.from(new Set(rawAvailability)),
    minPrice,
    maxPrice,
    sort,
  };
}

export function serializeFiltersToSearchParams(
  filters: CatalogFilterState
): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.query.trim()) next.set('q', filters.query.trim());
  if (filters.category !== 'All') next.set('category', filters.category);
  if (filters.collections.length > 0) {
    next.set('collection', filters.collections.join(','));
  }
  if (filters.sizes.length > 0) next.set('size', filters.sizes.join(','));
  if (filters.colorFamilies.length > 0) {
    next.set('color', filters.colorFamilies.join(','));
  }
  if (filters.availability.length > 0) {
    next.set('availability', filters.availability.join(','));
  }
  if (typeof filters.minPrice === 'number') {
    next.set('minPrice', String(filters.minPrice));
  }
  if (typeof filters.maxPrice === 'number') {
    next.set('maxPrice', String(filters.maxPrice));
  }
  if (filters.sort !== 'featured') {
    next.set('sort', filters.sort);
  }
  return next;
}

export function countActiveFilters(filters: CatalogFilterState): number {
  let count = 0;
  if (filters.query.trim()) count += 1;
  if (filters.category !== 'All') count += 1;
  count += filters.collections.length;
  count += filters.sizes.length;
  count += filters.colorFamilies.length;
  count += filters.availability.length;
  if (typeof filters.minPrice === 'number' || typeof filters.maxPrice === 'number') {
    count += 1;
  }
  return count;
}
