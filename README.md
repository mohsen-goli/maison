# MAISON

MAISON is a fictional menswear storefront and interactive frontend portfolio concept. It explores product discovery, editorial storytelling and a simulated shopping journey; product descriptions, prices, availability, provenance and brand partnerships are illustrative.

## Experience

- Browse and filter a local catalog, search products, and explore product details, colors, sizes and the size guide.
- Use the VirtualFit spatial showroom to explore preselected, image-based outfit looks and accessories. The ambient backdrop uses a perspective-projected 2D canvas; it is not a WebGL garment simulation or personalized fitting system.
- Save favorites and manage a shopping bag persisted in browser storage, then generate a simulated checkout preview.
- Navigate prerendered collection, product and story pages with route-specific SEO metadata.

This is a demo: **no real payments are processed, no live inventory is managed, no orders are fulfilled, and no actual personalized garment fitting is provided.**

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Zustand and Motion. Product and look data are maintained locally in `src/data`.

## Getting started

Use Node.js **22.12 or newer** (the locked Vite version also supports Node 20.19+ on the Node 20 line) and npm. The repository includes `package-lock.json`; the commands below use npm. A Bun lockfile is also present, but the npm workflow below is the one documented here.

```sh
npm ci
npm run dev
```

Vite serves the development app on port 3000 by default.

## Checks and build

```sh
npm run lint       # TypeScript check: tsc --noEmit; not an ESLint check
npx tsc --noEmit    # Equivalent explicit type check
npm run build      # Client build, SSR build and static prerender
npm run preview    # Preview the built site locally
```

The build outputs the static site to `dist`. It also regenerates `public/sitemap.xml`; review any resulting tracked-file changes. No automated test suite is currently configured in the repository.

## Prerendering and SEO

`src/entry-server.tsx` renders the home, collection, story, product, cart, checkout and 404 routes. `scripts/prerender.mjs` injects route metadata and JSON-LD into the built HTML, validates product IDs/slugs and referenced WebP assets, and generates the sitemap. Cart, checkout and 404 pages are marked non-indexable. Client navigation updates metadata through `SeoHead`.

## Environment and deployment

`VITE_SITE_URL` is optional and should be the HTTPS origin used for canonical URLs, social metadata and the generated sitemap. If it is absent or invalid, the app falls back to the production Vercel origin defined in `src/lib/seo.ts`. This is a build-time Vite variable and is public; do not put secrets in `VITE_` variables. `public/robots.txt` currently contains a fixed production sitemap URL and must be reviewed separately if the site is hosted on another origin.

The app is deployed as a static Vercel site. `vercel.json` configures clean URLs and caching/content-type headers. The demo does not require a Gemini API key or an application backend.
