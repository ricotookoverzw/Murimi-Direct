import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, Tractor, Truck, Check, Info } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartBreakdown,
    promoCode,
    setPromoCode,
    setIsCheckoutOpen,
    selectedSuburb,
    formatPrice,
    showToast,
  } = useMarketplace();

  const [promoInput, setPromoInput] = useState<string>('');

  if (!isCartOpen) return null;

  // Group cart items by supplier
  const itemsBySupplier = cart.reduce((acc, item) => {
    const sId = item.product.supplierId;
    if (!acc[sId]) {
      acc[sId] = {
        supplierName: item.product.supplierName,
        supplierLocation: item.product.supplierLocation,
        items: [],
      };
    }
    acc[sId].items.push(item);
    return acc;
  }, {} as Record<string, { supplierName: string; supplierLocation: string; items: typeof cart }>);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoCode(promoInput.trim());
    setPromoInput('');
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 md:p-5 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-stone-900 text-base">Your Grocery Basket</h2>
              <span className="text-xs text-stone-500">
                {cart.length === 0 ? 'Basket is empty' : `${cart.length} item(s) from ${cartBreakdown.uniqueSuppliersCount} farm(s)`}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content: Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-stone-400">
              <ShoppingBag className="w-12 h-12 mb-3 opacity-30 text-emerald-700" />
              <h3 className="font-bold text-stone-700 text-base mb-1">Your basket is empty</h3>
              <p className="text-xs text-stone-500 max-w-xs mb-5">
                Explore farm-fresh produce, pasture beef, free-range poultry and farmstead dairy from local Zimbabwean producers.
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 cursor-pointer"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <>
              {/* Multi-Supplier Farm Dispatch Notice */}
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 flex items-start gap-2">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Consolidated Farm Route</span>
                  <span>
                    Delivering to <strong>{selectedSuburb}</strong>. We coordinate cold-chain pickup from all {cartBreakdown.uniqueSuppliersCount} farm(s) in one consolidated drop.
                  </span>
                </div>
              </div>

              {/* Grouped by Supplier */}
              {Object.entries(itemsBySupplier).map(([supplierId, group]) => (
                <div key={supplierId} className="border border-stone-200 rounded-xl overflow-hidden bg-white">
                  <div className="bg-stone-50 px-3.5 py-2 border-b border-stone-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-stone-800">
                      <Tractor className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{group.supplierName}</span>
                    </div>
                    <span className="text-[11px] text-stone-500">{group.supplierLocation}</span>
                  </div>

                  <div className="divide-y divide-stone-100 p-2 space-y-2">
                    {group.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-3 py-2">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 object-cover rounded-lg bg-stone-100 shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-stone-900 truncate">
                            {item.product.name}
                          </h4>
                          <span className="text-[11px] text-stone-500 block">
                            {item.selectedOption.label} · {formatPrice(item.unitPrice)}/each
                          </span>

                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center border border-stone-200 rounded-md bg-stone-50">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                                className="px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-200"
                              >
                                -
                              </button>
                              <span className="px-2 text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                                className="px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-200"
                              >
                                +
                              </button>
                            </div>

                            <span className="text-xs font-bold text-stone-900 tabular-nums">
                              {formatPrice(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Promo Code Input */}
              <div className="border border-stone-200 rounded-xl p-3 bg-stone-50">
                <form onSubmit={handleApplyPromo} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (e.g. MUNDAFRESH)"
                      className="w-full text-xs pl-8 pr-2 py-2 bg-white rounded-lg border border-stone-200 focus:outline-none uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 bg-stone-800 text-white rounded-lg text-xs font-semibold hover:bg-stone-900 cursor-pointer"
                  >
                    Apply
                  </button>
                </form>

                {promoCode && (
                  <div className="mt-2 flex items-center justify-between text-xs text-emerald-800 bg-emerald-50 px-2 py-1 rounded">
                    <span>Applied: <strong>{promoCode}</strong></span>
                    <button
                      onClick={() => setPromoCode('')}
                      className="text-stone-400 hover:text-stone-600 text-[11px] underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer: Pricing Breakdown & Checkout Trigger */}
        {cart.length > 0 && (
          <div className="p-4 md:p-5 border-t border-stone-200 bg-stone-50/80 space-y-3">
            <div className="space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Produce & Goods Subtotal:</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {formatPrice(cartBreakdown.subtotalRetail)}
                </span>
              </div>

              {cartBreakdown.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promotional Discount:</span>
                  <span className="font-semibold tabular-nums">
                    -{formatPrice(cartBreakdown.discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1">
                  <span>Cold-Chain Delivery ({selectedSuburb}):</span>
                  {cartBreakdown.extraSuppliersCount > 0 && (
                    <span className="text-[10px] text-stone-400" title="Includes multi-farm consolidation fee">
                      ({cartBreakdown.uniqueSuppliersCount} farms consolidated)
                    </span>
                  )}
                </div>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {cartBreakdown.deliveryFee === 0 ? 'FREE' : formatPrice(cartBreakdown.deliveryFee)}
                </span>
              </div>

              <div className="pt-2 border-t border-stone-200 flex justify-between text-sm font-bold text-stone-900">
                <span>Total Order Value:</span>
                <span className="text-base text-emerald-900 tabular-nums">
                  {formatPrice(cartBreakdown.totalAmount)}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
