import React, { useState } from 'react';
import {
  Shield,
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Tractor,
  Check,
  X,
  Sliders,
  Eye,
  Truck,
  RotateCcw,
  Percent,
  Search,
  Smartphone,
  CreditCard,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { OrderStatus } from '../../types';
import { pesepayService, PESEPAY_SUPPORTED_CHANNELS } from '../../services/pesepayService';

export const AdminDashboard: React.FC = () => {
  const {
    products,
    suppliers,
    orders,
    categories,
    settings,
    updateCategoryMargin,
    verifySupplier,
    updateOrderStatus,
    formatPrice,
    resetData,
    showToast,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<'overview' | 'margins' | 'suppliers' | 'orders' | 'inventory' | 'pesepay'>('overview');
  const [supplierFilter, setSupplierFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Metrics computation
  const totalGMV = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalPlatformRevenue = orders.reduce((sum, o) => sum + o.platformFee, 0);
  const totalSupplierPayouts = orders.reduce((sum, o) => sum + o.supplierTotalPayout, 0);
  const pendingSuppliersCount = suppliers.filter((s) => s.verificationStatus === 'pending').length;
  const activeDeliveriesCount = orders.filter(
    (o) => o.status === 'being_prepared' || o.status === 'ready_for_collection' || o.status === 'out_for_delivery'
  ).length;

  const filteredSuppliers =
    supplierFilter === 'all'
      ? suppliers
      : suppliers.filter((s) => s.verificationStatus === supplierFilter);

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  return (
    <div className="py-8 bg-stone-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        {/* Admin Header */}
        <div className="bg-stone-900 text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500 text-stone-950 font-extrabold flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold">Marketplace Command Console</h1>
                <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Full-market oversight of Zimbabwe agricultural supply, dynamic category margins, and courier routes.
              </p>
            </div>
          </div>

          <button
            onClick={resetData}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white rounded-lg text-xs font-semibold cursor-pointer border border-stone-700"
            title="Reset database to fresh seed values"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo DB</span>
          </button>
        </div>

        {/* 6 Core Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Gross Marketplace Sales
            </span>
            <div className="text-xl font-extrabold text-stone-900 tabular-nums">
              {formatPrice(totalGMV)}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">Customer order volume</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide block mb-1">
              Platform Gross Margin
            </span>
            <div className="text-xl font-extrabold text-emerald-700 tabular-nums">
              {formatPrice(totalPlatformRevenue)}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">Net marketplace fee</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Supplier Payouts
            </span>
            <div className="text-xl font-extrabold text-stone-900 tabular-nums">
              {formatPrice(totalSupplierPayouts)}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">Direct to farm returns</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Total Orders
            </span>
            <div className="text-xl font-extrabold text-stone-900 tabular-nums">
              {orders.length}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">Harare households</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Registered Producers
            </span>
            <div className="text-xl font-extrabold text-stone-900 tabular-nums">
              {suppliers.length}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">
              {pendingSuppliersCount} pending audit
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wide block mb-1">
              Active Dispatches
            </span>
            <div className="text-xl font-extrabold text-amber-600 tabular-nums">
              {activeDeliveriesCount}
            </div>
            <span className="text-[10px] text-stone-400 mt-1 block">In cold-chain transit</span>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-stone-200 gap-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'overview'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Overview & Analytics
          </button>
          <button
            onClick={() => setActiveTab('margins')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'margins'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Pricing & Category Margins
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'suppliers'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Supplier Verifications ({pendingSuppliersCount} Pending)
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'orders'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Order Dispatches ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'inventory'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            All Products & Stock ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('pesepay')}
            className={`pb-3 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'pesepay'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span>Pesepay Gateway</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
              ZW
            </span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            {/* Harare Suburb Heatmap & Breakdown */}
            <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-stone-900">Delivery Orders by Harare Suburb</h3>
              <div className="space-y-2">
                {settings.deliverySuburbs.slice(0, 7).map((sub) => {
                  const suburbOrders = orders.filter((o) => o.deliveryAddress.suburb === sub.name).length;
                  const pct = Math.max(12, Math.min(100, (suburbOrders / Math.max(1, orders.length)) * 100));

                  return (
                    <div key={sub.name} className="space-y-1">
                      <div className="flex justify-between text-stone-700">
                        <span className="font-medium">{sub.name} ({sub.zone})</span>
                        <span className="tabular-nums font-bold">{suburbOrders} orders</span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-700 h-full rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Farm Producer Performance */}
            <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-stone-900">Top Performing Producer Partners</h3>
              <div className="divide-y divide-stone-100">
                {suppliers.slice(0, 5).map((sup) => (
                  <div key={sup.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-stone-900 block">{sup.businessName}</span>
                      <span className="text-[11px] text-stone-500">
                        {sup.location} · {sup.farmingMethod}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-emerald-800 block tabular-nums">
                        {formatPrice(sup.totalSales)}
                      </span>
                      <span className="text-[10px] text-stone-400">Total volume</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRICING & CATEGORY MARGINS */}
        {activeTab === 'margins' && (
          <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-6 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-800" />
                <h3 className="text-base font-bold text-stone-900">
                  Configurable Platform Margins by Grocery Category
                </h3>
              </div>
              <p className="text-xs text-stone-500 mt-1 max-w-2xl">
                The platform does not buy or store inventory initially. You configure the marketplace margin percentage for each category. Changing a margin automatically updates customer retail prices and calculates platform revenue while protecting the farmer's base earnings.
              </p>
            </div>

            {/* Margin sliders grid for all 13 categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const currentMargin = settings.categoryMargins[cat.id] ?? cat.defaultMarginPercent;
                // Sample simulation calculation for this category
                const sampleFarmerPrice = 5.0;
                const sampleRetail = Number((sampleFarmerPrice * (1 + currentMargin / 100)).toFixed(2));
                const samplePlatformFee = Number((sampleRetail - sampleFarmerPrice).toFixed(2));

                return (
                  <div
                    key={cat.id}
                    className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{cat.name}</span>
                      <span className="text-xs font-mono font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {currentMargin}% Margin
                      </span>
                    </div>

                    <input
                      type="range"
                      min="5"
                      max="35"
                      step="1"
                      value={currentMargin}
                      onChange={(e) => updateCategoryMargin(cat.id, parseInt(e.target.value))}
                      className="w-full accent-emerald-800 cursor-pointer"
                    />

                    {/* Transparent Price Walk preview */}
                    <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600 space-y-1">
                      <div className="flex justify-between">
                        <span>Farmer Base Example:</span>
                        <span className="font-medium tabular-nums">$5.00</span>
                      </div>
                      <div className="flex justify-between text-emerald-800">
                        <span>Platform Revenue ({currentMargin}%):</span>
                        <span className="font-bold tabular-nums">+${samplePlatformFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-stone-900">
                        <span>Customer Final Retail:</span>
                        <span className="tabular-nums">${sampleRetail.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SUPPLIER AUDIT & VERIFICATIONS */}
        {activeTab === 'suppliers' && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-stone-900">Agricultural Producer Audits</h3>
                <p className="text-xs text-stone-500">
                  Inspect submitted farm dossiers, veterinary inspection licenses, and approve or reject seller applications.
                </p>
              </div>

              {/* Filter */}
              <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg">
                {(['all', 'pending', 'verified', 'rejected'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setSupplierFilter(status)}
                    className={`px-3 py-1 rounded text-xs font-semibold capitalize cursor-pointer ${
                      supplierFilter === status
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSuppliers.map((sup) => (
                <div
                  key={sup.id}
                  className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-bold text-stone-900">{sup.businessName}</h4>
                      <p className="text-[11px] text-stone-500">
                        {sup.location} · {sup.farmSize} · {sup.farmingMethod}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        sup.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : sup.verificationStatus === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {sup.verificationStatus}
                    </span>
                  </div>

                  <p className="text-stone-600 line-clamp-2">{sup.description}</p>

                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200 space-y-1 text-[11px]">
                    <div>Contact: <strong>{sup.contactPerson}</strong> ({sup.phone})</div>
                    <div>Email: {sup.email}</div>
                    <div>Settlement Account: <strong>{sup.ecocashNumber || 'EcoCash Not Supplied'}</strong></div>
                    <div>
                      Documents Submitted: <em>{sup.verificationDocuments.join(', ')}</em>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                    {sup.verificationStatus !== 'verified' && (
                      <button
                        onClick={() => verifySupplier(sup.id, 'verified')}
                        className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Verify</span>
                      </button>
                    )}
                    {sup.verificationStatus !== 'rejected' && (
                      <button
                        onClick={() => verifySupplier(sup.id, 'rejected')}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject Application</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS & CONSOLIDATION MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-stone-900">Harare Delivery & Consolidated Orders</h3>
                <p className="text-xs text-stone-500">
                  Track customer baskets originated from multiple farms, check status, and dispatch couriers.
                </p>
              </div>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-semibold text-stone-800"
              >
                <option value="all">All Statuses</option>
                <option value="placed">Placed</option>
                <option value="confirmed">Confirmed</option>
                <option value="being_prepared">Being Prepared</option>
                <option value="ready_for_collection">Ready for Collection</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>

            <div className="space-y-4">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold font-mono text-sm text-stone-900">{ord.orderNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase">
                          {ord.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-500">
                        Customer: <strong>{ord.customerName}</strong> ({ord.customerPhone}) · Destination: <strong>{ord.deliveryAddress.suburb}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[11px] text-stone-400 block">Total GMV:</span>
                        <span className="font-bold text-stone-900 tabular-nums">{formatPrice(ord.totalAmount)}</span>
                      </div>
                      <div className="text-right pl-3 border-l border-stone-200">
                        <span className="text-[11px] text-emerald-800 block">Platform Fee:</span>
                        <span className="font-extrabold text-emerald-800 tabular-nums">+{formatPrice(ord.platformFee)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Multi-Supplier Items List */}
                  <div className="bg-stone-50 rounded-lg p-3 space-y-1.5">
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                      Consolidated Produce ({ord.items.length} items from multi-farms):
                    </span>
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between text-[11px] text-stone-700">
                        <span>{it.quantity} × {it.productName} ({it.unitLabel})</span>
                        <span className="text-stone-500">Farm: <strong>{it.supplierName}</strong></span>
                      </div>
                    ))}
                  </div>

                  {/* Status progression controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <span className="text-[11px] text-stone-500">
                      Courier: <strong>{ord.assignedCourier?.name || 'Refrigerated Fleet #1'}</strong> ({ord.deliverySlot.date})
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-stone-500">Advance Status:</span>
                      {(['confirmed', 'being_prepared', 'ready_for_collection', 'out_for_delivery', 'delivered'] as OrderStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            onClick={() => updateOrderStatus(ord.id, st)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold capitalize cursor-pointer transition-colors ${
                              ord.status === st
                                ? 'bg-emerald-800 text-white'
                                : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                            }`}
                          >
                            {st.replace(/_/g, ' ')}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: ALL PRODUCTS & STOCK */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs text-xs">
            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-stone-900">All Marketplace Harvest Listings</h3>
              <span className="text-stone-500 text-[11px]">{products.length} total active items</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-2.5 px-4">Item</th>
                    <th className="py-2.5 px-4">Supplier / Farm</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4">Supplier Base</th>
                    <th className="py-2.5 px-4">Retail Price</th>
                    <th className="py-2.5 px-4">Platform Margin</th>
                    <th className="py-2.5 px-4">Stock</th>
                    <th className="py-2.5 px-4">Cold-Chain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-bold text-stone-900">{p.name}</td>
                      <td className="py-3 px-4 text-emerald-800 font-medium">{p.supplierName}</td>
                      <td className="py-3 px-4 text-stone-600">{p.categoryName}</td>
                      <td className="py-3 px-4 font-semibold text-stone-800 tabular-nums">
                        {formatPrice(p.supplierPrice)} / {p.unit}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-900 tabular-nums">
                        {formatPrice(p.retailPrice)} / {p.unit}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-500 tabular-nums">
                        {p.marginPercent}%
                      </td>
                      <td className="py-3 px-4 font-semibold text-stone-800 tabular-nums">
                        {p.stockQuantity} {p.unit}s
                      </td>
                      <td className="py-3 px-4 text-stone-500">
                        {p.coldChainRequired ? 'Cold (2°C)' : 'Ambient'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: PESEPAY PAYMENT PROCESSOR & TRANSACTIONS */}
        {activeTab === 'pesepay' && (
          <div className="space-y-6 text-xs">
            {/* Engine Overview Card */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold text-lg">
                    P
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-stone-900">
                        Pesepay Payment Gateway Engine (Zimbabwe)
                      </h3>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                        Integration Active
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Powers EcoCash, InnBucks, Zimswitch, and Card processing in USD and ZiG (ZWG).
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-stone-500">Security:</span>
                  <span className="bg-stone-100 text-stone-800 px-2 py-1 rounded font-mono text-[10px] border border-stone-200">
                    AES-256-CBC Encrypted
                  </span>
                </div>
              </div>

              {/* Technical Specifications Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-stone-100">
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block mb-1">
                    Environment & Endpoints
                  </span>
                  <div className="font-semibold text-stone-800">Sandbox / Live Ready</div>
                  <span className="text-[10px] text-stone-500 font-mono truncate block mt-0.5">
                    api.pesepay.com/api/payments-engine
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block mb-1">
                    Settlement Currencies
                  </span>
                  <div className="font-semibold text-stone-800">Dual Currency (USD & ZiG)</div>
                  <span className="text-[10px] text-stone-500 block mt-0.5">
                    Rate: 1 USD ≈ {settings.zigExchangeRateEstimate} ZiG
                  </span>
                </div>

                <div className="p-3 bg-stone-50 rounded-lg border border-stone-200">
                  <span className="text-[10px] text-stone-400 font-bold uppercase block mb-1">
                    Credentials Status
                  </span>
                  <div className="font-semibold text-emerald-800 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Configured in .env.example</span>
                  </div>
                  <span className="text-[10px] text-stone-500 block mt-0.5">
                    PESEPAY_INTEGRATION_KEY + ENCRYPTION_KEY
                  </span>
                </div>
              </div>
            </div>

            {/* Active Payment Channels */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-sm text-stone-900">Configured Pesepay Channels</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {PESEPAY_SUPPORTED_CHANNELS.map((ch) => (
                  <div
                    key={ch.code}
                    className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        {ch.type === 'seamless' ? (
                          <Smartphone className="w-4 h-4 text-emerald-800" />
                        ) : (
                          <CreditCard className="w-4 h-4 text-emerald-800" />
                        )}
                        <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-stone-200 text-stone-700">
                          {ch.code}
                        </span>
                      </div>
                      <div className="font-bold text-stone-900">{ch.name}</div>
                      <span className="text-[11px] text-stone-500 mt-0.5 block">{ch.description}</span>
                    </div>

                    <div className="mt-3 pt-2 border-t border-stone-200 flex items-center justify-between text-[10px] text-stone-500">
                      <span>Currency: <strong>{ch.currency}</strong></span>
                      <span className="capitalize text-emerald-700 font-medium">{ch.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-time Pesepay Transaction Log Table */}
            <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="p-4 border-b border-stone-200 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Pesepay Transaction Audit Trail</h3>
                  <p className="text-[11px] text-stone-500">
                    Live logs of USSD push prompts, authorization references, and settlement verifications.
                  </p>
                </div>
                <span className="text-stone-500 text-[11px]">
                  {pesepayService.getAllTransactions().length} Transactions Logged
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">Pesepay Ref</th>
                      <th className="py-2.5 px-4">Order #</th>
                      <th className="py-2.5 px-4">Customer</th>
                      <th className="py-2.5 px-4">Channel</th>
                      <th className="py-2.5 px-4">Amount</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Created At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {pesepayService.getAllTransactions().length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-stone-400">
                          No transactions initiated yet. Place an order through checkout using EcoCash or InnBucks to see live Pesepay audit entries here.
                        </td>
                      </tr>
                    ) : (
                      pesepayService.getAllTransactions().map((tx: any) => (
                        <tr key={tx.referenceNumber} className="hover:bg-stone-50/70">
                          <td className="py-3 px-4 font-mono font-bold text-stone-900">{tx.referenceNumber}</td>
                          <td className="py-3 px-4 font-mono text-stone-600">{tx.orderNumber}</td>
                          <td className="py-3 px-4 text-stone-800">
                            <span className="block font-medium">{tx.customerName}</span>
                            <span className="text-[10px] text-stone-500">{tx.customerPhone}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-stone-800">{tx.paymentMethodName || tx.paymentMethodCode}</span>
                          </td>
                          <td className="py-3 px-4 font-bold text-stone-900 tabular-nums">
                            {tx.currencyCode} {tx.amount.toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                tx.status === 'SUCCESS'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : tx.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-stone-500 text-[11px]">
                            {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
