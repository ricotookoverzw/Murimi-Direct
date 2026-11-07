import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  AlertOctagon,
  AlertTriangle,
  Building,
  User,
  DollarSign,
  ShieldAlert,
  Info
} from 'lucide-react';
import { WastageReason } from '../../types';

interface RecordWastageModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProductId?: string;
}

export const RecordWastageModal: React.FC<RecordWastageModalProps> = ({
  isOpen,
  onClose,
  preselectedProductId,
}) => {
  const { products, storageLocations, stockBatches, recordWastage, inventoryRole } = useMarketplace();

  const [productId, setProductId] = useState<string>(preselectedProductId || products[0]?.id || '');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [reason, setReason] = useState<WastageReason>('rotten_vegetables');
  const [locationId, setLocationId] = useState<string>(storageLocations[0]?.id || '');
  const [employee, setEmployee] = useState('Chipo Sithole (QA Inspector)');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === productId);
  const physicalQty = selectedProduct?.physicalStock ?? 0;
  const unitCost = selectedProduct?.purchaseUnitCost ?? (selectedProduct?.price ? selectedProduct.price * 0.7 : 1);

  const numQty = typeof quantity === 'number' ? quantity : 0;
  const estimatedLoss = +(numQty * unitCost).toFixed(2);
  const isHighValue = estimatedLoss > 50;

  // Active batches for product
  const productBatches = stockBatches.filter((b) => b.productId === productId && b.currentQuantity > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) {
      setErrorMsg('Please select a valid product');
      return;
    }

    if (numQty <= 0) {
      setErrorMsg('Quantity must be greater than 0');
      return;
    }

    if (numQty > physicalQty) {
      setErrorMsg(`Wastage quantity (${numQty}) cannot exceed physical stock (${physicalQty} ${selectedProduct.unit}).`);
      return;
    }

    const loc = storageLocations.find((l) => l.id === locationId);
    const batch = stockBatches.find((b) => b.id === selectedBatchId);

    const result = recordWastage({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      supplierId: selectedProduct.supplierId,
      supplierName: selectedProduct.supplierName,
      batchId: batch?.id,
      batchNumber: batch?.batchNumber,
      quantity: numQty,
      unit: selectedProduct.unit,
      reason,
      unitCost,
      employeeResponsible: employee.trim() || 'QA Inspector',
      storageLocationId: loc?.id || 'loc-central',
      storageLocationName: loc?.name || 'Graniteside Central Warehouse',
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
        <div className="flex items-center justify-between px-6 py-4 bg-rose-950 text-white border-b border-rose-900">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-600/30 text-rose-300 rounded-lg border border-rose-500/30">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Record Stock Loss & Wastage</h3>
              <p className="text-xs text-rose-200">
                Log spoilage, rot, expired products, or cold-chain breakages with financial impact tracking
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-300 hover:text-white hover:bg-rose-900/50 transition-colors"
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
                Affected Product *
              </label>
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setSelectedBatchId('');
                }}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku || p.id.slice(0, 8)}) - {p.physicalStock} {p.unit}
                  </option>
                ))}
              </select>
            </div>

            {/* Current Stock & Cost Info */}
            {selectedProduct && (
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-col justify-center">
                <span className="text-xs text-stone-500 font-medium">Inventory & Cost Baseline</span>
                <div className="flex items-baseline justify-between mt-1">
                  <div>
                    <span className="text-sm font-semibold text-stone-800">
                      {physicalQty} {selectedProduct.unit}
                    </span>
                    <span className="text-xs text-stone-500 block">physical balance</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-stone-800">
                      ${unitCost.toFixed(2)}
                    </span>
                    <span className="text-xs text-stone-500 block">purchase cost/unit</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quantity & Batch */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Loss Quantity ({selectedProduct?.unit || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={physicalQty}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden font-semibold text-rose-900"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Associated Batch / Lot #
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
              >
                <option value="">General Stock / Earliest FEFO</option>
                {productBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    Batch {b.batchNumber} ({b.currentQuantity} {b.unit} remaining, Exp: {b.expiryDate ? new Date(b.expiryDate).toLocaleDateString() : 'N/A'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reason for Wastage */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Primary Loss Reason *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as WastageReason)}
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden font-medium"
            >
              <option value="rotten_vegetables">Rotten / Decayed Vegetables & Soft Greens</option>
              <option value="spoiled_meat_dairy">Spoiled Meat, Poultry, Fish or Dairy</option>
              <option value="expired_shelf_life">Expired Shelf Life (Exceeded Best Before Date)</option>
              <option value="damaged_packaging">Damaged / Torn Packaging or Container Leaks</option>
              <option value="cold_chain_break">Cold Chain Failure (Power Outage / Generator Fault)</option>
              <option value="pest_contamination">Pest, Rodent or Insect Contamination</option>
              <option value="missing_stock">Unaccounted Shrinkage / Missing Stock</option>
              <option value="other_loss">Other Authorised Loss / Accidental Breakage</option>
            </select>
          </div>

          {/* Location & Officer */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Storage Facility *
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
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
                Inspecting Employee *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={employee}
                  onChange={(e) => setEmployee(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>
          </div>

          {/* Loss Calculation & High Value Alert */}
          <div className={`p-4 rounded-xl border transition-all ${
            isHighValue ? 'bg-amber-50/80 border-amber-300 text-amber-900' : 'bg-stone-50 border-stone-200 text-stone-800'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className={`w-5 h-5 ${isHighValue ? 'text-amber-600' : 'text-stone-500'}`} />
                <span className="font-semibold text-sm">Estimated Financial Loss Value:</span>
              </div>
              <span className={`text-xl font-bold ${isHighValue ? 'text-red-700' : 'text-stone-900'}`}>
                ${estimatedLoss.toFixed(2)} USD
              </span>
            </div>

            {isHighValue && (
              <div className="mt-3 pt-3 border-t border-amber-200 flex items-start space-x-2 text-xs text-amber-800">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>High-Value Threshold Warning (&gt; $50.00):</strong> This write-off will be placed in{' '}
                  <span className="font-bold underline">Pending Administrator Approval</span> status. Physical inventory will be deducted, but the write-off record requires management confirmation.
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Detailed Inspection Notes & Circumstances
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Cold room 2 temperature spike recorded at 14°C over weekend due to load shedding switchover delay."
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-rose-500 focus:outline-hidden"
            />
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
              className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>Record Loss & Write Off</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
