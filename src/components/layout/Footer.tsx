import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#171310] text-[#F5F1EA] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              className="font-serif text-2xl font-semibold tracking-[0.24em] text-[#FAF9F6] inline-block"
            >
              MAISON
            </Link>
            <p className="text-sm text-[#F5F1EA]/70 max-w-sm leading-relaxed">
              Contemporary luxury menswear sculpted around enduring proportions,
              traceable European textiles, and calm architectural tailoring.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] text-[#C5A77D] uppercase">
              Atelier
            </p>
            <ul className="space-y-2.5 text-sm text-[#F5F1EA]/80">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  VirtualFit Showroom
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-white transition-colors">
                  All Collections
                </Link>
              </li>
              <li>
                <Link to="/story" className="hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-medium tracking-[0.18em] text-[#C5A77D] uppercase">
              Client Services
            </p>
            <ul className="space-y-2.5 text-sm text-[#F5F1EA]/80">
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-white transition-colors">
                  Demo Checkout
                </Link>
              </li>
              <li>
                <span className="text-[#F5F1EA]/55">
                  Interactive portfolio showcase · No live dispatch
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F5F1EA]/55">
          <p>© {new Date().getFullYear()} MAISON Atelier. All rights reserved.</p>
          <p>Milan · Paris · Kyoto</p>
        </div>
      </div>
    </footer>
  );
};
