import React, { useState } from 'react';
import {
  Tractor,
  Package,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  AlertTriangle,
  Eye,
  EyeOff,
  ShoppingBag,
  Clock,
  ArrowUpRight,
  Snowflake,
  ShieldAlert,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Product, UnitType } from '../../types';

export const SupplierPortal: React.FC = () => {
  const {
    activeSupplier,
    suppliers,
    setActiveSupplierId,
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductAvailability,
    updateSupplierItemStatus,
    requestSupplierPayout,
    formatPrice,
    categories,
    showToast,
  } = useMarketplace();

  // If no active supplier is selected, default to first supplier
  const supplier = activeSupplier || suppliers[0];

  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'payouts'>('inventory');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Add/Edit Form states
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('cat-veg');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImg, setProdImg] = useState('/src/assets/images/farm_produce_box_1794052889672.jpg');
  const [prodSupplierPrice, setProdSupplierPrice] = useState('1.00');
  const [prodUnit, setProdUnit] = useState<UnitType>('kg');
  const [prodStock, setProdStock] = useState('100');
  const [prodHarvestDate, setProdHarvestDate] = useState('Harvested yesterday at dawn');
  const [prodColdChain, setProdColdChain] = useState(false);

  // Payout input
  const [payoutAmount, setPayoutAmount] = useState('');

  if (!supplier) {
    return (
      <div className="max-w-7xl mx-auto p-12 text-center text-stone-500">
        <Tractor className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-800" />
        <h3 className="font-bold text-lg text-stone-800">No Supplier Profile Active</h3>
        <p className="text-xs">Please apply as a verified supplier or select an active farm.</p>
      </div>
    );
  }

  // Filter products belonging exclusively to this supplier
  const myProducts = products.filter((p) => p.supplierId === supplier.id);

  // Filter incoming orders containing items for this supplier
  const myOrders = orders.filter((o) => o.items.some((item) => item.supplierId === supplier.id));

  const openAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCat(categories[0]?.id || 'cat-veg');
    setProdDesc('');
    setProdSupplierPrice('1.50');
    setProdUnit('kg');
    setProdStock('80');
    setProdHarvestDate('Harvested this morning');
    setProdColdChain(false);
    setIsAddModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCat(p.categoryId);
    setProdDesc(p.description);
    setProdImg(p.image);
    setProdSupplierPrice(p.supplierPrice.toString());
    setProdUnit(p.unit);
    setProdStock(p.stockQuantity.toString());
    setProdHarvestDate(p.harvestDate);
    setProdColdChain(p.coldChainRequired);
    setIsAddModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const suppPrice = parseFloat(prodSupplierPrice) || 1.0;
    const stock = parseInt(prodStock) || 0;
    const cat = categories.find((c) => c.id === prodCat);

    // Preset quantity options based on unit
    const quantityOptions =
      prodUnit === 'tray'
        ? [
            { value: 1, label: '1 Tray', multiplier: 1 },
            { value: 2, label: '2 Trays', multiplier: 1.95 },
          ]
        : prodUnit === 'litre'
        ? [
            { value: 1, label: '1 Litre', multiplier: 1 },
            { value: 2, label: '2 Litres', multiplier: 1.9 },
            { value: 5, label: '5 Litres', multiplier: 4.5 },
          ]
        : [
            { value: 0.5, label: '500 g', multiplier: 0.5 },
            { value: 1.0, label: '1 kg', multiplier: 1.0 },
            { value: 2.0, label: '2 kg Pack', multiplier: 1.95 },
            { value: 5.0, label: '5 kg Crate', multiplier: 4.5 },
          ];

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: prodName,
        categoryId: prodCat,
        categoryName: cat?.name || 'Produce',
        description: prodDesc,
        image: prodImg,
        supplierPrice: suppPrice,
        unit: prodUnit,
        stockQuantity: stock,
        harvestDate: prodHarvestDate,
        coldChainRequired: prodColdChain,
        quantityOptions,
      });
    } else {
      addProduct({
        supplierId: supplier.id,
        supplierName: supplier.businessName,
        supplierLocation: supplier.location,
        categoryId: prodCat,
        categoryName: cat?.name || 'Produce',
        name: prodName,
        description: prodDesc || 'Fresh farm harvest delivered direct from grower to consumer.',
        image: prodImg,
        harvestDate: prodHarvestDate,
        supplierPrice: suppPrice,
        unit: prodUnit,
        quantityOptions,
        stockQuantity: stock,
        isAvailable: true,
        dietaryTags: ['Fresh Farm Harvest', 'Direct Producer'],
        coldChainRequired: prodColdChain,
      });
    }

    setIsAddModalOpen(false);
  };

  const handlePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payoutAmount);
    if (!amount || amount <= 0) return;
    requestSupplierPayout(supplier.id, amount);
    setPayoutAmount('');
  };

  return (
    <div className="py-8 bg-stone-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
        {/* Farm Header Banner & Farm Switcher */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-800 text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
              <Tractor className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-stone-900">{supplier.businessName}</h1>
                <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                  {supplier.verificationStatus.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-1">
                {supplier.location} · {supplier.farmSize} · {supplier.farmingMethod}
              </p>
              <div className="flex items-center gap-4 text-xs text-stone-600 mt-2">
                <span>Contact: <strong>{supplier.contactPerson}</strong> ({supplier.phone})</span>
                <span>·</span>
                <span>EcoCash Payout: <strong>{supplier.ecocashNumber || 'Configured'}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Farm Switcher for Testing */}
          <div className="bg-stone-50 p-3 rounded-xl border border-stone-200 text-xs self-start md:self-auto">
            <span className="text-[10px] uppercase font-bold text-stone-400 block mb-1">
              Switch Producer View (Prototype Demo):
            </span>
            <select
              value={supplier.id}
              onChange={(e) => setActiveSupplierId(e.target.value)}
              className="px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 focus:outline-none"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.businessName} ({s.location.split(',')[0]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Financial & Operational KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Available Payout Balance
            </span>
            <div className="text-2xl font-extrabold text-emerald-800 tabular-nums">
              {formatPrice(supplier.payoutBalance)}
            </div>
            <span className="text-[11px] text-stone-400 mt-1 block">
              Earned from confirmed harvests
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Total Farm Sales
            </span>
            <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
              {formatPrice(supplier.totalSales)}
            </div>
            <span className="text-[11px] text-stone-400 mt-1 block">
              Direct producer gross return
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Incoming Orders
            </span>
            <div className="text-2xl font-extrabold text-amber-600 tabular-nums">
              {myOrders.length}
            </div>
            <span className="text-[11px] text-stone-400 mt-1 block">
              Orders requiring fulfillment
            </span>
          </div>

          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide block mb-1">
              Active Listings
            </span>
            <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
              {myProducts.length}
            </div>
            <span className="text-[11px] text-stone-400 mt-1 block">
              Harvested crops & cuts
            </span>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-stone-200 gap-6 text-xs font-bold">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'inventory'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            My Produce & Inventory ({myProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'orders'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Incoming Customer Orders ({myOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('payouts')}
            className={`pb-3 cursor-pointer ${
              activeTab === 'payouts'
                ? 'text-emerald-800 border-b-2 border-emerald-800'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Settlement & EcoCash Payouts
          </button>
        </div>

        {/* TAB 1: INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-stone-900">Farm Produce Catalog</h3>
                <p className="text-xs text-stone-500">
                  Set your base farm price. The platform adds the transparent margin to determine final customer retail price.
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-bold cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>List New Harvest</span>
              </button>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Product Name</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Your Farm Price</th>
                      <th className="py-3 px-4">Platform Margin</th>
                      <th className="py-3 px-4">Customer Retail</th>
                      <th className="py-3 px-4">Stock</th>
                      <th className="py-3 px-4">Cold-Chain</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {myProducts.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-stone-400">
                          No products listed for this farm yet. Click "List New Harvest" above.
                        </td>
                      </tr>
                    ) : (
                      myProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-lg object-cover bg-stone-100 shrink-0"
                              />
                              <div>
                                <span className="font-bold text-stone-900 block truncate max-w-xs">{prod.name}</span>
                                <span className="text-[11px] text-stone-400">{prod.harvestDate}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-stone-600">{prod.categoryName}</td>
                          <td className="py-3 px-4 font-bold text-emerald-800 tabular-nums">
                            {formatPrice(prod.supplierPrice)} / {prod.unit}
                          </td>
                          <td className="py-3 px-4 text-stone-500 tabular-nums">
                            +{prod.marginPercent}%
                          </td>
                          <td className="py-3 px-4 font-semibold text-stone-900 tabular-nums">
                            {formatPrice(prod.retailPrice)} / {prod.unit}
                          </td>
                          <td className="py-3 px-4 tabular-nums">
                            <span
                              className={`font-semibold ${
                                prod.stockQuantity <= 10 ? 'text-amber-600' : 'text-stone-800'
                              }`}
                            >
                              {prod.stockQuantity} {prod.unit}s
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {prod.coldChainRequired ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-sky-700 bg-sky-50 px-2 py-0.5 rounded font-medium">
                                <Snowflake className="w-3 h-3" /> Yes
                              </span>
                            ) : (
                              <span className="text-stone-400 text-[10px]">Ambient</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => toggleProductAvailability(prod.id)}
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                prod.isAvailable
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-200 text-stone-600'
                              }`}
                            >
                              {prod.isAvailable ? 'Active' : 'Paused'}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openEditModal(prod)}
                                className="p-1.5 text-stone-500 hover:text-emerald-800 hover:bg-stone-100 rounded cursor-pointer"
                                title="Edit Price & Stock"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => deleteProduct(prod.id)}
                                className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                title="Remove listing"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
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

        {/* TAB 2: INCOMING ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-stone-900">Order Requests for {supplier.businessName}</h3>
              <p className="text-xs text-stone-500">
                Confirm harvest availability and mark items as "Being Prepared" or "Ready for Consolidation Collection".
              </p>
            </div>

            <div className="space-y-4">
              {myOrders.length === 0 ? (
                <div className="bg-white p-8 rounded-xl border border-stone-200 text-center text-stone-400">
                  <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-30 text-emerald-800" />
                  <p className="text-xs">No pending orders for your farm right now.</p>
                </div>
              ) : (
                myOrders.map((ord) => {
                  const myItems = ord.items.filter((i) => i.supplierId === supplier.id);
                  const myTotalEarnings = myItems.reduce((sum, i) => sum + i.subtotalSupplier, 0);

                  return (
                    <div
                      key={ord.id}
                      className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4 text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold font-mono text-sm text-stone-900">{ord.orderNumber}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
                              {ord.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-500 mt-0.5 block">
                            Destination: {ord.deliveryAddress.suburb}, Harare · Scheduled: {ord.deliverySlot.date} ({ord.deliverySlot.timeWindow})
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-[11px] text-stone-500 block">Your Farm Earnings:</span>
                          <span className="text-base font-extrabold text-emerald-800 tabular-nums">
                            {formatPrice(myTotalEarnings)}
                          </span>
                        </div>
                      </div>

                      {/* Items requested from this farm */}
                      <div className="space-y-2">
                        {myItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-stone-50 p-3 rounded-lg border border-stone-200"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={item.productImage}
                                alt={item.productName}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded object-cover bg-stone-200 shrink-0"
                              />
                              <div>
                                <span className="font-bold text-stone-900 block">{item.productName}</span>
                                <span className="text-[11px] text-stone-500">
                                  Qty: {item.quantity} × {item.unitLabel}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="font-bold text-stone-900 tabular-nums">
                                {formatPrice(item.subtotalSupplier)}
                              </span>

                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => updateSupplierItemStatus(ord.id, supplier.id, 'accepted')}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    item.status === 'accepted' || item.status === 'preparing' || item.status === 'ready'
                                      ? 'bg-emerald-700 text-white'
                                      : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                                  }`}
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => updateSupplierItemStatus(ord.id, supplier.id, 'preparing')}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    item.status === 'preparing' || item.status === 'ready'
                                      ? 'bg-amber-600 text-white'
                                      : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                                  }`}
                                >
                                  Packing
                                </button>
                                <button
                                  onClick={() => updateSupplierItemStatus(ord.id, supplier.id, 'ready')}
                                  className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                                    item.status === 'ready'
                                      ? 'bg-sky-700 text-white'
                                      : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                                  }`}
                                >
                                  Ready
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PAYOUTS */}
        {activeTab === 'payouts' && (
          <div className="max-w-2xl bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-6 text-xs">
            <div>
              <h3 className="text-base font-bold text-stone-900">Producer Settlement & Payouts</h3>
              <p className="text-xs text-stone-500">
                MurimiDirect transfers directly to your EcoCash Merchant account or RTGS/USD Nostro bank within 24 hours of fulfillment.
              </p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider block">
                  Available for Immediate Settlement:
                </span>
                <span className="text-2xl font-extrabold text-emerald-900 tabular-nums">
                  {formatPrice(supplier.payoutBalance)}
                </span>
              </div>
              <span className="text-xs text-emerald-800">
                EcoCash: <strong>{supplier.ecocashNumber || '+263 77...'}</strong>
              </span>
            </div>

            <form onSubmit={handlePayoutSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                  Amount to Withdraw (USD):
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    max={supplier.payoutBalance}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder={`Max ${supplier.payoutBalance.toFixed(2)}`}
                    className="flex-1 text-sm px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => setPayoutAmount(supplier.payoutBalance.toString())}
                    className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-semibold text-xs"
                  >
                    Max
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!payoutAmount || parseFloat(payoutAmount) <= 0 || parseFloat(payoutAmount) > supplier.payoutBalance}
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <DollarSign className="w-4 h-4" />
                <span>Request EcoCash Settlement Transfer</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <h3 className="font-bold text-base text-stone-900">
                {editingProduct ? 'Edit Harvest Listing' : 'List New Farm Harvest'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-4 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Heirloom Yellow Pears or Pasture Lamb Stew"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">Category</label>
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">Measurement Unit</label>
                  <select
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value="g">g (Gram)</option>
                    <option value="litre">litre (Litre)</option>
                    <option value="tray">tray (e.g. 30 eggs)</option>
                    <option value="bunch">bunch (Greens/Herbs)</option>
                    <option value="pack">pack (Vacuum sealed)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                    Your Base Farm Price (USD / {prodUnit})
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={prodSupplierPrice}
                    onChange={(e) => setProdSupplierPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none"
                  />
                  <span className="text-[10px] text-stone-400 mt-0.5 block">
                    What your farm receives in full.
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 mb-1">Stock Available ({prodUnit}s)</label>
                  <input
                    type="number"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">Harvest / Freshness Tag</label>
                <input
                  type="text"
                  value={prodHarvestDate}
                  onChange={(e) => setProdHarvestDate(e.target.value)}
                  placeholder="e.g. Harvested yesterday morning"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-700 mb-1">Description & Quality Notes</label>
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Soil condition, variety name, cut style, aroma..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-stone-50 rounded-lg border border-stone-200 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="coldChainCheck"
                  checked={prodColdChain}
                  onChange={(e) => setProdColdChain(e.target.checked)}
                  className="rounded text-emerald-800"
                />
                <label htmlFor="coldChainCheck" className="text-xs text-stone-700 cursor-pointer">
                  Requires 2°C–4°C Cold-Chain Refrigerated Transport (Meats, Dairy, Poultry, Seafood)
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
                >
                  {editingProduct ? 'Save Updates' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
