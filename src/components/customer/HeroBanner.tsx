import React from 'react';
import { Search, ShieldCheck, Sparkles, Truck, Users } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface HeroBannerProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (catId: string) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}) => {
  const { categories, suppliers, setIsSupplierRegisterOpen, selectedSuburb } = useMarketplace();

  return (
    <section className="relative overflow-hidden bg-stone-900 text-white border-b border-stone-800">
      {/* Background with measured contrast scrim as per frontend design guidelines */}
      <div className="absolute inset-0 z-0">
        <img
          src="/src/assets/images/hero_farm_harvest_1794052887108.jpg"
          alt="Fresh farm produce and harvest at dawn"
          className="w-full h-full object-cover object-center opacity-30"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/85 to-stone-900/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        <div className="max-w-3xl">
          {/* Natural editorial kicker */}
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-3 tracking-wide uppercase">
            <span>Direct Farm-To-Kitchen</span>
            <span aria-hidden="true">·</span>
            <span>Harare, Zimbabwe</span>
            <span aria-hidden="true">·</span>
            <span>Delivering to {selectedSuburb}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4 text-balance leading-tight">
            Fresh raw cooking ingredients, direct from the producer.
          </h1>

          <p className="text-stone-300 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
            Order fresh agricultural produce, pasture-raised meats, farm dairy, and raw staples directly from farmers in Mazowe, Goromonzi, Marondera, and Beatrice. Real retail grocery prices, zero unnecessary middlemen.
          </p>

          {/* Functional Search Bar */}
          <div className="bg-white p-2 rounded-xl shadow-2xl flex flex-col sm:flex-row items-stretch gap-2 mb-6">
            <div className="relative flex-1 flex items-center">
              <Search className="w-5 h-5 text-stone-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search heirloom tomatoes, dry-aged ribeye, farm eggs, raw milk, honey..."
                className="w-full px-3 py-2.5 text-stone-900 text-sm focus:outline-none placeholder:text-stone-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-2 text-xs text-stone-400 hover:text-stone-600 mr-2"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2.5 bg-stone-100 text-stone-800 text-xs font-medium rounded-lg border border-stone-200 focus:outline-none cursor-pointer"
              >
                <option value="all">All 13 Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  // Focus products section
                  const el = document.getElementById('marketplace-products');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                Browse Produce
              </button>
            </div>
          </div>

          {/* Trust Value Badges (Natural editorial, zero candy pill sandwich) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-stone-300 pt-2 border-t border-stone-800/80">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-white block">Direct to Farmer</span>
                <span className="text-[11px] text-stone-400">Fairer farmgate prices</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-white block">Cold-Chain Fleet</span>
                <span className="text-[11px] text-stone-400">2°C–4°C chilled transit</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-white block">EcoCash & Card</span>
                <span className="text-[11px] text-stone-400">Secure checkout in USD/ZiG</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-white block">Harvest Freshness</span>
                <span className="text-[11px] text-stone-400">Packed &lt; 24h of harvest</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
