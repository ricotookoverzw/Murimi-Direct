import React, { useState, useMemo } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  Package,
  Layers,
  DollarSign,
  AlertTriangle,
  Clock,
  Trash2,
  TrendingDown,
  TrendingUp,
  ArrowRightLeft,
  RotateCcw,
  Plus,
  Minus,
  Search,
  Filter,
  Download,
  Shield,
  Building,
  CheckCircle2,
  XCircle,
  FileText,
  AlertOctagon,
  Eye,
  FileSpreadsheet,
  BarChart3,
  ClipboardList,
  Lock,
  Unlock,
  ThermometerSnowflake,
  ExternalLink
} from 'lucide-react';
import { InventoryRole, Product, StockBatch, StockMovement, UnitType } from '../../types';
import { InventoryDashboardCharts } from './InventoryDashboardCharts';
import { GoodsReceivedModal } from './GoodsReceivedModal';
import { DispatchStockModal } from './DispatchStockModal';
import { RecordWastageModal } from './RecordWastageModal';
import { StockTransferModal } from './StockTransferModal';
import { StockReturnModal } from './StockReturnModal';
import { StocktakeModal } from './StocktakeModal';
import { ReverseMovementModal } from './ReverseMovementModal';

type InventoryTab =
  | 'spreadsheet'
  | 'analytics'
  | 'grn'
  | 'fefo'
  | 'wastage'
  | 'facilities'
  | 'returns'
  | 'stocktake'
  | 'ledger'
  | 'reports';

