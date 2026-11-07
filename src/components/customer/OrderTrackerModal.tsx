import React from 'react';
import { X, CheckCircle2, Clock, Truck, Tractor, MapPin, Phone, Package, Snowflake, AlertCircle } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { OrderStatus } from '../../types';

export const OrderTrackerModal: React.FC = () => {
  const {
    activeTrackingOrderId,
    setActiveTrackingOrderId,
    orders,
    formatPrice,
    addToCart,
    products,
    showToast,
  } = useMarketplace();

  if (!activeTrackingOrderId) return null;

  const order = orders.find((o) => o.id === activeTrackingOrderId);
  if (!order) return null;

  const steps: { key: OrderStatus; label: string; desc: string }[] = [
    { key: 'placed', label: 'Order Placed', desc: 'Received & payment verified' },
    { key: 'confirmed', label: 'Producers Confirmed', desc: 'Farms accepted harvest requirements' },
    { key: 'being_prepared', label: 'Harvesting & Butchering', desc: 'Freshly prepped & packed in cold containers' },
    { key: 'ready_for_collection', label: 'Consolidation Ready', desc: 'Dispatched to Harare cold-chain hub' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Refrigerated van en route to your gate' },
    { key: 'delivered', label: 'Delivered', desc: 'Inspected and handed over' },
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'placed':
        return 0;
      case 'awaiting_supplier_confirmation':
        return 0;
      case 'confirmed':
        return 1;
      case 'being_prepared':
        return 2;
      case 'ready_for_collection':
        return 3;
      case 'out_for_delivery':
        return 4;
      case 'delivered':
        return 5;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentStepIdx = getStepIndex(order.status);

  const handleReorder = () => {
    let count = 0;
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.isAvailable) {
        const opt = prod.quantityOptions[0] || { value: 1, label: item.unitLabel, multiplier: 1 };
        addToCart(prod, opt, item.quantity);
        count++;
      }
    });
    showToast(`Added ${count} item(s) from order ${order.orderNumber} to your basket`);
    setActiveTrackingOrderId(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Live Order Status</span>
              <span className="text-stone-300">·</span>
              <span className="text-xs font-mono font-bold text-stone-700">{order.orderNumber}</span>
            </div>
            <h2 className="text-xl font-bold text-stone-900 mt-0.5">
              Scheduled Farm Delivery
            </h2>
          </div>
          <button
            onClick={() => setActiveTrackingOrderId(null)}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Progress Timeline */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-4">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {steps.map((step, idx) => {
                const isCompleted = currentStepIdx > idx;
                const isCurrent = currentStepIdx === idx;
                const isPending = currentStepIdx < idx;

                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 transition-colors ${
                        isCompleted
                          ? 'bg-emerald-800 text-white'
                          : isCurrent
                          ? 'bg-amber-500 text-stone-950 ring-4 ring-amber-100'
                          : 'bg-stone-200 text-stone-400'
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[11px] font-bold leading-tight ${
                        isCurrent ? 'text-emerald-900' : isCompleted ? 'text-stone-800' : 'text-stone-400'
                      }`}
                    >
                      {step.label}
                    </span>
                    <span className="text-[10px] text-stone-500 hidden sm:block mt-0.5">{step.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Courier Assigned */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-stone-200 rounded-xl p-4 bg-white space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-stone-900">
                <MapPin className="w-4 h-4 text-emerald-700" />
                <span>Destination ({order.deliveryAddress.suburb})</span>
              </div>
              <p className="text-stone-700 pl-6">
                {order.deliveryAddress.street}, {order.deliveryAddress.suburb}, Harare
              </p>
              {order.deliveryAddress.instructions && (
                <p className="text-[11px] text-stone-500 pl-6 italic">
                  Note: "{order.deliveryAddress.instructions}"
                </p>
              )}
              <div className="pl-6 pt-1 text-stone-600">
                <span>Slot: <strong>{order.deliverySlot.date} · {order.deliverySlot.timeWindow}</strong></span>
              </div>
            </div>

            <div className="border border-stone-200 rounded-xl p-4 bg-white space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-stone-900">
                <Truck className="w-4 h-4 text-emerald-700" />
                <span>Assigned Cold-Chain Courier</span>
              </div>
              {order.assignedCourier ? (
                <div className="pl-6 space-y-1">
                  <div className="font-semibold text-stone-800">{order.assignedCourier.name}</div>
                  <div className="text-stone-500 flex items-center gap-1.5">
                    <Phone className="w-3 h-3" />
                    <span>{order.assignedCourier.phone}</span>
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Vehicle: <strong>{order.assignedCourier.vehiclePlate}</strong>
                  </div>
                </div>
              ) : (
                <p className="text-stone-500 pl-6">Consolidation vehicle being assigned.</p>
              )}
            </div>
          </div>

          {/* Multi-Supplier Order Items Breakdown */}
          <div>
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3">
              Consolidated Items by Farm / Producer
            </h3>

            <div className="border border-stone-200 rounded-xl divide-y divide-stone-100 overflow-hidden bg-white">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3 sm:p-4 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-cover rounded-lg bg-stone-100 shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-stone-900">{item.productName}</h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                        <Tractor className="w-3 h-3 text-emerald-700" />
                        <span>{item.supplierName}</span>
                        <span>·</span>
                        <span>{item.unitLabel}</span>
                      </div>
                      {item.coldChainRequired && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-sky-700 font-medium mt-0.5">
                          <Snowflake className="w-2.5 h-2.5" />
                          Insulated cold package
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-bold text-stone-900 tabular-nums">
                      {formatPrice(item.subtotalRetail)}
                    </span>
                    <span className="block text-[11px] text-stone-500">
                      Qty: {item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Total summary */}
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 text-xs space-y-1.5">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-stone-900 tabular-nums">{formatPrice(order.subtotalRetail)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Consolidated Cold-Chain Delivery:</span>
              <span className="font-semibold text-stone-900 tabular-nums">{formatPrice(order.deliveryFee)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount:</span>
                <span className="font-semibold tabular-nums">-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-stone-200 flex justify-between text-sm font-extrabold text-stone-900">
              <span>Total Paid ({order.paymentMethod.toUpperCase()}):</span>
              <span className="text-base text-emerald-900 tabular-nums">{formatPrice(order.totalAmount)}</span>
            </div>
            {order.paymentReference && (
              <div className="text-[10px] text-stone-500 pt-1">
                Receipt Ref: {order.paymentReference}
              </div>
            )}
          </div>

          {/* Reorder & Print / Back buttons */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() => setActiveTrackingOrderId(null)}
              className="px-4 py-2 border border-stone-300 hover:bg-stone-100 text-stone-700 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Close Tracker
            </button>

            <button
              onClick={handleReorder}
              className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold cursor-pointer"
            >
              Reorder These Farm Items
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
