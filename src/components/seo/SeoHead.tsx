import React, { createContext, useContext, useLayoutEffect } from 'react';
import { SITE_NAME, type SeoMetadata } from '../../lib/seo';

export interface SsrSeoCollector {
  metadata: SeoMetadata | null;
}

const SsrSeoContext = createContext<SsrSeoCollector | null>(null);

export const SsrSeoProvider: React.FC<{
  collector: SsrSeoCollector;
  children: React.ReactNode;
}> = ({ collector, children }) => (
  <SsrSeoContext.Provider value={collector}>{children}</SsrSeoContext.Provider>
);

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string | undefined
) {
  const existing = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`
  );
  if (!content) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('content', content);
  } else {
    const el = document.createElement('meta');
    el.setAttribute(attr, key);
    el.setAttribute('content', content);
    document.head.appendChild(el);
  }
}

function upsertCanonical(href: string | undefined) {
  const existing = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
  } else {
    const el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    el.setAttribute('href', href);
    document.head.appendChild(el);
  }
}

function syncJsonLdScripts(jsonLd?: Array<Record<string, unknown>>) {
  const prev = document.head.querySelectorAll(
    'script[type="application/ld+json"][data-maison-seo="true"]'
  );
  prev.forEach((node) => node.remove());

  if (!jsonLd || jsonLd.length === 0) return;
  for (const item of jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-maison-seo', 'true');
    script.textContent = JSON.stringify(item);
    document.head.appendChild(script);
  }
}

export const SeoHead: React.FC<{ metadata: SeoMetadata }> = ({ metadata }) => {
  const ssrCollector = useContext(SsrSeoContext);
  if (ssrCollector) {
    ssrCollector.metadata = metadata;
  }

  useLayoutEffect(() => {
    document.title = metadata.title;
    upsertMetaTag('name', 'description', metadata.description);
    upsertMetaTag('name', 'robots', metadata.robots);
    upsertCanonical(metadata.canonical);

    upsertMetaTag('property', 'og:type', metadata.ogType);
    upsertMetaTag('property', 'og:site_name', SITE_NAME);
    upsertMetaTag('property', 'og:title', metadata.title);
    upsertMetaTag('property', 'og:description', metadata.description);
    upsertMetaTag('property', 'og:url', metadata.ogUrl ?? metadata.canonical);
    upsertMetaTag('property', 'og:image', metadata.ogImage);
    upsertMetaTag(
      'property',
      'og:image:alt',
      metadata.ogImage ? metadata.ogImageAlt ?? metadata.title : undefined
    );

    upsertMetaTag(
      'name',
      'twitter:card',
      metadata.ogImage ? 'summary_large_image' : 'summary'
    );
    upsertMetaTag('name', 'twitter:title', metadata.title);
    upsertMetaTag('name', 'twitter:description', metadata.description);
    upsertMetaTag('name', 'twitter:image', metadata.ogImage);

    syncJsonLdScripts(metadata.jsonLd);
  }, [metadata]);

  return null;
};
