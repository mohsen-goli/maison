import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ASSET_MANIFEST, getResponsiveSrcSet } from '../data/assets';
import { PRODUCTS } from '../data/products';
import { Footer } from '../components/layout/Footer';
import { ProductCard } from '../components/products/ProductCard';
import { SeoHead } from '../components/seo/SeoHead';
import { VirtualFitShowroom } from '../components/showroom/VirtualFitShowroom';
import { getHomeSeo, getSiteOrigin } from '../lib/seo';

export const HomePage: React.FC = () => {
  const editorialRef = useRef<HTMLDivElement | null>(null);

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 3);

  const scrollToEditorial = () => {
    editorialRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const seo = getHomeSeo(getSiteOrigin());

  return (
    <div className="min-h-screen bg-[#F5F1EA] text-[#211B18]">
      <SeoHead metadata={seo} />
      {/* Primary 100svh VirtualFit Spatial Showroom */}
      <VirtualFitShowroom onExploreClick={scrollToEditorial} />

      {/* Restrained Ivory Editorial Collection Preview */}
      <main ref={editorialRef} className="bg-[#F5F1EA]">
        {/* Section 1: Featured Atelier Essentials (3-Column Grid) */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#211B18]/10">
            <div className="space-y-3 max-w-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
                Autumn / Winter Archive
              </p>
              <h1 className="font-serif text-3xl md:text-5xl font-medium text-[#171310] leading-[1.1] [text-wrap:balance]">
                Refined Everyday Silhouettes
              </h1>
            </div>

            <Link
              to="/collections"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#171310] hover:text-[#765D4B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>View Full Collection ({PRODUCTS.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Section 2: Architectural Campaign & Provenance Split */}
        <section className="bg-[#FAF9F6] border-y border-[#211B18]/10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 rounded-2xl overflow-hidden bg-[#EAE5DC] min-h-[340px]"
              >
                <img
                  src={ASSET_MANIFEST.showroom.architecturalInterior}
                  srcSet={getResponsiveSrcSet(ASSET_MANIFEST.showroom.architecturalInterior)}
                  sizes="(max-width: 1024px) 92vw, 60vw"
                  width={1376}
                  height={768}
                  alt="MAISON Milanese travertine atelier interior"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </motion.div>

              <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
                <div className="space-y-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
                    The MAISON Standard
                  </p>
                  <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171310] leading-tight [text-wrap:balance]">
                    Designed around permanence, weight, and natural drape.
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#211B18]/75">
                    Every MAISON garment begins at the yarn level—from extra-long-staple
                    Supima cotton jerseys and heavyweight Portuguese loopback to
                    double-faced virgin merino woven in northern Italy.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#211B18]/10">
                  <div>
                    <p className="font-serif text-2xl md:text-3xl font-medium tabular-nums text-[#171310]">
                      500 GSM
                    </p>
                    <p className="text-xs text-[#211B18]/60 mt-1">
                      Double-faced fleece
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl md:text-3xl font-medium tabular-nums text-[#171310]">
                      100%
                    </p>
                    <p className="text-xs text-[#211B18]/60 mt-1">
                      Normandy flax linen
                    </p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl md:text-3xl font-medium tabular-nums text-[#171310]">
                      24-Step
                    </p>
                    <p className="text-xs text-[#211B18]/60 mt-1">
                      Tailored block cut
                    </p>
                  </div>
                </div>

                <div>
                  <Link
                    to="/story"
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider hover:bg-[#171310] transition-colors"
                  >
                    <span>Explore Our Story</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
