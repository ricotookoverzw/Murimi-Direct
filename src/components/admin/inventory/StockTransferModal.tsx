import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  ArrowRightLeft,
  AlertTriangle,
  Building,
  User,
  Truck,
  CheckCircle2,
  Info
} from 'lucide-react';

interface StockTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProductId?: string;
}

export const StockTransferModal: React.FC<StockTransferModalProps> = ({
  isOpen,
  onClose,
  preselectedProductId,
}) => {
  const { products, storageLocations, stockBatches, transferStock } = useMarketplace();

  const [productId, setProductId] = useState<string>(preselectedProductId || products[0]?.id || '');
  const [sourceLocationId, setSourceLocationId] = useState<string>(storageLocations[0]?.id || 'loc-central');
  const [destinationLocationId, setDestinationLocationId] = useState<string>(
    storageLocations[1]?.id || 'loc-cold-hub'
  );
  const [quantity, setQuantity] = useState<number | ''>(5);
  const [employee, setEmployee] = useState('Blessing Mataruse (Logistics Sup)');
  const [vehicleRef, setVehicleRef] = useState('Murimi Van Ref Reg: AEN 8812');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => p.id === productId);
  const physicalQty = selectedProduct?.physicalStock ?? 0;
  const availableQty = selectedProduct?.availableStock ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProduct) {
      setErrorMsg('Please select a valid product');
      return;
    }

    const numQty = Number(quantity);
    if (isNaN(numQty) || numQty <= 0) {
      setErrorMsg('Please enter a valid transfer quantity');
      return;
    }

    if (numQty > availableQty) {
      setErrorMsg(
        `Cannot transfer ${numQty} ${selectedProduct.unit}. Available unreserved stock is ${availableQty} ${selectedProduct.unit}.`
      );
      return;
    }

    if (sourceLocationId === destinationLocationId) {
      setErrorMsg('Source facility and destination facility cannot be identical.');
      return;
    }

    const sourceLoc = storageLocations.find((l) => l.id === sourceLocationId);
    const destLoc = storageLocations.find((l) => l.id === destinationLocationId);

    const result = transferStock({
      productId: selectedProduct.id,
      quantity: numQty,
      sourceLocationId,
      sourceLocationName: sourceLoc?.name || 'Source Facility',
      destinationLocationId,
      destinationLocationName: destLoc?.name || 'Destination Facility',
      employeeResponsible: employee.trim() || 'Logistics Officer',
      notes: `${vehicleRef ? `Vehicle: ${vehicleRef}. ` : ''}${notes.trim()}`,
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
        <div className="flex items-center justify-between px-6 py-4 bg-blue-950 text-white border-b border-blue-900">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600/30 text-blue-300 rounded-lg border border-blue-500/30">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Inter-Facility Stock Transfer</h3>
              <p className="text-xs text-blue-200">
                Move inventory securely between Harare cold storage, central warehouses and distribution depots
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-300 hover:text-white hover:bg-blue-900/50 transition-colors"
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
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku || p.id.slice(0, 8)}) - {p.availableStock} {p.unit} avail
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Quantity to Transfer ({selectedProduct?.unit || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={availableQty}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-bold text-stone-900"
                required
              />
              <span className="text-[11px] text-stone-500 mt-1 block">
                Max transferrable: {availableQty} {selectedProduct?.unit}
              </span>
            </div>
          </div>

          {/* Transfer Route: From -> To */}
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 mb-3 flex items-center space-x-1.5">
              <Truck className="w-4 h-4 text-blue-600" />
              <span>Storage Facility Route</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Origin (From Facility) *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <select
                    value={sourceLocationId}
                    onChange={(e) => setSourceLocationId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden text-sm"
                  >
                    {storageLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.type.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">
                  Destination (To Facility) *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <select
                    value={destinationLocationId}
                    onChange={(e) => setDestinationLocationId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden text-sm"
                  >
                    {storageLocations.map((l) => (
                      <option key={l.id} value={l.id} disabled={l.id === sourceLocationId}>
                        {l.name} {l.id === sourceLocationId ? '(Selected Origin)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Transit Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Vehicle / Driver Dispatch Ref
              </label>
              <div className="relative">
                <Truck className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={vehicleRef}
                  onChange={(e) => setVehicleRef(e.target.value)}
                  placeholder="e.g. Cold Van AEN 8812"
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Authorising Supervisor *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={employee}
                  onChange={(e) => setEmployee(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  required
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Transfer Notes & Temperature Log
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Transferred in chilled container monitored at 3.5°C."
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start space-x-2 text-blue-800 text-xs">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
            <div>
              <strong>Audit Trail:</strong> Generates paired <span className="font-semibold">TRANSFER_OUT</span> and <span className="font-semibold">TRANSFER_IN</span> ledger events linked with an identical Transfer Reference ID.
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
              className="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>Confirm Stock Transfer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
