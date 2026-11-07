import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  RotateCcw,
  AlertTriangle,
  FileText,
  User,
  ShieldCheck,
  CheckCircle2,
  Info
} from 'lucide-react';
import { UnitType } from '../../types';

interface StockReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProductId?: string;
}

export const StockReturnModal: React.FC<StockReturnModalProps> = ({
  isOpen,
  onClose,
  preselectedProductId,
}) => {
  const { products, recordStockReturn } = useMarketplace();

  const [productId, setProductId] = useState<string>(preselectedProductId || products[0]?.id || '');
  const [returnSource, setReturnSource] = useState<'customer' | 'supplier'>('customer');
  const [partyName, setPartyName] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [quantity, setQuantity] = useState<number | ''>(1);
  const [returnReason, setReturnReason] = useState('Quality issue on delivery');
  const [productCondition, setProductCondition] = useState<
    'good_condition' | 'damaged' | 'pending_inspection'
  >('pending_inspection');
  const [disposition, setDisposition] = useState<
    'return_to_available_inventory' | 'write_off_as_waste' | 'quarantine_for_audit'
  >('quarantine_for_audit');
  const [inspectedBy, setInspectedBy] = useState('Chipo Sithole (QA)');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === productId);

  const handleConditionChange = (cond: 'good_condition' | 'damaged' | 'pending_inspection') => {
    setProductCondition(cond);
    if (cond === 'good_condition') {
      setDisposition('return_to_available_inventory');
    } else if (cond === 'damaged') {
      setDisposition('write_off_as_waste');
    } else {
      setDisposition('quarantine_for_audit');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) {
      setErrorMsg('Please select a valid product');
      return;
    }

    const numQty = Number(quantity);
    if (isNaN(numQty) || numQty <= 0) {
      setErrorMsg('Please enter a valid return quantity');
      return;
    }

    if (!partyName.trim()) {
      setErrorMsg('Please specify the customer or supplier name');
      return;
    }

    const result = recordStockReturn({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      supplierId: selectedProduct.supplierId,
      supplierName: selectedProduct.supplierName,
      quantity: numQty,
      unit: selectedProduct.unit,
      returnSource,
      partyName: partyName.trim(),
      orderNumber: orderNumber.trim() || undefined,
      returnReason: returnReason.trim(),
      productCondition,
      disposition,
      inspectedBy: inspectedBy.trim() || 'QA Staff',
      inspectionNotes: inspectionNotes.trim() || undefined,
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
        <div className="flex items-center justify-between px-6 py-4 bg-amber-950 text-white border-b border-amber-900">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-600/30 text-amber-300 rounded-lg border border-amber-500/30">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Process Stock Return</h3>
              <p className="text-xs text-amber-200">
                Log customer or supplier returns with mandatory condition classification and quarantine routing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-amber-300 hover:text-white hover:bg-amber-900/50 transition-colors"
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

          {/* Return Type & Party */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Return Source *
              </label>
              <div className="flex rounded-xl overflow-hidden border border-stone-300 bg-stone-100 p-1">
                <button
                  type="button"
                  onClick={() => setReturnSource('customer')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    returnSource === 'customer'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Customer Return
                </button>
                <button
                  type="button"
                  onClick={() => setReturnSource('supplier')}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    returnSource === 'supplier'
                      ? 'bg-white text-emerald-800 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Supplier Reject / Return
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                {returnSource === 'customer' ? 'Customer Name *' : 'Supplier / Farm Name *'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder={returnSource === 'customer' ? 'e.g. Nyasha Mutasa' : 'e.g. Shamva Grain Coop'}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>
          </div>

          {/* Product & Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Product Returned *
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku || p.id.slice(0, 8)}) - {p.supplierName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Quantity ({selectedProduct?.unit || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-bold"
                required
              />
            </div>
          </div>

          {/* Reference & Reason */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Original Order / Invoice Ref
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. ORD-99214"
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Return Reason *
              </label>
              <input
                type="text"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="e.g. Overripe upon unboxing, packaging dented"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* Physical Inspection & Disposition Routing */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-amber-900 mb-1">
                Quality Inspection Status (Mandatory Triage) *
              </span>
              <p className="text-xs text-amber-700 mb-2">
                Grocery safety rule: Returns are never automatically restocked without verified inspection.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleConditionChange('good_condition')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    productCondition === 'good_condition'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <span className="font-bold block text-xs">Good Condition</span>
                  <span className="text-[10px] opacity-90">Intact & fresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConditionChange('damaged')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    productCondition === 'damaged'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <span className="font-bold block text-xs">Damaged / Spoiled</span>
                  <span className="text-[10px] opacity-90">Unsellable waste</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleConditionChange('pending_inspection')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    productCondition === 'pending_inspection'
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <span className="font-bold block text-xs">Pending Inspection</span>
                  <span className="text-[10px] opacity-90">Hold in quarantine</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Inventory Disposition Routing
              </label>
              <select
                value={disposition}
                onChange={(e) => setDisposition(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden font-medium text-xs"
              >
                <option value="return_to_available_inventory">
                  ✅ Return to Available Inventory (Sellable Stock Increases)
                </option>
                <option value="write_off_as_waste">
                  🗑️ Write Off Directly as Waste / Damaged Inventory
                </option>
                <option value="quarantine_for_audit">
                  🔒 Quarantine for Supervisor Audit (Does Not Re-enter Sellable Stock)
                </option>
              </select>
            </div>
          </div>

          {/* Inspector & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Inspecting Staff Member *
              </label>
              <input
                type="text"
                value={inspectedBy}
                onChange={(e) => setInspectedBy(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Inspection Remarks
              </label>
              <input
                type="text"
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="e.g. Sealed package, cold chain intact"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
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
              className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Process Return & Triage</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
