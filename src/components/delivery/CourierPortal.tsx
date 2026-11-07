import React from 'react';
import { Truck, MapPin, CheckCircle, Navigation, Snowflake, Phone, AlertCircle } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const CourierPortal: React.FC = () => {
  const { orders, updateOrderStatus, formatPrice, selectedSuburb } = useMarketplace();

  // Active deliveries
  const deliveryOrders = orders.filter(
    (o) => o.status !== 'cancelled'
  );

  return (
    <div className="py-8 bg-stone-50 min-h-screen text-xs">
      <div className="max-w-5xl mx-auto px-4 md:px-8 space-y-6">
        {/* Courier Dispatch Header */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-700 text-white flex items-center justify-center font-bold">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-stone-900">Courier Cold-Chain Dispatch</h1>
                <span className="bg-sky-100 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  Fleet Van AEU-4821
                </span>
              </div>
              <p className="text-stone-500 text-[11px] mt-0.5">
                Refrigerated Unit: <strong>3.2°C Nominal</strong> · Driver: <strong>Tinashe Moyo</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-stone-100 p-2 rounded-xl">
            <Snowflake className="w-4 h-4 text-sky-600" />
            <span className="text-stone-700 font-semibold">Active Cold Route: Harare Metro</span>
          </div>
        </div>

        {/* Deliveries Queue */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wider">
            Consolidated Drop-off Manifest ({deliveryOrders.length})
          </h2>

          {deliveryOrders.length === 0 ? (
            <p className="text-stone-400 py-8 text-center bg-white rounded-xl border border-stone-200">
              No orders queued for delivery.
            </p>
          ) : (
            deliveryOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold font-mono text-sm text-stone-900">{ord.orderNumber}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                        {ord.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <span className="text-stone-500 text-[11px]">
                      Recipient: <strong>{ord.customerName}</strong> ({ord.customerPhone})
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-stone-400 block">Order Total:</span>
                    <span className="font-bold text-stone-900 tabular-nums">{formatPrice(ord.totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-3 rounded-lg border border-stone-200">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
                      Drop-off Address
                    </span>
                    <div className="flex items-start gap-1.5 font-semibold text-stone-800">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{ord.deliveryAddress.street}, {ord.deliveryAddress.suburb}, Harare</span>
                    </div>
                    {ord.deliveryAddress.instructions && (
                      <p className="text-stone-500 text-[11px] mt-1 italic pl-5">
                        Instructions: {ord.deliveryAddress.instructions}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
                      Pick-up Farms Consolidated
                    </span>
                    <div className="space-y-0.5">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="text-[11px] text-stone-600 truncate">
                          • {it.productName} ({it.unitLabel}) — <em>{it.supplierName}</em>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Courier Actions */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  {ord.status !== 'out_for_delivery' && ord.status !== 'delivered' && (
                    <button
                      onClick={() => updateOrderStatus(ord.id, 'out_for_delivery', 'Driver en route with cold box.')}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Depart: Out for Delivery</span>
                    </button>
                  )}

                  {ord.status === 'out_for_delivery' && (
                    <button
                      onClick={() => updateOrderStatus(ord.id, 'delivered', 'Cold box handed over and inspected at gate.')}
                      className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Confirm Delivery & Cold Seal</span>
                    </button>
                  )}

                  {ord.status === 'delivered' && (
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Delivered Successfully</span>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
