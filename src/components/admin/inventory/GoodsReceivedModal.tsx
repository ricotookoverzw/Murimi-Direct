import React, { useState } from 'react';
import { X, PackagePlus, Upload, ShieldCheck, Check, FileText } from 'lucide-react';
import { useMarketplace } from '../../../context/MarketplaceContext';

interface GoodsReceivedModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProductId?: string;
}

export const GoodsReceivedModal: React.FC<GoodsReceivedModalProps> = ({
  isOpen,
  onClose,
  preselectedProductId,
}) => {
  const { products, suppliers, storageLocations, receiveStock, formatPrice } = useMarketplace();

  const [selectedProdId, setSelectedProdId] = useState(preselectedProductId || products[0]?.id || '');
  const product = products.find((p) => p.id === selectedProdId) || products[0];

  const [quantity, setQuantity] = useState('50');
  const [purchaseCost, setPurchaseCost] = useState(
    product ? (product.purchaseUnitCost || product.supplierPrice || 1.0).toString() : '1.0'
  );
  const [batchNumber, setBatchNumber] = useState(
    `BATCH-2026-${new Date().toISOString().slice(5, 10).replace('-', '')}-${(product?.name || 'PRD').slice(0, 3).toUpperCase()}`
  );

  // Set default expiry based on cold-chain (e.g. 7 days for fresh/cold, 180 days for dry)
  const defaultExpiry = new Date(Date.now() + (product?.coldChainRequired ? 7 : 90) * 86400000)
    .toISOString()
    .split('T')[0];
  const [expiryDate, setExpiryDate] = useState(defaultExpiry);

  const [locationId, setLocationId] = useState(product?.primaryLocationId || storageLocations[0]?.id || 'loc-central');
  const [qualityStatus, setQualityStatus] = useState<'passed' | 'conditional' | 'failed' | 'quarantined'>('passed');
  const [receivingEmployee, setReceivingEmployee] = useState('Memory Marange (Receiving Lead)');
  const [deliveryNoteRef, setDeliveryNoteRef] = useState(`INV-ZW-${Math.floor(1000 + Math.random() * 9000)}`);
  const [notes, setNotes] = useState('Carcass core temp verified 1.8°C / Produce moisture intact.');
  const [invoiceUploaded, setInvoiceUploaded] = useState(false);
  const [fileName, setFileName] = useState('');

  if (!isOpen || !product) return null;

  const totalCost = (parseFloat(quantity) || 0) * (parseFloat(purchaseCost) || 0);

  const handleProductChange = (prodId: string) => {
    setSelectedProdId(prodId);
    const p = products.find((item) => item.id === prodId);
    if (p) {
      setPurchaseCost((p.purchaseUnitCost || p.supplierPrice || 1.0).toString());
      setBatchNumber(
        `BATCH-2026-${new Date().toISOString().slice(5, 10).replace('-', '')}-${p.name.slice(0, 3).toUpperCase()}`
      );
      setExpiryDate(
        new Date(Date.now() + (p.coldChainRequired ? 7 : 90) * 86400000).toISOString().split('T')[0]
      );
      if (p.primaryLocationId) setLocationId(p.primaryLocationId);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
      setInvoiceUploaded(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(quantity);
    const cost = parseFloat(purchaseCost);
    if (!qty || qty <= 0 || isNaN(cost) || cost < 0) return;

    receiveStock({
      productId: product.id,
      supplierId: product.supplierId,
      quantity: qty,
      unit: product.unit,
      purchaseCostPerUnit: cost,
      batchNumber,
      expiryDate,
      storageLocationId: locationId,
      qualityInspectionStatus: qualityStatus,
      receivingEmployee,
      deliveryNoteOrInvoiceRef: deliveryNoteRef,
      notes: `${notes} ${invoiceUploaded ? `[Doc: ${fileName}]` : ''}`.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold">
              <PackagePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-900">Goods Received Note (GRN) — Stock In</h3>
              <p className="text-[11px] text-stone-500">
                Log fresh farm delivery, verify quality inspection, and update available inventory
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
          {/* Product & Supplier Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Product Being Received</label>
              <select
                value={selectedProdId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white font-medium focus:outline-none focus:border-emerald-700"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.categoryName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Origin Supplier / Producer</label>
              <input
                type="text"
                readOnly
                value={`${product.supplierName} (${product.supplierLocation})`}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-stone-50 text-stone-600 focus:outline-none font-medium"
              />
            </div>
          </div>

          {/* Quantities & Financial Valuation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                Quantity Received ({product.unit}s)
              </label>
              <input
                type="number"
                step="any"
                min="0.1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 font-bold focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                Purchase Cost per Unit (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={purchaseCost}
                onChange={(e) => setPurchaseCost(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 font-bold focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                Total Purchase Cost
              </label>
              <div className="px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 font-extrabold text-sm tabular-nums">
                {formatPrice(totalCost)}
              </div>
            </div>
          </div>

          {/* Batch, Expiry & Storage Location */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Batch / Lot Identifier</label>
              <input
                type="text"
                required
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 font-mono text-[11px] focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                Expiry Date (FEFO Protocol)
              </label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 font-medium focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Target Storage Facility</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white font-medium focus:outline-none focus:border-emerald-700"
              >
                {storageLocations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quality Inspection & Personnel */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Quality Inspection Status</label>
              <select
                value={qualityStatus}
                onChange={(e) => setQualityStatus(e.target.value as any)}
                className={`w-full px-3 py-2 rounded-lg border font-bold focus:outline-none ${
                  qualityStatus === 'passed'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : qualityStatus === 'conditional'
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-rose-500 bg-rose-50 text-rose-900'
                }`}
              >
                <option value="passed">Passed — Grade A Quality</option>
                <option value="conditional">Conditional — Immediate Dispatch Only</option>
                <option value="quarantined">Quarantined — Held for Lab / Vet Audit</option>
                <option value="failed">Failed — Reject Delivery</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Receiving Employee</label>
              <input
                type="text"
                required
                value={receivingEmployee}
                onChange={(e) => setReceivingEmployee(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-700 mb-1">Delivery Note / Invoice Ref</label>
              <input
                type="text"
                required
                value={deliveryNoteRef}
                onChange={(e) => setDeliveryNoteRef(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 font-mono focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          {/* Upload Delivery Note / Invoice Document */}
          <div>
            <label className="block text-[11px] font-bold text-stone-700 mb-1">
              Upload Supplier Delivery Note / Invoice (PDF / Scanned Image)
            </label>
            <div className="p-3 border border-dashed border-stone-300 rounded-xl bg-stone-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-800 shrink-0" />
                <div>
                  <span className="font-semibold text-stone-800 block">
                    {invoiceUploaded ? fileName : 'Attach delivery bill of lading or farmer receipt'}
                  </span>
                  <span className="text-[10px] text-stone-500">Supports PDF, PNG, JPG up to 10MB</span>
                </div>
              </div>
              <label className="px-3 py-1.5 bg-white border border-stone-300 hover:border-stone-400 text-stone-700 rounded-lg text-xs font-semibold cursor-pointer shadow-2xs">
                <span>{invoiceUploaded ? 'Replace File' : 'Browse File'}</span>
                <input type="file" accept=".pdf,image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[11px] font-bold text-stone-700 mb-1">Quality Inspection & Cold-Chain Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record truck temperature, seal serial number, visual freshness..."
              className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-stone-200 hover:bg-stone-100 text-stone-700 rounded-lg font-semibold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Approve GRN & Ingest Inventory</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
