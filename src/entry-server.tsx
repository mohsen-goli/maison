import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import { SsrSeoProvider, type SsrSeoCollector } from './components/seo/SeoHead';
import { PRODUCTS } from './data/products';
import { DEFAULT_SITE_URL, type SeoMetadata } from './lib/seo';

export interface PrerenderResult {
  html: string;
  seo: SeoMetadata | null;
}

export function renderRoute(url: string): PrerenderResult {
  const collector: SsrSeoCollector = { metadata: null };
  const html = renderToString(
    <SsrSeoProvider collector={collector}>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </SsrSeoProvider>
  );
  return { html, seo: collector.metadata };
}

export function getPrerenderRoutes() {
  const productSlugs = PRODUCTS.map((p) => ({
    id: p.id,
    slug: p.slug,
  }));

  return {
    siteUrl: DEFAULT_SITE_URL,
    productSlugs,
    indexablePaths: [
      '/',
      '/collections',
      '/story',
      ...productSlugs.map((p) => `/product/${p.slug}`),
    ],
    nonIndexablePaths: ['/cart', '/checkout', '/404'],
  };
}
