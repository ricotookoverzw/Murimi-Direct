import React, { useState } from 'react';
import { X, User, MapPin, Package, Clock, RotateCcw, ChevronRight, Phone, Mail, Shield, Check } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const CustomerAccountModal: React.FC = () => {
  const {
    isAccountModalOpen,
    setIsAccountModalOpen,
    currentUser,
    orders,
    formatPrice,
    setActiveTrackingOrderId,
    addToCart,
    products,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');

  if (!isAccountModalOpen) return null;

  const customerOrders = orders.filter((o) => o.customerId === currentUser.id);

  const handleReorder = (order: typeof orders[0]) => {
    let count = 0;
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.isAvailable) {
        const opt = prod.quantityOptions[0] || { value: 1, label: item.unitLabel, multiplier: 1 };
        addToCart(prod, opt, item.quantity);
        count++;
      }
    });
    showToast(`Re-added ${count} farm product(s) to your basket`);
    setIsAccountModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">{currentUser.name}</h2>
              <span className="text-xs text-stone-500">
                {currentUser.phone} · {currentUser.email}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsAccountModalOpen(false)}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-stone-200 px-6 pt-3 bg-stone-50/50 gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'orders'
                ? 'text-emerald-800 border-b-2 border-emerald-800 font-bold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Order History ({customerOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'addresses'
                ? 'text-emerald-800 border-b-2 border-emerald-800 font-bold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Saved Harare Addresses
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'profile'
                ? 'text-emerald-800 border-b-2 border-emerald-800 font-bold'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Profile & Support
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6 max-h-[70vh] overflow-y-auto">
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {customerOrders.length === 0 ? (
                <div className="text-center py-10 text-stone-400">
                  <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-xs">No orders placed yet.</p>
                </div>
              ) : (
                customerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="border border-stone-200 rounded-xl p-4 bg-white hover:border-stone-300 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100 text-xs">
                      <div>
                        <span className="font-bold text-stone-900 font-mono text-sm">{ord.orderNumber}</span>
                        <div className="text-[11px] text-stone-500">
                          {new Date(ord.createdAt).toLocaleDateString()} · {ord.items.length} items
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-800 capitalize">
                          {ord.status.replace(/_/g, ' ')}
                        </span>
                        <span className="font-extrabold text-stone-900 tabular-nums">
                          {formatPrice(ord.totalAmount)}
                        </span>
                      </div>
                    </div>

                    {/* Items preview */}
                    <div className="py-3 text-xs text-stone-600 space-y-1">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-[11px]">
                          <span className="truncate max-w-xs">{it.quantity} × {it.productName} ({it.unitLabel})</span>
                          <span className="text-stone-400 shrink-0">{it.supplierName}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setIsAccountModalOpen(false);
                          setActiveTrackingOrderId(ord.id);
                        }}
                        className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Track Delivery Progress</span>
                      </button>

                      <button
                        onClick={() => handleReorder(ord)}
                        className="px-3 py-1.5 bg-stone-100 hover:bg-emerald-50 text-stone-800 hover:text-emerald-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-3">
              {currentUser.savedAddresses && currentUser.savedAddresses.length > 0 ? (
                currentUser.savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-4 border border-stone-200 rounded-xl bg-stone-50 flex items-start justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 font-bold text-stone-900">
                        <MapPin className="w-4 h-4 text-emerald-700" />
                        <span>{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-stone-700 mt-1">{addr.street}, {addr.suburb}, {addr.city}</p>
                      {addr.deliveryNotes && (
                        <p className="text-stone-400 text-[11px] mt-0.5">{addr.deliveryNotes}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-stone-500">No saved addresses.</p>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 border border-stone-200 rounded-xl bg-stone-50 space-y-2">
                <span className="font-bold text-stone-900 block">Personal Details</span>
                <p className="text-stone-600">Name: {currentUser.name}</p>
                <p className="text-stone-600">Email: {currentUser.email}</p>
                <p className="text-stone-600">Phone: {currentUser.phone}</p>
                <p className="text-stone-600">Role: <strong className="capitalize">{currentUser.role}</strong></p>
              </div>

              <div className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/70 space-y-2">
                <span className="font-bold text-emerald-950 block">Customer Support & Dispatch Help</span>
                <p className="text-stone-700">
                  Need assistance with an order, cold-chain inquiry, or delivery time slot?
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <div className="flex items-center gap-1.5 text-emerald-900 font-semibold">
                    <Phone className="w-3.5 h-3.5" />
                    <span>WhatsApp: +263 77 200 4545</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-900 font-semibold">
                    <Mail className="w-3.5 h-3.5" />
                    <span>help@murimidirect.co.zw</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
