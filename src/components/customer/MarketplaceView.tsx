import React, { useState, useMemo } from 'react';
import { Filter, SlidersHorizontal, Check, RefreshCw, X, Sparkles } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { ProductCard } from './ProductCard';
import { HeroBanner } from './HeroBanner';
import { CategoryBar } from './CategoryBar';

interface MarketplaceViewProps {
  supplierFilterId?: string | null;
  onClearSupplierFilter?: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  supplierFilterId,
  onClearSupplierFilter,
}) => {
  const { products, suppliers, categories } = useMarketplace();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSupplier, setSelectedSupplier] = useState(supplierFilterId || 'all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [organicOnly, setOrganicOnly] = useState(false);
  const [coldChainFilter, setColdChainFilter] = useState<'all' | 'cold' | 'ambient'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'freshest' | 'rating'>('featured');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Sync if supplierFilterId prop changes
  React.useEffect(() => {
    if (supplierFilterId) {
      setSelectedSupplier(supplierFilterId);
    }
  }, [supplierFilterId]);

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchSup = p.supplierName.toLowerCase().includes(q);
          const matchCat = p.categoryName.toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchSup && !matchCat) return false;
        }

        // Category
        if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) {
          return false;
        }

        // Supplier
        if (selectedSupplier !== 'all' && p.supplierId !== selectedSupplier) {
          return false;
        }

        // In Stock
        if (inStockOnly && (!p.isAvailable || p.stockQuantity <= 0)) {
          return false;
        }

        // Organic
        if (organicOnly && !p.isOrganic) {
          return false;
        }

        // Cold Chain
        if (coldChainFilter === 'cold' && !p.coldChainRequired) return false;
        if (coldChainFilter === 'ambient' && p.coldChainRequired) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.retailPrice - b.retailPrice;
        if (sortBy === 'price_desc') return b.retailPrice - a.retailPrice;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'freshest') return b.stockQuantity - a.stockQuantity;
        // Default: featured first
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, searchQuery, selectedCategory, selectedSupplier, inStockOnly, organicOnly, coldChainFilter, sortBy]);

  const activeSupplierObj = suppliers.find((s) => s.id === selectedSupplier);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedSupplier('all');
    setInStockOnly(false);
    setOrganicOnly(false);
    setColdChainFilter('all');
    setSortBy('featured');
    if (onClearSupplierFilter) onClearSupplierFilter();
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== 'all' ||
    selectedSupplier !== 'all' ||
    inStockOnly ||
    organicOnly ||
    coldChainFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <HeroBanner
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      {/* Category Bar */}
      <CategoryBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Main Catalog Container */}
      <div id="marketplace-products" className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Filter & Sorting Controls Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-bold text-stone-900 text-sm">
              {filteredProducts.length} Raw Grocery Items
            </span>

            {/* Active filter badges */}
            {selectedSupplier !== 'all' && activeSupplierObj && (
              <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-semibold">
                <span>Farm: {activeSupplierObj.businessName}</span>
                <button
                  onClick={() => {
                    setSelectedSupplier('all');
                    if (onClearSupplierFilter) onClearSupplierFilter();
                  }}
                  className="hover:text-emerald-950 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="text-stone-500 hover:text-stone-800 underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Quick toggles */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setOrganicOnly(!organicOnly)}
                className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  organicOnly
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-semibold'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                Organic Only
              </button>

              <button
                onClick={() => setInStockOnly(!inStockOnly)}
                className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                  inStockOnly
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-semibold'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                In Stock Now
              </button>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-2">
              <span className="text-stone-500 font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured Fresh</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="freshest">Freshest Harvest Date</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid (3 columns on desktop, 2 on tablet, 1 on mobile) */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-stone-400 bg-white rounded-2xl border border-stone-200 p-8 my-6">
            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-700" />
            <h3 className="font-bold text-stone-700 text-base mb-1">No matching farm produce found</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">
              Try adjusting your search terms, changing the category, or clearing the selected farm filter.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-4 py-2 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 cursor-pointer"
            >
              Show All Produce
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
