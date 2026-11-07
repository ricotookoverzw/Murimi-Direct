import React from 'react';
import { Package, Check, ShoppingBag, Sparkles, Snowflake, Tractor, ArrowRight } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const SeasonalBoxesSection: React.FC = () => {
  const { products, addToCart, formatPrice, showToast, setIsCartOpen } = useMarketplace();

  // Curated Boxes
  const boxes = [
    {
      id: 'box-family-greens',
      name: 'Harare Family Weekly Harvest Crate',
      tag: 'Best Value',
      priceUSD: 16.50,
      image: '/src/assets/images/farm_produce_box_1794052889672.jpg',
      producer: 'Goromonzi Organic & Mazowe Basin',
      description: 'A bountiful weekly crate featuring 2kg heirloom tomatoes, 3 bunches fresh covo & rugare greens, 1kg rainbow carrots, sweet bell peppers, and 3kg Mazowe valencia oranges.',
      coldChain: false,
      itemsIncluded: [
        '2 kg Sun-Ripened Heirloom Tomatoes',
        '3 Bunches Traditional Covo/Rugare',
        '1 kg Rainbow Heritage Carrots',
        '3 kg Mazowe Sweet Valencia Oranges',
      ],
      productIds: ['prod-heirloom-tomatoes', 'prod-covo-greens', 'prod-rainbow-carrots', 'prod-mazowe-oranges'],
    },
    {
      id: 'box-weekend-braai',
      name: 'Beatrice Prime Braai Meat Selection',
      tag: 'Pasture-Raised',
      priceUSD: 32.00,
      image: '/src/assets/images/butchery_grassfed_meat_1794052889845.jpg',
      producer: 'Beatrice Prime Butchery & Cattle Estate',
      description: 'Hand-selected premium cuts: 1kg 21-day dry-aged grass-fed ribeye steak, 1kg thick-cut heritage pork chops, and 1kg tender Boer goat stew cuts on ice.',
      coldChain: true,
      itemsIncluded: [
        '1 kg 21-Day Dry-Aged Ribeye Steak',
        '1 kg Thick-Cut Farm Pork Chops',
        '1 kg Pasture Boer Goat Stew Pieces',
      ],
      productIds: ['prod-grassfed-ribeye', 'prod-pork-chops', 'prod-boer-goat-stew'],
    },
    {
      id: 'box-farmstead-breakfast',
      name: 'Farmstead Morning Dairy & Egg Pack',
      tag: 'Daily Harvest',
      priceUSD: 11.80,
      image: '/src/assets/images/creamery_dairy_cheese_1794052889924.jpg',
      producer: 'Doma Valley Creamery & Marondera Free-Range',
      description: 'The ultimate wholesome breakfast: 1 full tray (30 large) brown free-range eggs, 2 Litres cream-top raw Jersey milk, and 250g aged clothbound cheddar cheese.',
      coldChain: true,
      itemsIncluded: [
        '1 Tray (30 Large) Pasture Brown Eggs',
        '2 Litres Fresh Cream-Top Jersey Milk',
        '250 g Aged Clothbound Cheddar Wedge',
      ],
      productIds: ['prod-farm-fresh-eggs', 'prod-raw-farm-milk', 'prod-clothbound-cheddar'],
    },
  ];

  const handleAddBundleToCart = (box: typeof boxes[0]) => {
    let added = 0;
    box.productIds.forEach((pId) => {
      const prod = products.find((p) => p.id === pId);
      if (prod) {
        const opt = prod.quantityOptions[0] || { value: 1, label: `1 ${prod.unit}`, multiplier: 1 };
        addToCart(prod, opt, 1);
        added++;
      }
    });
    showToast(`Added "${box.name}" (${added} items) to your basket!`);
    setIsCartOpen(true);
  };

  return (
    <section className="py-12 bg-white border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="max-w-2xl mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-1">
            <span>Community Supported Agriculture (CSA)</span>
            <span aria-hidden="true">·</span>
            <span>Pre-Bundled Farm Savings</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Curated Seasonal Harvest Crates
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Pre-assembled farm bundles packed straight from the fields into insulated reusable delivery crates for Harare kitchens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {boxes.map((box) => (
            <div
              key={box.id}
              className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-16/9 bg-stone-200 overflow-hidden">
                  <img
                    src={box.image}
                    alt={box.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-emerald-900/90 text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-xs">
                    {box.tag}
                  </div>
                  {box.coldChain && (
                    <div className="absolute top-2.5 right-2.5 bg-stone-900/80 text-sky-300 text-[10px] font-medium px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur-xs">
                      <Snowflake className="w-3 h-3 text-sky-400" />
                      Cold-Chain
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="text-[11px] font-semibold text-emerald-800 mb-1 flex items-center gap-1.5">
                    <Tractor className="w-3.5 h-3.5" />
                    <span>{box.producer}</span>
                  </div>

                  <h3 className="text-base font-bold text-stone-900 mb-2 leading-snug">
                    {box.name}
                  </h3>

                  <p className="text-xs text-stone-600 mb-4 leading-relaxed">
                    {box.description}
                  </p>

                  <div className="bg-white rounded-xl p-3 border border-stone-200 space-y-1 mb-4 text-xs">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
                      Includes:
                    </span>
                    {box.itemsIncluded.map((it, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-stone-700">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{it}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="flex items-center justify-between pt-3 border-t border-stone-200 mb-3">
                  <div>
                    <span className="text-[10px] text-stone-400 block">Complete Crate Price</span>
                    <span className="text-xl font-extrabold text-stone-900 tabular-nums">
                      {formatPrice(box.priceUSD)}
                    </span>
                  </div>

                  <button
                    onClick={() => handleAddBundleToCart(box)}
                    className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs active:scale-95 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Whole Crate</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