export const InventoryControlHub: React.FC = () => {
  const {
    products,
    storageLocations,
    stockBatches,
    stockMovements,
    wastageRecords,
    stockReturns,
    stocktakes,
    inventoryRole,
    setInventoryRole,
    approveWastage,
    quarantineBatch,
  } = useMarketplace();

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<InventoryTab>('spreadsheet');

  // Modal triggers
  const [isGrnOpen, setIsGrnOpen] = useState(false);
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [isWastageOpen, setIsWastageOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isStocktakeOpen, setIsStocktakeOpen] = useState(false);
  const [selectedMovementForReversal, setSelectedMovementForReversal] = useState<StockMovement | null>(null);

  // Pre-selected product for actions
  const [actionProductId, setActionProductId] = useState<string | undefined>(undefined);

  // Spreadsheet Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'platform' | 'supplier'>('all');
  const [stockHealthFilter, setStockHealthFilter] = useState<'all' | 'low' | 'out' | 'in_stock'>('all');

  // Ledger Filter
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<string>('all');
  const [ledgerSearch, setLedgerSearch] = useState<string>('');

  // 1. KPI Aggregations
  const totalProducts = products.length;
  const totalPhysicalStock = products.reduce((acc, p) => acc + p.physicalStock, 0);
  const totalReservedStock = products.reduce((acc, p) => acc + p.reservedStock, 0);
  const totalAvailableStock = products.reduce((acc, p) => acc + p.availableStock, 0);

  const totalCostValuation = products.reduce((acc, p) => {
    const cost = p.purchaseUnitCost ?? (p.price * 0.7);
    return acc + p.physicalStock * cost;
  }, 0);

  const totalRetailValuation = products.reduce((acc, p) => {
    return acc + p.physicalStock * p.price;
  }, 0);

  const lowStockCount = products.filter(
    (p) => p.physicalStock > 0 && p.physicalStock <= (p.minThreshold || 10)
  ).length;

  const outOfStockCount = products.filter((p) => p.physicalStock <= 0).length;

  // FEFO / Expiry calculations
  const now = new Date();
  const expiringBatchesCount = stockBatches.filter((b) => {
    if (!b.expiryDate || b.currentQuantity <= 0 || b.isQuarantined) return false;
    const diffDays = Math.ceil((new Date(b.expiryDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  }).length;

  const totalWastageLoss = wastageRecords.reduce((acc, w) => acc + w.financialLoss, 0);
  const pendingWastageCount = wastageRecords.filter((w) => w.status === 'pending_approval').length;

  // Movements today
  const todayStr = new Date().toISOString().slice(0, 10);
  const receivedToday = stockMovements
    .filter((m) => m.timestamp.startsWith(todayStr) && m.quantityIn > 0)
    .reduce((acc, m) => acc + m.quantityIn, 0);

  const dispatchedToday = stockMovements
    .filter((m) => m.timestamp.startsWith(todayStr) && m.quantityOut > 0)
    .reduce((acc, m) => acc + m.quantityOut, 0);

  // Filtered Products for Spreadsheet
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase())) ||
        p.supplierName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;

      const matchesOwner =
        ownershipFilter === 'all' ||
        (ownershipFilter === 'platform' && p.inventoryOwnership === 'platform_owned') ||
        (ownershipFilter === 'supplier' && p.inventoryOwnership === 'supplier_consignment');

      let matchesHealth = true;
      if (stockHealthFilter === 'low') {
        matchesHealth = p.physicalStock > 0 && p.physicalStock <= (p.minThreshold || 10);
      } else if (stockHealthFilter === 'out') {
        matchesHealth = p.physicalStock <= 0;
      } else if (stockHealthFilter === 'in_stock') {
        matchesHealth = p.physicalStock > (p.minThreshold || 10);
      }

      return matchesSearch && matchesCat && matchesOwner && matchesHealth;
    });
  }, [products, searchTerm, categoryFilter, ownershipFilter, stockHealthFilter]);

  // Categories list
  const categories = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.category)));
  }, [products]);

  // Filtered Ledger
  const filteredMovements = useMemo(() => {
    return stockMovements.filter((m) => {
      const matchesType = ledgerTypeFilter === 'all' || m.movementType.includes(ledgerTypeFilter);
      const matchesText =
        m.id.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
        m.productName.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
        (m.relatedReference && m.relatedReference.toLowerCase().includes(ledgerSearch.toLowerCase())) ||
        m.employeeResponsible.toLowerCase().includes(ledgerSearch.toLowerCase());
      return matchesType && matchesText;
    });
  }, [stockMovements, ledgerTypeFilter, ledgerSearch]);

  // CSV Report Exporter helper
  const exportToCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((cell) => `"${cell}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportStockValuation = () => {
    const headers = [
      'SKU',
      'Product Name',
      'Category',
      'Ownership',
      'Primary Facility',
      'Physical Stock',
      'Reserved Stock',
      'Available Stock',
      'Unit',
      'Purchase Unit Cost (USD)',
      'Retail Price (USD)',
      'Total Cost Valuation (USD)',
      'Total Retail Value (USD)',
      'Potential Gross Margin (%)',
      'Stock Status',
    ];
    const rows = products.map((p) => {
      const cost = p.purchaseUnitCost ?? p.price * 0.7;
      const totalCost = p.physicalStock * cost;
      const totalRetail = p.physicalStock * p.price;
      const margin = p.price > 0 ? (((p.price - cost) / p.price) * 100).toFixed(1) : '0';
      const status =
        p.physicalStock <= 0
          ? 'OUT OF STOCK'
          : p.physicalStock <= (p.minThreshold || 10)
          ? 'LOW STOCK'
          : 'IN STOCK';
      return [
        p.sku || p.id.slice(0, 8),
        p.name,
        p.category,
        p.inventoryOwnership,
        p.primaryLocationName || 'Harare Central',
        p.physicalStock,
        p.reservedStock,
        p.availableStock,
        p.unit,
        cost.toFixed(2),
        p.price.toFixed(2),
        totalCost.toFixed(2),
        totalRetail.toFixed(2),
        `${margin}%`,
        status,
      ];
    });
    exportToCSV('murimidirect_stock_valuation', headers, rows);
  };

  const handleExportMovementLedger = () => {
    const headers = [
      'Movement ID',
      'Timestamp',
      'Product SKU',
      'Product Name',
      'Movement Type',
      'Quantity In',
      'Quantity Out',
      'Unit',
      'Unit Cost (USD)',
      'Total Value (USD)',
      'Previous Balance',
      'New Balance',
      'Reference #',
      'Source Facility',
      'Destination Facility',
      'Employee Responsible',
      'Reversed?',
      'Reversal Reason',
    ];
    const rows = stockMovements.map((m) => [
      m.id,
      m.timestamp,
      m.productSku || '',
      m.productName,
      m.movementType,
      m.quantityIn,
      m.quantityOut,
      m.unit,
      m.unitCost.toFixed(2),
      m.totalValue.toFixed(2),
      m.previousPhysicalBalance,
      m.newPhysicalBalance,
      m.relatedReference || 'N/A',
      m.sourceLocationName || 'N/A',
      m.destinationLocationName || 'N/A',
      m.employeeResponsible,
      m.isReversed ? 'YES' : 'NO',
      m.reversalReason || '',
    ]);
    exportToCSV('murimidirect_immutable_movement_ledger', headers, rows);
  };

  const handleExportWastageRegister = () => {
    const headers = [
      'Wastage Number',
      'Date',
      'Product Name',
      'Supplier',
      'Batch #',
      'Quantity Lost',
      'Unit',
      'Reason',
      'Unit Cost (USD)',
      'Financial Loss (USD)',
      'Facility',
      'Inspector',
      'Approval Status',
      'Approved By',
      'Notes',
    ];
    const rows = wastageRecords.map((w) => [
      w.wastageNumber,
      w.date,
      w.productName,
      w.supplierName || 'N/A',
      w.batchNumber || 'N/A',
      w.quantity,
      w.unit,
      w.reason,
      w.unitCost.toFixed(2),
      w.financialLoss.toFixed(2),
      w.storageLocationName,
      w.employeeResponsible,
      w.status.toUpperCase(),
      w.approvedBy || 'Pending',
      w.notes || '',
    ]);
    exportToCSV('murimidirect_wastage_register', headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls Header */}
      <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-700 text-white rounded-xl shadow-xs">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-stone-900 tracking-tight">
                  Inventory Control & Stock Control System
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Graniteside Central Warehouse &bull; Msasa Cold Hub (2°C–4°C) &bull; Msasa Deep Freeze (-18°C) &bull; Depots
                </p>
              </div>
            </div>
          </div>

          {/* Role Switcher & Action Permission Badges */}
          <div className="flex items-center flex-wrap gap-2.5">
            <div className="flex items-center space-x-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs">
              <Shield className="w-4 h-4 text-stone-600 ml-1.5" />
              <span className="text-stone-500 font-semibold pr-1">Active Role:</span>
              {(['admin', 'warehouse_manager', 'employee', 'auditor'] as InventoryRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setInventoryRole(role)}
                  className={`px-2.5 py-1 rounded-lg font-bold capitalize transition-all ${
                    inventoryRole === role
                      ? 'bg-white text-emerald-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {role.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Quick Actions Dropdown / Buttons */}
            <button
              onClick={() => {
                setActionProductId(undefined);
                setIsGrnOpen(true);
              }}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Stock In (GRN)</span>
            </button>

            <button
              onClick={() => {
                setActionProductId(undefined);
                setIsDispatchOpen(true);
              }}
              className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
            >
              <Minus className="w-4 h-4" />
              <span>Stock Out</span>
            </button>

            <button
              onClick={() => {
                setActionProductId(undefined);
                setIsWastageOpen(true);
              }}
              className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Record Loss</span>
            </button>
          </div>
        </div>

        {/* 10 Key Metrics Dashboard Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-6">
          {/* Card 1 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Total SKUs</span>
              <Package className="w-4 h-4 text-stone-400" />
            </div>
            <div className="text-xl font-bold text-stone-900">{totalProducts}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">Active grocery lines</div>
          </div>

          {/* Card 2 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Available Stock</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-800">{totalAvailableStock.toLocaleString()}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">
              {totalPhysicalStock} on-hand ({totalReservedStock} reserved)
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Cost Valuation</span>
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-stone-900">${totalCostValuation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">At landed purchase cost</div>
          </div>

          {/* Card 4 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Retail Value</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-900">${totalRetailValuation.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
              +${(totalRetailValuation - totalCostValuation).toFixed(2)} projected margin
            </div>
          </div>

          {/* Card 5 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Low / Out Stock</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-xl font-bold text-amber-700">
              {lowStockCount} <span className="text-xs font-normal text-rose-600">/ {outOfStockCount} out</span>
            </div>
            <div className="text-[11px] text-stone-500 mt-0.5">Below reorder trigger</div>
          </div>

          {/* Card 6 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Expiring &lt;7d</span>
              <Clock className="w-4 h-4 text-orange-500" />
            </div>
            <div className="text-xl font-bold text-orange-700">{expiringBatchesCount}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">FEFO priority batches</div>
          </div>

          {/* Card 7 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Wastage & Loss</span>
              <Trash2 className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-xl font-bold text-rose-700">${totalWastageLoss.toFixed(2)}</div>
            <div className="text-[11px] text-rose-600 font-medium mt-0.5">
              {pendingWastageCount > 0 ? `${pendingWastageCount} pending approval` : 'All write-offs logged'}
            </div>
          </div>

          {/* Card 8 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Received Today</span>
              <TrendingDown className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-stone-900">+{receivedToday} units</div>
            <div className="text-[11px] text-stone-500 mt-0.5">Incoming GRN deliveries</div>
          </div>

          {/* Card 9 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Dispatched Today</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-stone-900">-{dispatchedToday} units</div>
            <div className="text-[11px] text-stone-500 mt-0.5">Fulfillment & deliveries</div>
          </div>

          {/* Card 10 */}
          <div className="p-3.5 bg-stone-50/70 border border-stone-200 rounded-xl">
            <div className="flex items-center justify-between text-stone-500 mb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Facilities</span>
              <Building className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-xl font-bold text-stone-900">{storageLocations.length}</div>
            <div className="text-[11px] text-stone-500 mt-0.5">Graniteside, Msasa & Depots</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="flex overflow-x-auto border-b border-stone-200 scrollbar-none px-4 pt-2 bg-stone-50/60 gap-1">
          {[
            { id: 'spreadsheet', label: 'Stock Master Table', icon: FileSpreadsheet },
            { id: 'analytics', label: 'Analytics & Trends', icon: BarChart3 },
            { id: 'grn', label: 'Goods Received (GRN)', icon: TrendingDown },
            { id: 'fefo', label: 'FEFO & Expiry Batches', icon: Clock, badge: expiringBatchesCount > 0 ? expiringBatchesCount : undefined },
            { id: 'wastage', label: 'Wastage & Losses', icon: Trash2, badge: pendingWastageCount > 0 ? pendingWastageCount : undefined },
            { id: 'facilities', label: 'Warehouses & Cold Chain', icon: ThermometerSnowflake },
            { id: 'returns', label: 'Stock Returns', icon: RotateCcw },
            { id: 'stocktake', label: 'Stocktake & Audit', icon: ClipboardList },
            { id: 'ledger', label: 'Immutable Movement Ledger', icon: Layers },
            { id: 'reports', label: 'Exports & Reports', icon: Download },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as InventoryTab)}
                className={`flex items-center space-x-2 px-3.5 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-700 text-emerald-800 bg-white rounded-t-xl'
                    : 'border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-rose-600 text-white">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Spreadsheet Inventory Master Table */}
        {activeTab === 'spreadsheet' && (
          <div className="p-6 space-y-4">
            {/* Filter Toolbar */}
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
              <div className="flex flex-1 flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by product name, SKU, or supplier..."
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden capitalize"
                >
                  <option value="all">All Categories ({categories.length})</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c.replace('-', ' ')}
                    </option>
                  ))}
                </select>

                <select
                  value={ownershipFilter}
                  onChange={(e) => setOwnershipFilter(e.target.value as any)}
                  className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="all">All Stock Ownership</option>
                  <option value="platform">Platform-Owned (MurimiDirect Direct)</option>
                  <option value="supplier">Supplier Consignment (Farm-Gate)</option>
                </select>

                <select
                  value={stockHealthFilter}
                  onChange={(e) => setStockHealthFilter(e.target.value as any)}
                  className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="all">All Stock Statuses</option>
                  <option value="low">⚠️ Low Stock Only (&le; Min)</option>
                  <option value="out">❌ Out of Stock (0)</option>
                  <option value="in_stock">✅ Healthy Stock</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsTransferOpen(true)}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
                  <span>Transfer Facilities</span>
                </button>
                <button
                  onClick={() => setIsStocktakeOpen(true)}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <ClipboardList className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Physical Stocktake</span>
                </button>
                <button
                  onClick={handleExportStockValuation}
                  className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            {/* Master Table */}
            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-3">Product / SKU</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Ownership Model</th>
                      <th className="py-3 px-3">Primary Facility</th>
                      <th className="py-3 px-3 text-right">Physical On-Hand</th>
                      <th className="py-3 px-3 text-right">Reserved (Orders)</th>
                      <th className="py-3 px-3 text-right">Available to Sell</th>
                      <th className="py-3 px-3 text-right">Cost / Retail</th>
                      <th className="py-3 px-3 text-right">Stock Valuation</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium text-stone-700">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="py-8 text-center text-stone-400">
                          No inventory items match the current search or filters.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => {
                        const isLow = p.physicalStock > 0 && p.physicalStock <= (p.minThreshold || 10);
                        const isOut = p.physicalStock <= 0;
                        const cost = p.purchaseUnitCost ?? (p.price * 0.7);
                        const totalVal = p.physicalStock * cost;

                        return (
                          <tr key={p.id} className="hover:bg-stone-50/70 transition-colors">
                            {/* Product Info */}
                            <td className="py-2.5 px-3">
                              <div className="flex items-center space-x-2.5">
                                <img
                                  src={p.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100'}
                                  alt={p.name}
                                  className="w-9 h-9 rounded-lg object-cover border border-stone-200 shrink-0"
                                />
                                <div>
                                  <span className="font-bold text-stone-900 block">{p.name}</span>
                                  <div className="flex items-center space-x-1.5 text-[10px] text-stone-500">
                                    <span className="font-mono bg-stone-100 px-1 py-0.5 rounded border border-stone-200">
                                      {p.sku || p.id.slice(0, 8)}
                                    </span>
                                    <span>&bull;</span>
                                    <span>{p.supplierName}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Category */}
                            <td className="py-2.5 px-3 capitalize text-stone-600">
                              {p.category.replace('-', ' ')}
                            </td>

                            {/* Ownership */}
                            <td className="py-2.5 px-3">
                              {p.inventoryOwnership === 'platform_owned' ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  Platform Owned
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                                  Consignment
                                </span>
                              )}
                            </td>

                            {/* Location */}
                            <td className="py-2.5 px-3 text-stone-600">
                              <div className="flex items-center space-x-1">
                                <Building className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                <span className="truncate max-w-[130px]">{p.primaryLocationName || 'Graniteside Whse'}</span>
                              </div>
                            </td>

                            {/* Physical Stock */}
                            <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                              {p.physicalStock} <span className="text-[10px] font-normal text-stone-500">{p.unit}</span>
                            </td>

                            {/* Reserved Stock */}
                            <td className="py-2.5 px-3 text-right">
                              {p.reservedStock > 0 ? (
                                <span className="text-amber-700 font-semibold">
                                  {p.reservedStock} {p.unit}
                                </span>
                              ) : (
                                <span className="text-stone-400">0</span>
                              )}
                            </td>

                            {/* Available Stock */}
                            <td className="py-2.5 px-3 text-right">
                              <span className={`font-extrabold ${p.availableStock > 0 ? 'text-emerald-700' : 'text-stone-400'}`}>
                                {p.availableStock} {p.unit}
                              </span>
                            </td>

                            {/* Cost / Retail */}
                            <td className="py-2.5 px-3 text-right">
                              <span className="text-stone-900 font-bold block">${p.price.toFixed(2)}</span>
                              <span className="text-[10px] text-stone-500 block">Cost: ${cost.toFixed(2)}</span>
                            </td>

                            {/* Total Valuation */}
                            <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                              ${totalVal.toFixed(2)}
                            </td>

                            {/* Status */}
                            <td className="py-2.5 px-3 text-center">
                              {isOut ? (
                                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-red-100 text-red-800 border border-red-200">
                                  Out of Stock
                                </span>
                              ) : isLow ? (
                                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
                                  Low ({p.physicalStock} &le; {p.minThreshold || 10})
                                </span>
                              ) : (
                                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  In Stock
                                </span>
                              )}
                            </td>

                            {/* Action Buttons */}
                            <td className="py-2.5 px-3 text-right">
                              <div className="flex items-center justify-end space-x-1">
                                <button
                                  onClick={() => {
                                    setActionProductId(p.id);
                                    setIsGrnOpen(true);
                                  }}
                                  title="Receive Stock"
                                  className="p-1 rounded text-stone-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setActionProductId(p.id);
                                    setIsDispatchOpen(true);
                                  }}
                                  title="Dispatch Stock"
                                  className="p-1 rounded text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    setActionProductId(p.id);
                                    setIsWastageOpen(true);
                                  }}
                                  title="Record Wastage / Damage"
                                  className="p-1 rounded text-stone-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Analytics & Trends */}
        {activeTab === 'analytics' && (
          <div className="p-6">
            <InventoryDashboardCharts />
          </div>
        )}

        {/* Tab 3: Goods Received (GRN) */}
        {activeTab === 'grn' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Goods Received Notes (GRN) Ledger</h3>
                <p className="text-xs text-stone-500">
                  Every incoming shipment logged with batch numbers, landing purchase costs and quality verification
                </p>
              </div>
              <button
                onClick={() => {
                  setActionProductId(undefined);
                  setIsGrnOpen(true);
                }}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New GRN Delivery</span>
              </button>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Batch / GRN #</th>
                    <th className="py-2.5 px-3">Date Received</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Supplier / Farmer</th>
                    <th className="py-2.5 px-3 text-right">Qty Received</th>
                    <th className="py-2.5 px-3 text-right">Unit Cost</th>
                    <th className="py-2.5 px-3 text-right">Total Landed Cost</th>
                    <th className="py-2.5 px-3">Destination Facility</th>
                    <th className="py-2.5 px-3 text-center">Quality Status</th>
                    <th className="py-2.5 px-3">Receiving Officer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {stockBatches.map((b) => (
                    <tr key={b.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-900">
                        {b.batchNumber}
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">
                        {new Date(b.dateReceived).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-stone-900">
                        {b.productName}
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        {b.supplierName}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-800">
                        +{b.initialQuantity} {b.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right text-stone-800">
                        ${b.purchaseCostPerUnit.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                        ${(b.initialQuantity * b.purchaseCostPerUnit).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">
                        {b.storageLocationName}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Passed Inspection
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">
                        {b.receivingEmployee}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: FEFO & Expiry Batches */}
        {activeTab === 'fefo' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  First Expired, First Out (FEFO) Perishables Priority Queue
                </h3>
                <p className="text-xs text-stone-500">
                  Batches sorted strictly by expiration date to guarantee fresh delivery and minimize spoilages
                </p>
              </div>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Batch Number</th>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3">Remaining Balance</th>
                    <th className="py-2.5 px-3">Storage Location</th>
                    <th className="py-2.5 px-3">Expiry Date</th>
                    <th className="py-2.5 px-3">Days Remaining</th>
                    <th className="py-2.5 px-3 text-center">Shelf Life Status</th>
                    <th className="py-2.5 px-3 text-center">Quarantine Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {stockBatches
                    .slice()
                    .sort((a, b) => {
                      if (!a.expiryDate) return 1;
                      if (!b.expiryDate) return -1;
                      return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
                    })
                    .map((b) => {
                      let days = 999;
                      if (b.expiryDate) {
                        days = Math.ceil((new Date(b.expiryDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                      }
                      const isExpired = days <= 0;
                      const isCritical = days > 0 && days <= 3;
                      const isWarning = days > 3 && days <= 7;

                      return (
                        <tr
                          key={b.id}
                          className={`hover:bg-stone-50 transition-colors ${
                            b.isQuarantined
                              ? 'bg-stone-100/70 opacity-75'
                              : isExpired
                              ? 'bg-rose-50/50'
                              : isCritical
                              ? 'bg-orange-50/50'
                              : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{b.batchNumber}</td>
                          <td className="py-2.5 px-3 font-bold text-stone-900">{b.productName}</td>
                          <td className="py-2.5 px-3 font-semibold text-stone-800">
                            {b.currentQuantity} / {b.initialQuantity} {b.unit}
                          </td>
                          <td className="py-2.5 px-3 text-stone-600">{b.storageLocationName}</td>
                          <td className="py-2.5 px-3 font-mono text-stone-700">
                            {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : 'Non-perishable'}
                          </td>
                          <td className="py-2.5 px-3 font-bold">
                            {b.expiryDate ? (
                              isExpired ? (
                                <span className="text-rose-700">Expired ({Math.abs(days)}d ago)</span>
                              ) : (
                                <span className={isCritical ? 'text-orange-700' : isWarning ? 'text-amber-700' : 'text-stone-700'}>
                                  {days} days
                                </span>
                              )
                            ) : (
                              <span className="text-stone-400">Stable</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {isExpired ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white">
                                EXPIRED - DO NOT SELL
                              </span>
                            ) : isCritical ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-100 text-orange-800 border border-orange-300">
                                Critical (&lt; 3 Days)
                              </span>
                            ) : isWarning ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                                Warning (&lt; 7 Days)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                Fresh (&gt; 7 Days)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            {b.isQuarantined ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-800 text-amber-300">
                                <Lock className="w-3 h-3 mr-1 text-amber-300" />
                                In Quarantine
                              </span>
                            ) : (
                              <span className="text-stone-400 text-[11px]">Active</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {b.isQuarantined ? (
                              <button
                                onClick={() => quarantineBatch(b.id, false)}
                                className="px-2 py-1 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded text-[11px] font-bold inline-flex items-center space-x-1"
                              >
                                <Unlock className="w-3 h-3 text-emerald-700" />
                                <span>Release</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => quarantineBatch(b.id, true, 'Quarantined for shelf life/spoilage audit')}
                                className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded text-[11px] font-bold inline-flex items-center space-x-1"
                              >
                                <Lock className="w-3 h-3 text-amber-700" />
                                <span>Quarantine</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Wastage & Losses Register */}
        {activeTab === 'wastage' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Inventory Wastage & Spoilage Register</h3>
                <p className="text-xs text-stone-500">
                  Losses exceeding $50.00 require Administrator sign-off before official financial write-off
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleExportWastageRegister}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Wastage</span>
                </button>
                <button
                  onClick={() => setIsWastageOpen(true)}
                  className="px-3.5 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Log Loss</span>
                </button>
              </div>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Wastage Ref</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3 text-right">Financial Loss</th>
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3">Inspector</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {wastageRecords.map((w) => (
                    <tr key={w.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{w.wastageNumber}</td>
                      <td className="py-2.5 px-3 text-stone-600">{new Date(w.date).toLocaleDateString()}</td>
                      <td className="py-2.5 px-3 font-bold text-stone-900">{w.productName}</td>
                      <td className="py-2.5 px-3">
                        <span className="capitalize px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
                          {w.reason.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-700">
                        -{w.quantity} {w.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                        ${w.financialLoss.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">{w.storageLocationName}</td>
                      <td className="py-2.5 px-3 text-stone-600">{w.employeeResponsible}</td>
                      <td className="py-2.5 px-3 text-center">
                        {w.status === 'approved' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            Pending Approval
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {w.status === 'pending_approval' && (
                          <button
                            onClick={() => approveWastage(w.id, 'Farai Chidzero (Admin)')}
                            className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[11px] font-bold shadow-xs transition-colors"
                          >
                            Approve Write-off
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 6: Storage Facilities & Cold Chain */}
        {activeTab === 'facilities' && (
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Harare Storage Facilities & Cold Chain Hubs</h3>
                <p className="text-xs text-stone-500">
                  Graniteside dry hub, Msasa cold rooms (2°C–4°C), deep freeze (-18°C), and urban collection depots
                </p>
              </div>
              <button
                onClick={() => setIsTransferOpen(true)}
                className="px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>New Facility Transfer</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {storageLocations.map((loc) => {
                const skusHere = products.filter((p) => p.primaryLocationId === loc.id);
                const totalUnitsHere = skusHere.reduce((sum, p) => sum + p.physicalStock, 0);

                return (
                  <div key={loc.id} className="p-5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-stone-500 bg-stone-200 px-2 py-0.5 rounded">
                          {loc.code}
                        </span>
                        {loc.type.includes('cold') || loc.type.includes('freezer') ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                            <ThermometerSnowflake className="w-3 h-3 mr-1" />
                            Cold Chain Monitored
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-200 text-stone-700">
                            Ambient Warehouse
                          </span>
                        )}
                      </div>

                      <h4 className="text-base font-bold text-stone-900">{loc.name}</h4>
                      <p className="text-xs text-stone-500 mt-1">{loc.address}</p>

                      <div className="mt-4 space-y-2 text-xs">
                        <div className="flex justify-between text-stone-600">
                          <span>Primary Lines Stored:</span>
                          <span className="font-bold text-stone-900">{skusHere.length} SKUs</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                          <span>Physical Units:</span>
                          <span className="font-bold text-stone-900">{totalUnitsHere.toLocaleString()} units</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                          <span>Temperature Range:</span>
                          <span className="font-semibold text-blue-700">{loc.temperatureRange || 'Ambient (18°C-24°C)'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-stone-200 flex items-center justify-between">
                      <span className="text-[11px] text-stone-500">Status: <strong className="text-emerald-700">Active & Operational</strong></span>
                      <button
                        onClick={() => setIsTransferOpen(true)}
                        className="px-2.5 py-1 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-lg text-xs font-semibold shadow-2xs"
                      >
                        Transfer To/From
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 7: Stock Returns */}
        {activeTab === 'returns' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Stock Returns & Triage Management</h3>
                <p className="text-xs text-stone-500">
                  Returns must be inspected and classified before deciding if they can re-enter available inventory
                </p>
              </div>
              <button
                onClick={() => setIsReturnOpen(true)}
                className="px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Process Return</span>
              </button>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Return Ref</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Return Source</th>
                    <th className="py-2.5 px-3">Party Name</th>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3 text-right">Quantity</th>
                    <th className="py-2.5 px-3">Condition</th>
                    <th className="py-2.5 px-3">Disposition Routing</th>
                    <th className="py-2.5 px-3">Inspector</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {stockReturns.map((r) => (
                    <tr key={r.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{r.returnNumber}</td>
                      <td className="py-2.5 px-3 text-stone-600">{new Date(r.date).toLocaleDateString()}</td>
                      <td className="py-2.5 px-3 uppercase text-stone-600 font-bold">{r.returnSource}</td>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">{r.partyName}</td>
                      <td className="py-2.5 px-3 font-bold text-stone-900">{r.productName}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-stone-900">
                        {r.quantity} {r.unit}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.productCondition === 'good_condition'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.productCondition === 'damaged'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {r.productCondition.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        {r.disposition.replace(/_/g, ' ')}
                      </td>
                      <td className="py-2.5 px-3 text-stone-600">{r.inspectedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 8: Physical Stocktake & Audit */}
        {activeTab === 'stocktake' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Physical Stocktake Audits & Reconciliation</h3>
                <p className="text-xs text-stone-500">
                  Periodic physical counts comparing actual shelf stock against software ledger balances
                </p>
              </div>
              <button
                onClick={() => setIsStocktakeOpen(true)}
                className="px-3.5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition-colors"
              >
                <ClipboardList className="w-4 h-4" />
                <span>New Physical Count</span>
              </button>
            </div>

            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Stocktake Ref</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Facility Audited</th>
                    <th className="py-2.5 px-3">Auditors / Count Team</th>
                    <th className="py-2.5 px-3 text-right">Items Audited</th>
                    <th className="py-2.5 px-3 text-right">Net Unit Variance</th>
                    <th className="py-2.5 px-3 text-right">Financial Variance Impact</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {stocktakes.map((s) => (
                    <tr key={s.id} className="hover:bg-stone-50 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{s.stocktakeNumber}</td>
                      <td className="py-2.5 px-3 text-stone-600">{new Date(s.date).toLocaleDateString()}</td>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">{s.locationName}</td>
                      <td className="py-2.5 px-3 text-stone-600">{s.conductedBy}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-stone-900">{s.items.length}</td>
                      <td className="py-2.5 px-3 text-right font-bold">
                        {s.totalVarianceUnits === 0 ? (
                          <span className="text-stone-400">0</span>
                        ) : s.totalVarianceUnits > 0 ? (
                          <span className="text-emerald-700">+{s.totalVarianceUnits}</span>
                        ) : (
                          <span className="text-rose-700">{s.totalVarianceUnits}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold">
                        {s.totalVarianceValue === 0 ? (
                          <span className="text-stone-400">$0.00</span>
                        ) : s.totalVarianceValue > 0 ? (
                          <span className="text-emerald-700">+${s.totalVarianceValue.toFixed(2)}</span>
                        ) : (
                          <span className="text-rose-700">-${Math.abs(s.totalVarianceValue).toFixed(2)}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Reconciled & Posted
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 9: Immutable Movement Ledger */}
        {activeTab === 'ledger' && (
          <div className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Immutable Stock Movement Ledger</h3>
                <p className="text-xs text-stone-500">
                  Every transaction generates an unalterable audit record. Errors are reversed via compensating entries.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleExportMovementLedger}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Ledger CSV</span>
                </button>
              </div>
            </div>

            {/* Filter */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder="Search ledger by Movement ID, Product, Reference, or Employee..."
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <select
                value={ledgerTypeFilter}
                onChange={(e) => setLedgerTypeFilter(e.target.value)}
                className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="all">All Movement Types</option>
                <option value="GRN_RECEIVED">Goods Received (GRN)</option>
                <option value="DISPATCH">Dispatches (Orders & Returns)</option>
                <option value="WASTAGE">Wastage & Spoilage</option>
                <option value="TRANSFER">Inter-Facility Transfers</option>
                <option value="RETURN">Customer Returns</option>
                <option value="STOCKTAKE">Stocktake Adjustments</option>
                <option value="ORDER_RESERVED">Stock Reservations</option>
                <option value="REVERSAL">Reversal Compensations</option>
              </select>
            </div>

            {/* Ledger Table */}
            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-stone-100 text-stone-600 font-semibold border-b border-stone-200">
                  <tr>
                    <th className="py-2.5 px-3">Movement ID</th>
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3">Product Name</th>
                    <th className="py-2.5 px-3">Movement Type</th>
                    <th className="py-2.5 px-3 text-right">Qty Effect</th>
                    <th className="py-2.5 px-3 text-right">Physical Balance</th>
                    <th className="py-2.5 px-3">Reference / Order #</th>
                    <th className="py-2.5 px-3">Facility</th>
                    <th className="py-2.5 px-3">Staff Member</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-medium">
                  {filteredMovements.slice(0, 100).map((m) => {
                    const isIn = m.quantityIn > 0;
                    const isOut = m.quantityOut > 0;

                    return (
                      <tr
                        key={m.id}
                        className={`hover:bg-stone-50 transition-colors ${
                          m.isReversed ? 'bg-stone-100/70 opacity-60 line-through' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3 font-mono font-bold text-stone-900">{m.id}</td>
                        <td className="py-2.5 px-3 text-stone-500 whitespace-nowrap">
                          {new Date(m.timestamp).toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-stone-900">{m.productName}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-stone-100 border border-stone-200 font-bold text-stone-800">
                            {m.movementType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold">
                          {isIn ? (
                            <span className="text-emerald-700">+{m.quantityIn} {m.unit}</span>
                          ) : isOut ? (
                            <span className="text-rose-700">-{m.quantityOut} {m.unit}</span>
                          ) : (
                            <span className="text-stone-400">0</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-stone-800">
                          {m.previousPhysicalBalance} &rarr; <span className="font-bold">{m.newPhysicalBalance}</span>
                        </td>
                        <td className="py-2.5 px-3 text-stone-600 font-mono">
                          {m.relatedReference || '-'}
                        </td>
                        <td className="py-2.5 px-3 text-stone-600 truncate max-w-[120px]">
                          {m.sourceLocationName || m.destinationLocationName || 'Harare Central'}
                        </td>
                        <td className="py-2.5 px-3 text-stone-600">{m.employeeResponsible}</td>
                        <td className="py-2.5 px-3 text-center">
                          {m.isReversed ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-stone-200 text-stone-700">
                              REVERSED
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              Valid
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {!m.isReversed && !m.movementType.includes('REVERSAL') && (
                            <button
                              onClick={() => setSelectedMovementForReversal(m)}
                              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded text-[11px] font-bold transition-colors"
                            >
                              Reverse
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 10: Reports & Downloads */}
        {activeTab === 'reports' && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-stone-900">Inventory Audit & Financial Reports</h3>
              <p className="text-xs text-stone-500">
                Generate and download comprehensive spreadsheets for accounting, auditors, and management review
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="p-2.5 bg-emerald-100 text-emerald-800 w-fit rounded-xl mb-3">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-stone-900">Stock Valuation & Margin Report</h4>
                  <p className="text-xs text-stone-500 mt-1">
                    Complete catalog inventory valuation showing cost vs retail prices, available units and gross margins.
                  </p>
                </div>
                <button
                  onClick={handleExportStockValuation}
                  className="mt-4 w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Valuation CSV</span>
                </button>
              </div>

              <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="p-2.5 bg-blue-100 text-blue-800 w-fit rounded-xl mb-3">
                    <Layers className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-stone-900">Immutable Movement Audit Ledger</h4>
                  <p className="text-xs text-stone-500 mt-1">
                    Every stock in, dispatch, transfer, wastage, return, and compensating reversal with timestamps.
                  </p>
                </div>
                <button
                  onClick={handleExportMovementLedger}
                  className="mt-4 w-full py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Ledger CSV</span>
                </button>
              </div>

              <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="p-2.5 bg-rose-100 text-rose-800 w-fit rounded-xl mb-3">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-stone-900">Wastage & Spoilage Register</h4>
                  <p className="text-xs text-stone-500 mt-1">
                    Record of rotten produce, cold chain failures, damaged packs, and admin write-off authorizations.
                  </p>
                </div>
                <button
                  onClick={handleExportWastageRegister}
                  className="mt-4 w-full py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Wastage CSV</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <GoodsReceivedModal
        isOpen={isGrnOpen}
        onClose={() => {
          setIsGrnOpen(false);
          setActionProductId(undefined);
        }}
        preselectedProductId={actionProductId}
      />

      <DispatchStockModal
        isOpen={isDispatchOpen}
        onClose={() => {
          setIsDispatchOpen(false);
          setActionProductId(undefined);
        }}
        preselectedProductId={actionProductId}
      />

      <RecordWastageModal
        isOpen={isWastageOpen}
        onClose={() => {
          setIsWastageOpen(false);
          setActionProductId(undefined);
        }}
        preselectedProductId={actionProductId}
      />

      <StockTransferModal
        isOpen={isTransferOpen}
        onClose={() => {
          setIsTransferOpen(false);
          setActionProductId(undefined);
        }}
        preselectedProductId={actionProductId}
      />

      <StockReturnModal
        isOpen={isReturnOpen}
        onClose={() => {
          setIsReturnOpen(false);
          setActionProductId(undefined);
        }}
        preselectedProductId={actionProductId}
      />

      <StocktakeModal
        isOpen={isStocktakeOpen}
        onClose={() => setIsStocktakeOpen(false)}
      />

      <ReverseMovementModal
        isOpen={Boolean(selectedMovementForReversal)}
        onClose={() => setSelectedMovementForReversal(null)}
        movement={selectedMovementForReversal}
      />
    </div>
  );
};
