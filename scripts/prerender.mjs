import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function buildHeadTags(seo) {
  const lines = [];
  lines.push(`<title>${escapeHtmlText(seo.title)}</title>`);
  lines.push(
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`
  );
  lines.push(`<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" />`);

  if (seo.canonical) {
    lines.push(
      `<link rel="canonical" href="${escapeHtmlAttr(seo.canonical)}" />`
    );
  }

  lines.push(`<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" />`);
  lines.push(`<meta property="og:site_name" content="MAISON" />`);
  lines.push(`<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`);
  lines.push(
    `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`
  );

  if (seo.ogUrl ?? seo.canonical) {
    lines.push(
      `<meta property="og:url" content="${escapeHtmlAttr(seo.ogUrl ?? seo.canonical)}" />`
    );
  }

  if (seo.ogImage) {
    lines.push(
      `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" />`
    );
    lines.push(
      `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt ?? seo.title)}" />`
    );
  }

  lines.push(
    `<meta name="twitter:card" content="${seo.ogImage ? 'summary_large_image' : 'summary'}" />`
  );
  lines.push(
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`
  );
  lines.push(
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`
  );

  if (seo.ogImage) {
    lines.push(
      `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImage)}" />`
    );
  }

  if (Array.isArray(seo.jsonLd)) {
    for (const item of seo.jsonLd) {
      lines.push(
        `<script type="application/ld+json" data-maison-seo="true">${safeJsonLd(item)}</script>`
      );
    }
  }

  return lines.join('\n    ');
}

function stripBaseSeoPlaceholders(templateHtml) {
  return templateHtml
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name=["']description["'][\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+property=["']og:[^"']+["'][\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name=["']twitter:[^"']+["'][\s\S]*?\/>\s*/gi, '')
    .replace(/<link\s+rel=["']canonical["'][\s\S]*?\/>\s*/gi, '')
    .replace(/<meta\s+name=["']robots["'][\s\S]*?\/>\s*/gi, '');
}

function injectIntoTemplate(templateHtml, appHtml, seo) {
  let out = stripBaseSeoPlaceholders(templateHtml);
  const headTags = buildHeadTags(seo);

  out = out.replace(
    /(<meta\s+name=["']viewport["'][^>]*\/>)/i,
    `$1\n    ${headTags}`
  );
  out = out.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`
  );

  return out;
}

function buildSitemapXml(siteUrl, indexablePaths) {
  const base = siteUrl.replace(/\/+$/, '');
  const urls = indexablePaths.map((routePath) => {
    const loc = routePath === '/' ? `${base}/` : `${base}${routePath}`;
    return `  <url>\n    <loc>${escapeHtmlText(loc)}</loc>\n  </url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

async function main() {
  try {
    const templateHtml = await fs.readFile(
      path.join(DIST_DIR, 'index.html'),
      'utf8'
    );
    const ssrEntryFile = path.join(SSR_DIR, 'entry-server.js');
    const ssrModule = await import(pathToFileURL(ssrEntryFile).href);
    const { renderRoute, getPrerenderRoutes } = ssrModule;

    const { siteUrl, productSlugs, indexablePaths, nonIndexablePaths } =
      getPrerenderRoutes();

    // Verify product slug & ID uniqueness
    const uniqueSlugs = new Set(productSlugs.map((p) => p.slug));
    const uniqueIds = new Set(productSlugs.map((p) => p.id));
    if (
      uniqueSlugs.size !== productSlugs.length ||
      uniqueIds.size !== productSlugs.length
    ) {
      throw new Error('Duplicate product slugs or IDs detected during prerender.');
    }

    // Read generated dist/assets filenames to ensure SSR-resolved asset paths exist in client bundle
    const distAssetFiles = new Set(
      await fs.readdir(path.join(DIST_DIR, 'assets'))
    );

    const allRoutes = [...indexablePaths, ...nonIndexablePaths];
    for (const routePath of allRoutes) {
      const { html, seo } = renderRoute(routePath);
      if (!seo) {
        throw new Error(`Missing SeoHead metadata while rendering route: ${routePath}`);
      }

      const fullHtml = injectIntoTemplate(templateHtml, html, seo);

      // Verify any /assets/*.webp URLs emitted in SSR HTML or metadata exist in dist/assets
      const assetRefs = fullHtml.match(/\/assets\/[A-Za-z0-9._-]+\.webp/g) ?? [];
      for (const ref of assetRefs) {
        const filename = ref.replace('/assets/', '');
        if (!distAssetFiles.has(filename)) {
          throw new Error(
            `Broken asset reference in prerendered route ${routePath}: ${ref}`
          );
        }
      }

      let outFile;
      if (routePath === '/') {
        outFile = path.join(DIST_DIR, 'index.html');
      } else if (routePath === '/404') {
        outFile = path.join(DIST_DIR, '404.html');
      } else {
        const cleanSegment = routePath.replace(/^\/+/, '');
        outFile = path.join(DIST_DIR, cleanSegment, 'index.html');
      }

      await fs.mkdir(path.dirname(outFile), { recursive: true });
      await fs.writeFile(outFile, fullHtml, 'utf8');
    }

    const sitemapXml = buildSitemapXml(siteUrl, indexablePaths);
    await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
    await fs.mkdir(PUBLIC_DIR, { recursive: true });
    await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

    console.log(
      `[prerender] Rendered ${allRoutes.length} routes (${productSlugs.length} products) and generated sitemap.xml.`
    );
  } finally {
    await fs.rm(SSR_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
