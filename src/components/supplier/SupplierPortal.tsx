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
  Building2,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Smartphone,
  CreditCard,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Product, UnitType, BankAccountDetails, MobileSettlementDetails } from '../../types';

const ZIMBABWE_BANKS = [
  'Stanbic Bank Zimbabwe',
  'CABS',
  'CBZ Bank',
  'FBC Bank',
  'Nedbank Zimbabwe',
  'Ecobank Zimbabwe',
  'First Capital Bank',
  'NMB Bank',
  'BancABC',
  'Steward Bank',
  'ZB Bank',
];

const MOBILE_SETTLEMENT_PROVIDERS = ['EcoCash', 'InnBucks', 'OneMoney', "O'mari"] as const;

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
    addSupplierBankAccount,
    deleteSupplierBankAccount,
    setPrimaryBankAccount,
    addSupplierMobileWallet,
    deleteSupplierMobileWallet,
    setPrimaryMobileWallet,
    requestSupplierPayoutWithDestination,
  } = useMarketplace();

  // If no active supplier is selected, default to first supplier
  const supplier = activeSupplier || suppliers[0];

  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'payouts'>('inventory');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Bank Registration Modal State
  const [isAddBankModalOpen, setIsAddBankModalOpen] = useState(false);
  const [bankName, setBankName] = useState(ZIMBABWE_BANKS[0]);
  const [bankAccountName, setBankAccountName] = useState(supplier.businessName || '');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankBranchName, setBankBranchName] = useState('Nelson Mandela Ave, Harare');
  const [bankBranchCode, setBankBranchCode] = useState('3104');
  const [bankAccountType, setBankAccountType] = useState<BankAccountDetails['accountType']>('USD Nostro');
  const [bankSwiftCode, setBankSwiftCode] = useState('SBICZWHA');
  const [isPrimaryBank, setIsPrimaryBank] = useState(true);

  // Mobile Wallet Registration Modal State
  const [isAddWalletModalOpen, setIsAddWalletModalOpen] = useState(false);
  const [walletProvider, setWalletProvider] = useState<MobileSettlementDetails['provider']>('EcoCash');
  const [walletAccountName, setWalletAccountName] = useState(supplier.contactPerson || '');
  const [walletNumber, setWalletNumber] = useState(supplier.phone || '+263 7');
  const [walletType, setWalletType] = useState<MobileSettlementDetails['accountType']>('USD Wallet');
  const [isPrimaryWallet, setIsPrimaryWallet] = useState(false);

  // Payout Destination State
  const [payoutMethodType, setPayoutMethodType] = useState<'bank_transfer' | 'mobile_money'>('bank_transfer');
  const [payoutDestinationId, setPayoutDestinationId] = useState<string>('');
  const [payoutCurrency, setPayoutCurrency] = useState<'USD' | 'ZiG'>('USD');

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

    requestSupplierPayoutWithDestination({
      supplierId: supplier.id,
      amount,
      methodType: payoutMethodType,
      destinationId: payoutDestinationId,
      currency: payoutCurrency,
    });
    setPayoutAmount('');
  };

  const handleRegisterBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankAccountNumber.trim() || !bankAccountName.trim()) return;

    addSupplierBankAccount(supplier.id, {
      bankName,
      accountName: bankAccountName,
      accountNumber: bankAccountNumber,
      branchName: bankBranchName,
      branchCode: bankBranchCode,
      accountType: bankAccountType,
      swiftCode: bankSwiftCode,
      isPrimary: isPrimaryBank,
    });

    setIsAddBankModalOpen(false);
    setBankAccountNumber('');
  };

  const handleRegisterWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletNumber.trim()) return;

    addSupplierMobileWallet(supplier.id, {
      provider: walletProvider,
      accountName: walletAccountName || supplier.contactPerson,
      phoneNumberOrCode: walletNumber,
      accountType: walletType,
      isPrimary: isPrimaryWallet,
    });

    setIsAddWalletModalOpen(false);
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

        {/* TAB 3: PAYOUTS & BANKING DETAILS */}
        {activeTab === 'payouts' && (
          <div className="space-y-6">
            {/* Top Balances & Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                  Settlement Balance Available
                </span>
                <div className="text-3xl font-extrabold text-emerald-800 tabular-nums">
                  {formatPrice(supplier.payoutBalance)}
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  Net earnings accumulated from confirmed farm dispatches.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                  In Clearing / Processing
                </span>
                <div className="text-3xl font-extrabold text-stone-700 tabular-nums">
                  {formatPrice(
                    (supplier.payoutHistory || [])
                      .filter((p) => p.status === 'pending_approval' || p.status === 'processing')
                      .reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  Payouts requested awaiting RTGS/ZIPIT bank clearing.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                  Lifetime Settled to Farm
                </span>
                <div className="text-3xl font-extrabold text-stone-900 tabular-nums">
                  {formatPrice(
                    (supplier.payoutHistory || [])
                      .filter((p) => p.status === 'disbursed')
                      .reduce((sum, p) => sum + p.amount, 0)
                  )}
                </div>
                <p className="text-[11px] text-stone-400 mt-1">
                  Total revenue safely paid directly into producer accounts.
                </p>
              </div>
            </div>

            {/* Split Grid: Banking Accounts & Mobile Money */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Card 1: Registered Commercial Bank Accounts */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-stone-900">Commercial Bank Accounts</h3>
                      <p className="text-[11px] text-stone-500">
                        USD Nostro & ZiG Local accounts in Zimbabwe
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setBankAccountName(supplier.businessName || '');
                      setIsAddBankModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Bank</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {!supplier.registeredBankAccounts || supplier.registeredBankAccounts.length === 0 ? (
                    <div className="p-6 text-center border border-dashed border-stone-200 rounded-xl bg-stone-50 text-stone-500 text-xs">
                      <Building2 className="w-8 h-8 mx-auto mb-2 text-stone-400" />
                      <p className="font-semibold text-stone-700">No Commercial Bank Accounts Registered</p>
                      <p className="text-[11px] mt-0.5">
                        Add a Stanbic, CABS, CBZ, or FBC account to receive RTGS, ZIPIT, and USD Nostro wires.
                      </p>
                    </div>
                  ) : (
                    supplier.registeredBankAccounts.map((acc) => (
                      <div
                        key={acc.id}
                        className={`p-4 rounded-xl border transition-all ${
                          acc.isPrimary
                            ? 'border-emerald-700 bg-emerald-50/40'
                            : 'border-stone-200 bg-white hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-stone-900 text-xs">{acc.bankName}</span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  acc.accountType === 'USD Nostro'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-blue-100 text-blue-900'
                                }`}
                              >
                                {acc.accountType}
                              </span>
                              {acc.isPrimary && (
                                <span className="text-[10px] font-bold bg-emerald-800 text-white px-1.5 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                              {acc.verified && (
                                <span className="flex items-center gap-0.5 text-[10px] font-medium text-emerald-700">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Verified</span>
                                </span>
                              )}
                            </div>
                            <div className="mt-1 text-xs text-stone-700 font-mono tracking-wider">
                              •••• •••• {acc.accountNumber.slice(-4)}
                            </div>
                            <div className="text-[11px] text-stone-500 mt-1">
                              <span>{acc.accountName}</span> · <span>{acc.branchName}</span> (Code: {acc.branchCode})
                            </div>
                            {acc.swiftCode && (
                              <div className="text-[10px] text-stone-400 mt-0.5">
                                SWIFT: {acc.swiftCode}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            {!acc.isPrimary && (
                              <button
                                onClick={() => setPrimaryBankAccount(supplier.id, acc.id)}
                                className="px-2 py-1 text-[11px] font-medium text-stone-600 hover:text-emerald-800 hover:bg-emerald-50 rounded cursor-pointer"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              onClick={() => deleteSupplierBankAccount(supplier.id, acc.id)}
                              className="p-1.5 text-stone-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                              title="Remove account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Card 2: Registered Mobile Money Settlement Wallets */}
              <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-stone-900">Mobile Money Wallets</h3>
                      <p className="text-[11px] text-stone-500">
                        Instant merchant settlements (EcoCash, InnBucks, OneMoney)
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setWalletAccountName(supplier.contactPerson || '');
                      setIsAddWalletModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Wallet</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(!supplier.registeredMobileWallets || supplier.registeredMobileWallets.length === 0) && (
                    <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 text-xs">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-900">EcoCash Primary</span>
                            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded">
                              Default Mobile
                            </span>
                          </div>
                          <div className="text-xs text-stone-700 font-mono mt-1">
                            {supplier.ecocashNumber || '+263 77 000 0000'}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5">
                            {supplier.contactPerson} · EcoCash USD / ZiG
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {supplier.registeredMobileWallets?.map((wal) => (
                    <div
                      key={wal.id}
                      className={`p-4 rounded-xl border transition-all ${
                        wal.isPrimary
                          ? 'border-emerald-700 bg-emerald-50/40'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-stone-900 text-xs">{wal.provider}</span>
                            <span className="text-[10px] font-bold bg-stone-100 text-stone-800 px-1.5 py-0.5 rounded">
                              {wal.accountType}
                            </span>
                            {wal.isPrimary && (
                              <span className="text-[10px] font-bold bg-emerald-800 text-white px-1.5 py-0.5 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="mt-1 text-xs text-stone-700 font-mono">
                            {wal.phoneNumberOrCode}
                          </div>
                          <div className="text-[11px] text-stone-500 mt-0.5">
                            {wal.accountName}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {!wal.isPrimary && (
                            <button
                              onClick={() => setPrimaryMobileWallet(supplier.id, wal.id)}
                              className="px-2 py-1 text-[11px] font-medium text-stone-600 hover:text-emerald-800 hover:bg-emerald-50 rounded cursor-pointer"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            onClick={() => deleteSupplierMobileWallet(supplier.id, wal.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                            title="Remove wallet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Request Settlement Transfer Form */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-5">
              <div>
                <h3 className="text-base font-bold text-stone-900">Initiate Settlement Withdrawal</h3>
                <p className="text-xs text-stone-500">
                  Select your verified commercial bank account or mobile money channel to receive accumulated earnings.
                </p>
              </div>

              <form onSubmit={handlePayoutSubmit} className="space-y-4">
                {/* Method Selector */}
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-2">
                    Settlement Channel:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPayoutMethodType('bank_transfer')}
                      className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        payoutMethodType === 'bank_transfer'
                          ? 'border-emerald-700 bg-emerald-50/60 ring-2 ring-emerald-700/20'
                          : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-800 text-white flex items-center justify-center shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs text-stone-900 block">
                          Bank Wire (USD Nostro / RTGS / ZIPIT)
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Stanbic, CABS, CBZ, FBC · Batch cleared within 24h
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPayoutMethodType('mobile_money')}
                      className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        payoutMethodType === 'mobile_money'
                          ? 'border-emerald-700 bg-emerald-50/60 ring-2 ring-emerald-700/20'
                          : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                      }`}
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-800 text-white flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs text-stone-900 block">
                          Mobile Money (EcoCash / InnBucks)
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Instant peer-to-merchant wallet transfer
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Destination Dropdown */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Payout Destination:
                    </label>
                    {payoutMethodType === 'bank_transfer' ? (
                      supplier.registeredBankAccounts && supplier.registeredBankAccounts.length > 0 ? (
                        <select
                          value={payoutDestinationId}
                          onChange={(e) => setPayoutDestinationId(e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                        >
                          <option value="">Choose registered bank account...</option>
                          {supplier.registeredBankAccounts.map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.bankName} - {acc.accountType} (•••• {acc.accountNumber.slice(-4)}) - {acc.accountName}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-center justify-between">
                          <span>No bank account registered yet.</span>
                          <button
                            type="button"
                            onClick={() => setIsAddBankModalOpen(true)}
                            className="font-bold underline cursor-pointer"
                          >
                            Add Bank Now
                          </button>
                        </div>
                      )
                    ) : (
                      <select
                        value={payoutDestinationId}
                        onChange={(e) => setPayoutDestinationId(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                      >
                        <option value="">Default EcoCash ({supplier.ecocashNumber})</option>
                        {supplier.registeredMobileWallets?.map((wal) => (
                          <option key={wal.id} value={wal.id}>
                            {wal.provider} ({wal.phoneNumberOrCode}) - {wal.accountName} - {wal.accountType}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Currency */}
                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Currency:
                    </label>
                    <select
                      value={payoutCurrency}
                      onChange={(e) => setPayoutCurrency(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                    >
                      <option value="USD">USD (United States Dollar)</option>
                      <option value="ZiG">ZiG (Zimbabwe Gold)</option>
                    </select>
                  </div>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Settlement Amount ({payoutCurrency}):
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.01"
                      max={supplier.payoutBalance}
                      value={payoutAmount}
                      onChange={(e) => setPayoutAmount(e.target.value)}
                      placeholder={`Available: ${formatPrice(supplier.payoutBalance)}`}
                      className="flex-1 text-xs px-3 py-2 border border-stone-200 rounded-lg focus:outline-none focus:border-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={() => setPayoutAmount(supplier.payoutBalance.toString())}
                      className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-bold text-xs cursor-pointer"
                    >
                      Max
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={
                      !payoutAmount ||
                      parseFloat(payoutAmount) <= 0 ||
                      parseFloat(payoutAmount) > supplier.payoutBalance
                    }
                    className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <DollarSign className="w-4 h-4" />
                    <span>
                      Submit Settlement Transfer Request (
                      {payoutAmount ? formatPrice(parseFloat(payoutAmount)) : '$0.00'})
                    </span>
                  </button>
                </div>
              </form>
            </div>

            {/* Card 4: Settlement Audit History Table */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Settlement Payout History</h3>
                  <p className="text-[11px] text-stone-500">
                    Comprehensive audit trail of past withdrawals and bank clearing receipts
                  </p>
                </div>
                <span className="text-xs font-semibold text-stone-500">
                  {supplier.payoutHistory?.length || 0} Transfers
                </span>
              </div>

              {!supplier.payoutHistory || supplier.payoutHistory.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400">
                  No settlement payout requests recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 text-stone-500 text-[10px] uppercase font-bold tracking-wider">
                        <th className="py-2.5 px-3">Reference / ID</th>
                        <th className="py-2.5 px-3">Requested Date</th>
                        <th className="py-2.5 px-3">Settlement Destination</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Clearing Code</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {supplier.payoutHistory.map((po) => (
                        <tr key={po.id} className="hover:bg-stone-50/50">
                          <td className="py-3 px-3 font-mono font-bold text-stone-900">{po.id}</td>
                          <td className="py-3 px-3 text-stone-500">
                            {new Date(po.requestedAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-stone-800">{po.destinationSummary || po.destinationLabel}</div>
                            <span className="text-[10px] text-stone-400 uppercase tracking-wide">
                              {po.methodType === 'bank_transfer' ? 'Bank Wire' : 'Mobile Money'}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-bold text-stone-900 tabular-nums">
                            {formatPrice(po.amount)}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                                po.status === 'disbursed'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : po.status === 'processing'
                                  ? 'bg-blue-100 text-blue-900'
                                  : po.status === 'failed' || (po.status as string) === 'rejected'
                                  ? 'bg-rose-100 text-rose-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {po.status === 'disbursed'
                                ? 'Disbursed / Settled'
                                : po.status === 'processing'
                                ? 'Clearing with Bank'
                                : po.status === 'failed' || (po.status as string) === 'rejected'
                                ? 'Failed / Rejected'
                                : 'Pending Verification'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[11px] font-mono text-stone-500">
                            {po.adminDisbursementReference || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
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

      {/* Add Bank Account Modal */}
      {isAddBankModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center">
                  <Landmark className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Register Commercial Bank Account</h3>
                  <p className="text-[11px] text-stone-500">
                    Receive RTGS, ZIPIT, and USD Nostro payouts directly from MurimiDirect
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddBankModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterBank} className="p-4 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Commercial Bank (Zimbabwe)
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                >
                  {ZIMBABWE_BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Account Holder / Farm Entity
                  </label>
                  <input
                    type="text"
                    required
                    value={bankAccountName}
                    onChange={(e) => setBankAccountName(e.target.value)}
                    placeholder="e.g. Goromonzi Valley Farms Ltd"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={bankAccountNumber}
                    onChange={(e) => setBankAccountNumber(e.target.value)}
                    placeholder="e.g. 0240089281001"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 font-mono focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Branch Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bankBranchName}
                    onChange={(e) => setBankBranchName(e.target.value)}
                    placeholder="e.g. Nelson Mandela Ave"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Branch Code
                  </label>
                  <input
                    type="text"
                    value={bankBranchCode}
                    onChange={(e) => setBankBranchCode(e.target.value)}
                    placeholder="e.g. 3104"
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Account Currency Type
                  </label>
                  <select
                    value={bankAccountType}
                    onChange={(e) => setBankAccountType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                  >
                    <option value="USD Nostro">USD Nostro (Foreign Currency)</option>
                    <option value="ZiG Local">ZiG Local (Domestic)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  SWIFT / BIC Code (Optional)
                </label>
                <input
                  type="text"
                  value={bankSwiftCode}
                  onChange={(e) => setBankSwiftCode(e.target.value)}
                  placeholder="e.g. SBICZWHA"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 uppercase font-mono focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                <input
                  type="checkbox"
                  id="primaryBankCheck"
                  checked={isPrimaryBank}
                  onChange={(e) => setIsPrimaryBank(e.target.checked)}
                  className="rounded text-emerald-800"
                />
                <label htmlFor="primaryBankCheck" className="text-xs text-stone-700 cursor-pointer font-medium">
                  Set as default primary settlement account for wire transfers
                </label>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200/80 text-[11px] text-emerald-950 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <p>
                  MurimiDirect processes bank settlements through the Reserve Bank of Zimbabwe Automated Clearing House (ACH) and ZIPIT instant switch. USD Nostro disbursements are segregated from domestic ZiG accounts.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBankModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 hover:bg-stone-100 text-stone-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
                >
                  Save & Verify Bank Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Mobile Wallet Modal */}
      {isAddWalletModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Add Mobile Settlement Wallet</h3>
                  <p className="text-[11px] text-stone-500">
                    Instant peer-to-merchant payouts across Zimbabwe mobile networks
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddWalletModalOpen(false)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterWallet} className="p-4 sm:p-6 space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Mobile Money Provider
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {MOBILE_SETTLEMENT_PROVIDERS.map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setWalletProvider(prov)}
                      className={`p-2.5 rounded-lg border text-left font-bold text-xs cursor-pointer transition-colors ${
                        walletProvider === prov
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                      }`}
                    >
                      {prov}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Registered Account Holder Name
                </label>
                <input
                  type="text"
                  required
                  value={walletAccountName}
                  onChange={(e) => setWalletAccountName(e.target.value)}
                  placeholder="e.g. Farai Nyoni"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Mobile Number / Merchant Code
                </label>
                <input
                  type="text"
                  required
                  value={walletNumber}
                  onChange={(e) => setWalletNumber(e.target.value)}
                  placeholder="e.g. +263 77 234 5678"
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 font-mono focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Wallet Currency Profile
                </label>
                <select
                  value={walletType}
                  onChange={(e) => setWalletType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                >
                  <option value="USD Wallet">USD Mobile Wallet</option>
                  <option value="ZiG Wallet">ZiG Mobile Wallet</option>
                </select>
              </div>

              <div className="flex items-center gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                <input
                  type="checkbox"
                  id="primaryWalletCheck"
                  checked={isPrimaryWallet}
                  onChange={(e) => setIsPrimaryWallet(e.target.checked)}
                  className="rounded text-emerald-800"
                />
                <label htmlFor="primaryWalletCheck" className="text-xs text-stone-700 cursor-pointer font-medium">
                  Set as default primary mobile wallet
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddWalletModalOpen(false)}
                  className="px-4 py-2 border border-stone-200 hover:bg-stone-100 text-stone-700 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
                >
                  Save Mobile Wallet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
