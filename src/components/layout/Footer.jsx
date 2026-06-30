import React from 'react';
import { Link } from 'react-router-dom';
import { Share2, Heart, Star } from 'lucide-react';

const FOOTER_LINKS = {
  Shop: [
    { label: 'Home', to: '/home' },
    { label: 'Drops', to: '/drops' },
    { label: 'Auctions', to: '/auctions' },
    { label: 'Shops', to: '/shops' },
  ],
  Sellers: [
    { label: 'Seller Guide', to: '/seller' },
    { label: 'Open a Shop', to: '/seller' },
    { label: 'Seller Dashboard', to: '/seller' },
  ],
  Support: [
    { label: 'Help Center', to: '/help' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Privacy Policy', to: '/privacy' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[#2C2420] text-[#D4C5B0]">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <span className="rewore-logo text-2xl tracking-widest text-[#FAF7F2]">REWORE</span>
            <p className="mt-3 text-sm text-[#A08060] leading-relaxed max-w-xs">
              Shop secondhand fashion fairly. Connecting vintage lovers with curated pieces and the sellers who find them.
            </p>
            <div className="flex gap-3 mt-5">
              {[Share2, Heart, Star].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="p-2 rounded-xl bg-[#4A3728] text-[#D4C5B0] hover:bg-[#7A5C3E] hover:text-white transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#FAF7F2] mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-[#A08060] hover:text-[#FAF7F2] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-[#4A3728] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#7A5C3E]">
          <p>Copyright 2026 REWORE. All rights reserved.</p>
          <p className="italic font-serif text-[#A08060] text-sm">Shop secondhand fashion fairly.</p>
        </div>
      </div>
    </footer>
  );
}
