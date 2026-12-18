import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { SeoHead } from '../components/seo/SeoHead';
import { getNotFoundSeo } from '../lib/seo';

interface NotFoundPageProps {
  isProductNotFound?: boolean;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  isProductNotFound = false,
}) => {
  const seo = getNotFoundSeo(isProductNotFound);

  return (
    <div
      data-not-found-page="true"
      className="min-h-screen flex flex-col bg-[#F5F1EA] text-[#211B18]"
    >
      <SeoHead metadata={seo} />
      <Header mode="editorial" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-24 md:py-32 text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.22em] text-[#765D4B]">
          404 · {isProductNotFound ? 'Archive Piece Unavailable' : 'Page Not Found'}
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#171310] [text-wrap:balance]">
          {isProductNotFound ? 'Garment Not Found' : 'This page is not in the atelier archive'}
        </h1>
        <p className="text-sm md:text-base text-[#211B18]/70 max-w-md mx-auto leading-relaxed">
          {isProductNotFound
            ? 'The requested garment is no longer in the active MAISON collection or the link may be outdated.'
            : 'The URL you visited does not correspond to an active collection page or lookbook entry.'}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/collections"
            className="px-6 py-3 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs font-medium tracking-wider inline-flex items-center gap-2 hover:bg-[#171310] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
          >
            <span>Browse Collections</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/"
            className="px-6 py-3 rounded-full border border-[#211B18]/25 text-xs font-medium tracking-wider text-[#171310] hover:bg-[#211B18]/5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211B18]"
          >
            VirtualFit Showroom
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};
