import { ASSET_MANIFEST } from '../data/assets';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/product';

export const DEFAULT_SITE_URL = 'https://maison-five-zeta.vercel.app';
export const SITE_NAME = 'MAISON';

const REJECTED_HOSTNAMES = new Set(['maison.vercel.app', 'www.maison.vercel.app']);

export interface SeoMetadata {
  title: string;
  description: string;
  canonical?: string;
  robots: string;
  ogType: 'website' | 'product' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  ogUrl?: string;
  jsonLd?: Array<Record<string, unknown>>;
}

export function getSiteOrigin(): string {
  const envUrl = import.meta.env?.VITE_SITE_URL;
  if (typeof envUrl === 'string' && envUrl.trim()) {
    try {
      const parsed = new URL(envUrl.trim());
      if (
        parsed.protocol === 'https:' &&
        !REJECTED_HOSTNAMES.has(parsed.hostname.toLowerCase())
      ) {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed VITE_SITE_URL and fall back to confirmed production domain
    }
  }
  return DEFAULT_SITE_URL;
}

export function toAbsoluteUrl(
  pathOrUrl: string | undefined,
  origin = getSiteOrigin()
): string | undefined {
  if (!pathOrUrl || !pathOrUrl.trim()) return undefined;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedOrigin = origin.replace(/\/+$/, '');
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${normalizedOrigin}${normalizedPath}`;
}

function truncateAtWord(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced}…`;
}

export function getHomeSeo(origin = getSiteOrigin()): SeoMetadata {
  const base = origin.replace(/\/+$/, '');
  const canonical = `${base}/`;
  const title = 'MAISON — Luxury Menswear & VirtualFit Spatial Showroom';
  const description =
    "Explore MAISON, a fictional menswear portfolio concept with an interactive, image-based VirtualFit spatial showroom.";
  const ogImage = toAbsoluteUrl(ASSET_MANIFEST.models.whiteTeeSneakers, base);

  return {
    title,
    description,
    canonical,
    robots: 'index, follow',
    ogType: 'website',
    ogImage,
    ogImageAlt: 'MAISON VirtualFit spatial menswear showroom',
    ogUrl: canonical,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: SITE_NAME,
        url: canonical,
        description:
          'Fictional menswear portfolio concept exploring architectural tailoring and an interactive spatial showroom.',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'MAISON Atelier',
        url: canonical,
        description,
      },
    ],
  };
}

export interface CollectionsSeoOptions {
  category?: string;
  hasFilterParams?: boolean;
}

export function getCollectionsSeo(
  options: CollectionsSeoOptions = {},
  origin = getSiteOrigin()
): SeoMetadata {
  const base = origin.replace(/\/+$/, '');
  const canonical = `${base}/collections`;
  const category = options.category && options.category !== 'All' ? options.category : undefined;
  const hasFilterParams = Boolean(options.hasFilterParams);

  const title = category
    ? `${category} — Collections | MAISON`
    : 'Collections — Ready-to-Wear & Tailoring | MAISON';

  const description = category
    ? `Explore illustrative MAISON ${category.toLowerCase()} in a fictional menswear portfolio concept.`
    : `Browse ${PRODUCTS.length} illustrative menswear pieces in the MAISON portfolio storefront demo.`;

  const ogImage = toAbsoluteUrl(ASSET_MANIFEST.models.camelJacketTailored, base);

  return {
    title,
    description: truncateAtWord(description, 160),
    canonical,
    robots: hasFilterParams ? 'noindex, follow' : 'index, follow',
    ogType: 'website',
    ogImage,
    ogImageAlt: 'MAISON Ready-to-Wear & Tailoring Collection',
    ogUrl: canonical,
    jsonLd: hasFilterParams
      ? undefined
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'MAISON Complete Collection',
            url: canonical,
            description,
            numberOfItems: PRODUCTS.length,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${base}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Collections',
                item: canonical,
              },
            ],
          },
        ],
  };
}

export function getProductSeo(
  product: Product,
  origin = getSiteOrigin()
): SeoMetadata {
  const base = origin.replace(/\/+$/, '');
  const canonical = `${base}/product/${product.slug}`;

  const rawTitle = `${product.name} — ${product.category} | MAISON`;
  const title =
    rawTitle.length <= 64 ? rawTitle : `${product.name} | MAISON`;

  const description = truncateAtWord(
    `Portfolio demo product. ${product.subtitle}. ${product.description}`,
    158
  );

  // Collect only real, non-empty verified product photographs
  const productImagePaths = Array.from(
    new Set(
      [
        product.image,
        ...product.variants.map((v) => v.productImage),
        ...product.galleryImages,
      ].filter((src): src is string => Boolean(src && src.trim()))
    )
  );

  const absoluteProductImages = productImagePaths
    .map((src) => toAbsoluteUrl(src, base))
    .filter((u): u is string => Boolean(u));

  // Social share fallback uses verified studio showroom image when item renders architectural illustration
  const ogImage =
    absoluteProductImages[0] ??
    toAbsoluteUrl(ASSET_MANIFEST.showroom.architecturalInterior, base);

  const productSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: `Illustrative portfolio demo product. ${product.description}`,
    sku: product.id.toUpperCase(),
    category: product.category,
    material: product.material,
    color: product.variants.map((v) => v.name).join(', '),
    url: canonical,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
  };

  if (absoluteProductImages.length > 0) {
    productSchema.image =
      absoluteProductImages.length === 1
        ? absoluteProductImages[0]
        : absoluteProductImages;
  }

  const breadcrumbSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${base}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Collections',
        item: `${base}/collections`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: canonical,
      },
    ],
  };

  return {
    title,
    description,
    canonical,
    robots: 'index, follow',
    ogType: 'product',
    ogImage,
    ogImageAlt: `${product.name} — ${product.subtitle}`,
    ogUrl: canonical,
    jsonLd: [productSchema, breadcrumbSchema],
  };
}

export function getStorySeo(origin = getSiteOrigin()): SeoMetadata {
  const base = origin.replace(/\/+$/, '');
  const canonical = `${base}/story`;
  const title = 'Our Story — Textile Provenance & Craft | MAISON';
  const description =
    "Explore MAISON, a fictional menswear portfolio concept with an illustrative brand story and an image-based VirtualFit spatial showroom.";
  const ogImage = toAbsoluteUrl(ASSET_MANIFEST.showroom.architecturalInterior, base);

  return {
    title,
    description,
    canonical,
    robots: 'index, follow',
    ogType: 'article',
    ogImage,
    ogImageAlt: 'MAISON architectural atelier and textile craftsmanship',
    ogUrl: canonical,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'Our Story — MAISON Atelier',
        url: canonical,
        description,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${base}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Our Story',
            item: canonical,
          },
        ],
      },
    ],
  };
}

export function getCartSeo(): SeoMetadata {
  return {
    title: 'Shopping Bag | MAISON',
    description:
      'Review selected MAISON garments and accessories in your interactive demo shopping bag.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  };
}

export function getCheckoutSeo(): SeoMetadata {
  return {
    title: 'Demo Checkout | MAISON',
    description:
      'Interactive demo checkout preview for MAISON luxury menswear. No payment is collected.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  };
}

export function getNotFoundSeo(isProductNotFound = false): SeoMetadata {
  return {
    title: isProductNotFound ? 'Garment Not Found | MAISON' : 'Page Not Found | MAISON',
    description: isProductNotFound
      ? 'The requested garment is not in the active MAISON collection.'
      : 'The requested page could not be found in the MAISON archive.',
    robots: 'noindex, nofollow',
    ogType: 'website',
  };
}
