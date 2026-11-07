import React from 'react';
import {
  Carrot,
  Apple,
  Beef,
  Egg,
  UtensilsCrossed,
  Flame,
  Fish,
  Milk,
  Wheat,
  Layers,
  Sprout,
  Nut,
  Sparkles,
  Grid,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface CategoryBarProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const { categories, products } = useMarketplace();

  // Helper to render icon for each of the 13 categories
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Carrot':
        return <Carrot className="w-4 h-4" />;
      case 'Apple':
        return <Apple className="w-4 h-4" />;
      case 'Beef':
        return <Beef className="w-4 h-4" />;
      case 'Egg':
        return <Egg className="w-4 h-4" />;
      case 'UtensilsCrossed':
        return <UtensilsCrossed className="w-4 h-4" />;
      case 'Flame':
        return <Flame className="w-4 h-4" />;
      case 'Fish':
        return <Fish className="w-4 h-4" />;
      case 'Milk':
        return <Milk className="w-4 h-4" />;
      case 'Wheat':
        return <Wheat className="w-4 h-4" />;
      case 'Layers':
        return <Layers className="w-4 h-4" />;
      case 'Sprout':
        return <Sprout className="w-4 h-4" />;
      case 'Nut':
        return <Nut className="w-4 h-4" />;
      case 'Sparkles':
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white border-b border-stone-200 sticky top-[73px] z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider shrink-0 hidden lg:inline">
            Aisle Categories:
          </span>

          {/* Interactive filter tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 w-full">
            <button
              onClick={() => onSelectCategory('all')}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>All Raw Groceries</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded ${selectedCategory === 'all' ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-600'}`}>
                {products.length}
              </span>
            </button>

            {categories.map((cat) => {
              const count = products.filter((p) => p.categoryId === cat.id).length;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span className={isSelected ? 'text-white' : 'text-emerald-700'}>
                    {getCategoryIcon(cat.iconName)}
                  </span>
                  <span>{cat.name}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded ${
                        isSelected ? 'bg-emerald-700 text-white' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
