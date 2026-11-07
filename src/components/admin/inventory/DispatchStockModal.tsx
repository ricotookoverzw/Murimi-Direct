import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  PackageCheck,
  AlertTriangle,
  FileText,
  User,
  MapPin,
  Building,
  TrendingDown,
  Info
} from 'lucide-react';
import { StockMovementType, UnitType } from '../../types';

interface DispatchStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProductId?: string;
}

export const DispatchStockModal: React.FC<DispatchStockModalProps> = ({
  isOpen,
  onClose,
  preselectedProductId,
}) => {
  const { products, storageLocations, stockBatches, dispatchStock, inventoryRole } = useMarketplace();

  const [productId, setProductId] = useState<string>(preselectedProductId || products[0]?.id || '');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('auto_fefo');
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [reason, setReason] = useState<StockMovementType>('DISPATCH_CUSTOMER_ORDER');
  const [orderReference, setOrderReference] = useState('');
  const [destination, setDestination] = useState('');
  const [locationId, setLocationId] = useState<string>(storageLocations[0]?.id || '');
  const [employee, setEmployee] = useState('Tendai Moyo (Dispatch Lead)');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === productId);
  const availableQty = selectedProduct?.availableStock ?? 0;
  const physicalQty = selectedProduct?.physicalStock ?? 0;
  const reservedQty = selectedProduct?.reservedStock ?? 0;

  // Active batches for this product
  const productBatches = stockBatches.filter(
    (b) => b.productId === productId && b.currentQuantity > 0 && !b.isQuarantined
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const numQty = Number(quantity);
    if (!selectedProduct) {
      setErrorMsg('Please select a valid product');
      return;
    }

    if (isNaN(numQty) || numQty <= 0) {
      setErrorMsg('Please enter a valid positive quantity');
      return;
    }

    // Strict validation: cannot dispatch more than available/physical stock
    if (numQty > physicalQty) {
      setErrorMsg(`Cannot dispatch ${numQty} ${selectedProduct.unit}. Physical stock is only ${physicalQty} ${selectedProduct.unit}.`);
      return;
    }

    const loc = storageLocations.find((l) => l.id === locationId);
    const destinationLoc = storageLocations.find((l) => l.id === destination);

    const result = dispatchStock({
      productId: selectedProduct.id,
      quantity: numQty,
      batchId: selectedBatchId === 'auto_fefo' ? undefined : selectedBatchId,
      reason,
      relatedReference: orderReference.trim() || undefined,
      destination: destinationLoc ? destinationLoc.name : (destination.trim() || 'Harare Customer Delivery'),
      storageLocationId: loc?.id,
      storageLocationName: loc?.name,
      employeeResponsible: employee.trim() || 'Warehouse Operator',
      notes: notes.trim() || undefined,
    });

    if (result.success) {
      onClose();
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-stone-900 text-white border-b border-stone-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-lg border border-emerald-500/30">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Stock Out / Goods Dispatched</h3>
              <p className="text-xs text-stone-300">
                Record stock leaving inventory with automated FEFO and zero-floor protection
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto text-stone-800 text-sm">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-red-700 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Product Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Select Product *
              </label>
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setSelectedBatchId('auto_fefo');
                }}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku || p.id.slice(0, 8)}) - {p.physicalStock} {p.unit} in stock
                  </option>
                ))}
              </select>
            </div>

            {/* Current Stock Indicator */}
            {selectedProduct && (
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-col justify-center">
                <span className="text-xs text-stone-500 font-medium">Current Stock Status</span>
                <div className="flex items-baseline space-x-3 mt-1">
                  <div>
                    <span className="text-xl font-bold text-stone-900">{physicalQty}</span>
                    <span className="text-xs text-stone-500 ml-1">{selectedProduct.unit} physical</span>
                  </div>
                  <div className="text-xs text-amber-600">
                    ({reservedQty} reserved)
                  </div>
                  <div className="text-xs text-emerald-700 font-semibold ml-auto">
                    {availableQty} available
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dispatch Quantity & Batch Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Quantity to Dispatch ({selectedProduct?.unit || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={physicalQty}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-semibold text-stone-900"
                required
              />
              <p className="text-[11px] text-stone-500 mt-1">
                Zero-floor guaranteed: Cannot exceed physical on-hand ({physicalQty} {selectedProduct?.unit}).
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Batch Allocation
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="auto_fefo">
                  ⚡ Auto-FEFO (Deduct from earliest expiring batch)
                </option>
                {productBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    Batch {b.batchNumber} - {b.currentQuantity} {b.unit} (Exp: {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : 'N/A'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reason for Dispatch */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Reason for Dispatch *
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as StockMovementType)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-medium"
              >
                <option value="DISPATCH_CUSTOMER_ORDER">Customer Order Fulfilment</option>
                <option value="DISPATCH_SUPPLIER_RETURN">Supplier / Farmer Return</option>
                <option value="DISPATCH_INTERNAL_TRANSFER">Internal Facility Transfer</option>
                <option value="DISPATCH_INTERNAL_USE">Internal Staff Rations / Quality Testing</option>
                <option value="DISPATCH_DAMAGED">Damaged Goods Removal</option>
                <option value="DISPATCH_EXPIRED">Expired Shelf Life Removal</option>
                <option value="DISPATCH_OTHER">Other Authorised Adjustment</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Order / Reference Number
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={orderReference}
                  onChange={(e) => setOrderReference(e.target.value)}
                  placeholder="e.g. ORD-88412 or SUP-RET-09"
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Location & Destination */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Dispatched From Location *
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {storageLocations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Destination / Customer Address *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Borrowdale Brooke, Harare or Van Ree Farm"
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>
          </div>

          {/* Employee Responsible & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Dispatch Officer / Driver *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={employee}
                  onChange={(e) => setEmployee(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Dispatch Notes / Vehicle Reg
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Refrigerated Van AEN 4921, Driver Farai"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2 text-amber-800 text-xs">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Audit Ledger Policy:</strong> Approving this dispatch will automatically decrement physical inventory balance and append an immutable entry to the stock movement ledger.
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-stone-600 hover:text-stone-900 font-medium rounded-xl hover:bg-stone-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Confirm & Dispatch Stock</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
