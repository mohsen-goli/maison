import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { SeoHead } from '../components/seo/SeoHead';
import { ASSET_MANIFEST, getResponsiveSrcSet } from '../data/assets';
import { getSiteOrigin, getStorySeo } from '../lib/seo';

export const StoryPage: React.FC = () => {
  const storySeo = getStorySeo(getSiteOrigin());

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]">
      <SeoHead metadata={storySeo} />
      <Header mode="editorial" />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 pt-14 pb-16 md:pt-20 md:pb-24">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#765D4B]">
              Brand Manifesto · Est. Milan
            </p>
            <p className="text-sm text-[#765D4B] leading-relaxed">
              MAISON is a fictional portfolio concept. Its brand story, textile origins,
              partnerships and services are illustrative, not real commercial claims.
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium text-[#171310] leading-[1.06] [text-wrap:balance]">
              Quiet architecture for the modern wardrobe.
            </h1>
            <p className="text-base md:text-lg leading-relaxed text-[#211B18]/75">
              MAISON was founded on a direct conviction: menswear should hold its
              composure over decades, never seasons. Every collar roll, shoulder
              slope, and fabric weight is calibrated for calm everyday authority.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 md:mt-16 rounded-3xl overflow-hidden aspect-[16/9] bg-[#EAE5DC]"
          >
            <img
              src={ASSET_MANIFEST.showroom.architecturalInterior}
              srcSet={getResponsiveSrcSet(ASSET_MANIFEST.showroom.architecturalInterior)}
              sizes="(max-width: 1280px) 92vw, 1200px"
              width={1376}
              height={768}
              alt="MAISON flagship architectural gallery"
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </section>

        {/* Three Pillars */}
        <section className="bg-[#FAF9F6] border-y border-[#211B18]/10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-24">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[#765D4B]">
                  01. Material Integrity
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  Traceable Mills
                </h2>
                <p className="text-sm leading-relaxed text-[#211B18]/75">
                  We partner exclusively with family-owned weavers in Biella, Como,
                  and northern Portugal—selecting unbleached long-staple yarns that
                  soften gracefully with wear.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[#765D4B]">
                  02. Spatial Proportion
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  Sculpted Drape
                </h2>
                <p className="text-sm leading-relaxed text-[#211B18]/75">
                  From 280 GSM Supima jersey to double-faced virgin merino, our
                  blocks balance architectural shoulder definition with effortless
                  movement through the chest.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] text-[#765D4B]">
                  03. Digital Fitting
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#171310]">
                  The Spatial Showroom
                </h2>
                <p className="text-sm leading-relaxed text-[#211B18]/75">
                  Our VirtualFit showroom lets clients preview proportions across
                  consistent studio framing as part of this interactive concept; no commissioning service is offered.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Lookbook Diptych */}
        <section className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#EAE5DC]"
              >
                <img
                  src={ASSET_MANIFEST.models.whiteLinenShirt}
                  srcSet={getResponsiveSrcSet(ASSET_MANIFEST.models.whiteLinenShirt)}
                  sizes="(max-width: 1024px) 44vw, 280px"
                  width={896}
                  height={1200}
                  alt="MAISON tailored Normandy linen shirt portrait"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_8%]"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#EAE5DC] mt-8"
              >
                <img
                  src={ASSET_MANIFEST.models.blackJacket}
                  srcSet={getResponsiveSrcSet(ASSET_MANIFEST.models.blackJacket)}
                  sizes="(max-width: 1024px) 44vw, 280px"
                  width={896}
                  height={1200}
                  alt="MAISON double-faced virgin wool overshirt portrait"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_8%]"
                />
              </motion.div>
            </div>

            <div className="lg:col-span-6 lg:pl-8 space-y-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#765D4B]">
                Atelier Philosophy
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#171310] leading-tight [text-wrap:balance]">
                Neutral tones, architectural poise, zero excess.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#211B18]/75">
                Rooted in espresso, warm taupe, alabaster, and charcoal, the MAISON
                palette is deliberately interchangeable—allowing every shirt, knit,
                and coat to layer seamlessly across seasons.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/"
                  className="px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider inline-flex items-center gap-2 hover:bg-[#171310] transition-colors"
                >
                  <span>Open VirtualFit Showroom</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/collections"
                  className="px-6 py-3 rounded-full border border-[#211B18]/25 text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors"
                >
                  Browse Collection
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
