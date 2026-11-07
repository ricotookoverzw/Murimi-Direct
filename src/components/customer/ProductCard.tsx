import React, { useState } from 'react';
import { ShoppingBag, Snowflake, Star, Check, AlertCircle } from 'lucide-react';
import { Product, QuantityOption } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setSelectedProductForDetail, formatPrice } = useMarketplace();

  // Selected quantity option from product's preset list
  const [selectedOption, setSelectedOption] = useState<QuantityOption>(
    product.quantityOptions[0] || { value: 1, label: `1 ${product.unit}`, multiplier: 1 }
  );

  const [quantity, setQuantity] = useState<number>(1);
  const [imgError, setImgError] = useState<boolean>(false);

  // Calculated option price
  const activeRetailPrice = Number((product.retailPrice * selectedOption.multiplier).toFixed(2));

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.isAvailable || product.stockQuantity <= 0) return;
    addToCart(product, selectedOption, quantity);
  };

  return (
    <div
      onClick={() => setSelectedProductForDetail(product)}
      className="group bg-white rounded-xl border border-stone-200 hover:border-emerald-700/50 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden cursor-pointer"
    >
      <div>
        {/* Product Photograph (65%-75% of upper card) */}
        <div className="relative aspect-4/3 w-full bg-stone-100 overflow-hidden">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-stone-100 text-stone-400 p-4">
              <span className="text-xs font-medium text-stone-500">{product.name}</span>
            </div>
          )}

          {/* Quiet origin & cold chain indicators on top corners */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            {product.coldChainRequired ? (
              <span className="bg-stone-900/80 backdrop-blur-xs text-sky-300 text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1 shadow-xs">
                <Snowflake className="w-3 h-3 text-sky-400" />
                Cold-Chain
              </span>
            ) : (
              <span className="bg-stone-900/75 backdrop-blur-xs text-stone-200 text-[11px] px-2 py-0.5 rounded">
                Farm-Direct
              </span>
            )}

            {!product.isAvailable || product.stockQuantity <= 0 ? (
              <span className="bg-amber-900/90 text-amber-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                Harvest Sold Out
              </span>
            ) : product.stockQuantity < 15 ? (
              <span className="bg-rose-900/90 text-rose-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                Only {product.stockQuantity} left
              </span>
            ) : (
              <span className="bg-emerald-950/80 text-emerald-300 text-[11px] font-medium px-2 py-0.5 rounded">
                In Stock
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4">
          {/* Metadata: Supplier & Origin with clean typographic separator (No pill badges) */}
          <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-1.5 truncate">
            <span className="font-semibold text-emerald-800 truncate">{product.supplierName}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{product.supplierLocation}</span>
          </div>

          {/* Product Title */}
          <h3 className="font-bold text-stone-900 text-base leading-snug group-hover:text-emerald-800 transition-colors line-clamp-1 mb-1">
            {product.name}
          </h3>

          {/* Harvest freshness indicator */}
          <p className="text-xs text-stone-500 line-clamp-1 mb-3">
            {product.harvestDate}
          </p>

          {/* Quantity Variant Selector (Allows purchasing e.g. 500g, 1kg, 2kg, 5kg, 1 tray, 10L) */}
          <div className="mb-3" onClick={(e) => e.stopPropagation()}>
            <label className="block text-[11px] font-medium text-stone-500 mb-1">
              Select Package / Weight:
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {product.quantityOptions.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedOption(opt)}
                  className={`text-left px-2 py-1 text-xs rounded border transition-colors ${
                    selectedOption.label === opt.label
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-900 font-semibold'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300'
                  }`}
                >
                  <span className="truncate block">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Price and Add To Cart */}
      <div className="p-4 pt-0">
        <div className="flex items-end justify-between gap-3 pt-3 border-t border-stone-100">
          <div>
            <span className="text-[11px] text-stone-500 block">Retail Price</span>
            <div className="text-lg font-bold text-stone-900 tabular-nums">
              {formatPrice(activeRetailPrice)}
            </div>
          </div>

          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {/* Quantity Counter */}
            <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50 overflow-hidden">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-2 py-1 text-xs text-stone-600 hover:bg-stone-200 transition-colors"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="px-2 text-xs font-semibold text-stone-800 tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-2 py-1 text-xs text-stone-600 hover:bg-stone-200 transition-colors"
              >
                +
              </button>
            </div>

            {/* Add to Cart button */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.isAvailable || product.stockQuantity <= 0}
              className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                !product.isAvailable || product.stockQuantity <= 0
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  : 'bg-emerald-800 text-white hover:bg-emerald-900 active:scale-95 shadow-xs cursor-pointer'
              }`}
              title="Add to shopping basket"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
