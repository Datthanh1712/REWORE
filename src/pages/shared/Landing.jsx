import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import { ArrowRight, Gavel, Clock, Star, Shield } from 'lucide-react';

const FEATURES = [
  { icon: Clock, title: 'Hold System', desc: '30-minute exclusive hold so serious buyers can complete purchases fairly.' },
  { icon: Gavel, title: 'Live Auctions', desc: 'Real-time bidding on rare and highly sought-after vintage pieces.' },
  { icon: Star, title: 'Credit Score', desc: 'Trust-based scoring that rewards reliable buyers and sellers.' },
  { icon: Shield, title: 'Verified Sellers', desc: 'All shops are vetted and rated by the community.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Hero */}
      <div className="relative min-h-screen flex flex-col">
        <nav className="flex items-center justify-between px-8 py-5">
          <span className="rewore-logo text-2xl tracking-widest">REWORE</span>
          <div className="flex gap-3">
            <Link to="/home"><Button variant="ghost" size="sm">Browse</Button></Link>
            <Link to="/home"><Button variant="primary" size="sm">Shop Now</Button></Link>
          </div>
        </nav>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
          <span className="inline-flex items-center gap-2 bg-[#F2EDE4] text-[#7A5C3E] text-xs font-semibold px-4 py-2 rounded-full mb-8 uppercase tracking-widest">
            ✨ Secondhand, Done Right
          </span>
          <h1 className="font-serif text-6xl sm:text-7xl font-bold text-[#2C2420] max-w-3xl leading-tight">
            Fashion worth<br />
            <span className="italic text-[#7A5C3E]">wearing again.</span>
          </h1>
          <p className="text-[#A08060] text-lg mt-6 max-w-lg leading-relaxed">
            Buy and sell secondhand fashion with built-in trust, fair hold systems, and real-time auctions.
          </p>
          <div className="flex gap-4 mt-10">
            <Link to="/home">
              <Button variant="primary" size="xl" iconRight={<ArrowRight size={18} />}>Start Shopping</Button>
            </Link>
            <Link to="/seller">
              <Button variant="outline" size="xl">Open a Shop</Button>
            </Link>
          </div>
        </div>
        {/* Decorative background */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#E8DFD0] rounded-full opacity-40 blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4C5B0] rounded-full opacity-30 blur-3xl transform -translate-x-1/2 translate-y-1/2" />
        </div>
      </div>

      {/* Features */}
      <section className="bg-[#2C2420] py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-serif text-4xl font-bold text-[#FAF7F2] text-center mb-12">
            Built for the way Gen Z shops.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[#3A2E29] rounded-2xl p-5 hover:bg-[#4A3728] transition-colors">
                <div className="w-10 h-10 bg-[#4A3728] rounded-xl flex items-center justify-center mb-4">
                  <Icon size={18} className="text-[#E8C97A]" />
                </div>
                <h3 className="text-sm font-semibold text-[#FAF7F2] mb-2">{title}</h3>
                <p className="text-xs text-[#A08060] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <h2 className="font-serif text-4xl font-bold text-[#2C2420] mb-4">Ready to explore?</h2>
        <p className="text-[#A08060] mb-8 max-w-md mx-auto">Join thousands of fashion lovers buying and selling secondhand with confidence.</p>
        <Link to="/home">
          <Button variant="primary" size="xl">Browse the Market</Button>
        </Link>
      </section>

      {/* Footer tagline */}
      <div className="border-t border-[#E8DFD0] py-6 text-center">
        <span className="font-serif italic text-[#A08060]">Shop secondhand fashion fairly.</span>
      </div>
    </div>
  );
}
