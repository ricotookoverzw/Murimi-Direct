import React, { useState } from 'react';
import { X, Snowflake, ShieldCheck, MapPin, Tractor, ShoppingBag, Send, Star, Clock } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { QuantityOption } from '../../types';

export const ProductDetailModal: React.FC = () => {
  const {
    selectedProductForDetail,
    setSelectedProductForDetail,
    addToCart,
    suppliers,
    formatPrice,
    showToast,
  } = useMarketplace();

  if (!selectedProductForDetail) return null;

  const product = selectedProductForDetail;
  const supplier = suppliers.find((s) => s.id === product.supplierId);

  const [selectedOption, setSelectedOption] = useState<QuantityOption>(
    product.quantityOptions[0] || { value: 1, label: `1 ${product.unit}`, multiplier: 1 }
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [question, setQuestion] = useState<string>('');
  const [questionSent, setQuestionSent] = useState<boolean>(false);

  const activeRetailPrice = Number((product.retailPrice * selectedOption.multiplier).toFixed(2));

  const handleAddToCart = () => {
    addToCart(product, selectedOption, quantity);
    setSelectedProductForDetail(null);
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setQuestionSent(true);
    showToast(`Inquiry forwarded directly to ${product.supplierName}!`);
    setTimeout(() => {
      setQuestion('');
      setQuestionSent(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-stone-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          onClick={() => setSelectedProductForDetail(null)}
          className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full bg-white/80 hover:bg-white text-stone-700 shadow-sm cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image & Cold-Chain Badge */}
          <div className="relative aspect-4/3 md:aspect-auto md:h-full bg-stone-100">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {product.coldChainRequired && (
              <div className="absolute bottom-3 left-3 bg-stone-900/90 text-sky-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 backdrop-blur-xs">
                <Snowflake className="w-3.5 h-3.5 text-sky-400" />
                <span>Cold-Chain Transit Guaranteed (2°C–4°C)</span>
              </div>
            )}
          </div>

          {/* Details & Purchase Section */}
          <div className="p-6 md:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
            <div>
              {/* Category & Farm Origin */}
              <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-2">
                <span className="font-semibold text-emerald-800">{product.categoryName}</span>
                <span aria-hidden="true">·</span>
                <MapPin className="w-3 h-3 text-stone-400" />
                <span>{product.supplierLocation}</span>
              </div>

              <h2 className="text-2xl font-bold text-stone-900 leading-tight mb-2">
                {product.name}
              </h2>

              {/* Freshness & Stock info */}
              <div className="flex items-center gap-3 text-xs text-stone-600 mb-4 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-1 text-emerald-700 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{product.harvestDate}</span>
                </div>
                <span>·</span>
                <span className="text-stone-500">
                  Stock: <strong>{product.stockQuantity} {product.unit}s available</strong>
                </span>
              </div>

              <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-5">
                {product.description}
              </p>

              {/* Package / Weight Selection */}
              <div className="mb-5">
                <label className="block text-xs font-semibold text-stone-800 mb-2">
                  Select Unit / Weight:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {product.quantityOptions.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedOption(opt)}
                      className={`text-left px-3 py-2 text-xs rounded-lg border transition-all cursor-pointer ${
                        selectedOption.label === opt.label
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold shadow-xs'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-[11px] text-stone-500">
                        {formatPrice(Number((product.retailPrice * opt.multiplier).toFixed(2)))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Meet the Producer snippet */}
              {supplier && (
                <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200 mb-5">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Tractor className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="text-xs font-bold text-stone-900">{supplier.businessName}</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-medium px-1.5 py-0.5 rounded ml-auto">
                      {supplier.farmingMethod}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600 line-clamp-2">
                    {supplier.description}
                  </p>
                </div>
              )}

              {/* Direct Farmer Inquiries */}
              <div className="border-t border-stone-100 pt-4 mb-4">
                <p className="text-xs font-semibold text-stone-800 mb-1.5 flex items-center gap-1.5">
                  <span>Questions about this harvest?</span>
                </p>
                <form onSubmit={handleSendQuestion} className="flex gap-2">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about slaughter date, pest spray, storage..."
                    className="flex-1 text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                    disabled={questionSent}
                  />
                  <button
                    type="submit"
                    disabled={questionSent || !question.trim()}
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-lg text-xs font-medium cursor-pointer disabled:opacity-50 flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>{questionSent ? 'Sent' : 'Ask'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Bottom purchase bar */}
            <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] text-stone-500 block">Total for {quantity} × {selectedOption.label}</span>
                <span className="text-xl font-bold text-stone-900 tabular-nums">
                  {formatPrice(Number((activeRetailPrice * quantity).toFixed(2)))}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-xs font-semibold hover:bg-stone-200 text-stone-700"
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-3 py-2 text-xs font-semibold hover:bg-stone-200 text-stone-700"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!product.isAvailable || product.stockQuantity <= 0}
                  className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-xs rounded-lg flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Basket</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
