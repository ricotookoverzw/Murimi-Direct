import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  ClipboardList,
  AlertTriangle,
  Building,
  User,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Info
} from 'lucide-react';
import { StocktakeItem } from '../../types';

interface StocktakeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StocktakeModal: React.FC<StocktakeModalProps> = ({ isOpen, onClose }) => {
  const { products, storageLocations, submitStocktake } = useMarketplace();

  const [locationId, setLocationId] = useState<string>(storageLocations[0]?.id || 'loc-central');
  const [conductedBy, setConductedBy] = useState('Chipo Sithole & Farai Shumba');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initialize counts for products
  const [counts, setCounts] = useState<{ [productId: string]: number }>({});
  const [reasons, setReasons] = useState<{ [productId: string]: string }>({});

  // Reset or initialize state
  React.useEffect(() => {
    if (isOpen) {
      const initialCounts: { [productId: string]: number } = {};
      products.forEach((p) => {
        initialCounts[p.id] = p.physicalStock; // default to current physical
      });
      setCounts(initialCounts);
      setReasons({});
      setErrorMsg(null);
    }
  }, [isOpen, products]);

  if (!isOpen) return null;

  const selectedLocation = storageLocations.find((l) => l.id === locationId);

  const handleCountChange = (productId: string, val: string) => {
    const num = parseFloat(val);
    setCounts((prev) => ({
      ...prev,
      [productId]: isNaN(num) ? 0 : num,
    }));
  };

  const handleReasonChange = (productId: string, val: string) => {
    setReasons((prev) => ({
      ...prev,
      [productId]: val,
    }));
  };

  // Build items array
  const items: StocktakeItem[] = products.map((p) => {
    const countedStock = counts[p.id] ?? p.physicalStock;
    const systemStock = p.physicalStock;
    const variance = +(countedStock - systemStock).toFixed(2);
    const unitCost = p.purchaseUnitCost ?? (p.price * 0.7);
    const varianceFinancialValue = +(variance * unitCost).toFixed(2);

    return {
      productId: p.id,
      productName: p.name,
      sku: p.sku || p.id.slice(0, 8),
      categoryName: p.category,
      unit: p.unit,
      systemStock,
      countedStock,
      variance,
      unitCost,
      varianceFinancialValue,
      reason: reasons[p.id] || undefined,
    };
  });

  const totalVarianceUnits = +items.reduce((sum, item) => sum + item.variance, 0).toFixed(2);
  const totalVarianceValue = +items.reduce((sum, item) => sum + item.varianceFinancialValue, 0).toFixed(2);
  const itemsWithVariance = items.filter((item) => item.variance !== 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!conductedBy.trim()) {
      setErrorMsg('Please specify who conducted the stock audit');
      return;
    }

    const result = submitStocktake({
      locationId,
      locationName: selectedLocation?.name || 'Central Facility',
      conductedBy: conductedBy.trim(),
      items,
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
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-indigo-950 text-white border-b border-indigo-900 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600/30 text-indigo-300 rounded-lg border border-indigo-500/30">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Physical Stocktake & Reconciliation</h3>
              <p className="text-xs text-indigo-200">
                Audit physical inventory counts against system records and reconcile balance variances
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-indigo-900/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-4 overflow-y-auto flex-1 text-sm text-stone-800">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-red-700 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Top Config Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Audit Facility / Warehouse *
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  >
                    {storageLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name} ({l.code}) - {l.type.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Auditor Names / Count Team *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={conductedBy}
                    onChange={(e) => setConductedBy(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Reconciliation Table */}
            <div className="border border-stone-200 rounded-xl overflow-hidden bg-white shadow-xs">
              <div className="bg-stone-50 px-4 py-2.5 border-b border-stone-200 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                  Products Under Count ({products.length} Items)
                </span>
                <span className="text-xs text-stone-500">
                  Enter actual counted physical units on shelves/pallets
                </span>
              </div>
              <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-stone-100 text-stone-600 font-semibold sticky top-0 z-10 border-b border-stone-200">
                    <tr>
                      <th className="py-2.5 px-3">Product / SKU</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-right">System Stock</th>
                      <th className="py-2.5 px-3 w-32">Counted Physical</th>
                      <th className="py-2.5 px-3 text-right">Variance</th>
                      <th className="py-2.5 px-3 text-right">Financial Impact</th>
                      <th className="py-2.5 px-3">Variance Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 font-medium">
                    {items.map((item) => {
                      const hasVariance = item.variance !== 0;
                      return (
                        <tr
                          key={item.productId}
                          className={`hover:bg-stone-50 transition-colors ${
                            hasVariance ? (item.variance < 0 ? 'bg-rose-50/40' : 'bg-emerald-50/40') : ''
                          }`}
                        >
                          <td className="py-2 px-3">
                            <span className="font-bold text-stone-900 block">{item.productName}</span>
                            <span className="text-[10px] text-stone-500 font-mono">{item.sku}</span>
                          </td>
                          <td className="py-2 px-3 text-stone-600 capitalize">
                            {item.categoryName.replace('-', ' ')}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-stone-700">
                            {item.systemStock} {item.unit}
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="number"
                              step="any"
                              value={counts[item.productId] ?? item.systemStock}
                              onChange={(e) => handleCountChange(item.productId, e.target.value)}
                              className="w-24 px-2 py-1 bg-white border border-stone-300 rounded-lg text-right font-bold text-stone-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                            />
                          </td>
                          <td className="py-2 px-3 text-right">
                            {item.variance === 0 ? (
                              <span className="text-stone-400">0 {item.unit}</span>
                            ) : item.variance > 0 ? (
                              <span className="text-emerald-700 font-bold flex items-center justify-end space-x-0.5">
                                <TrendingUp className="w-3 h-3" />
                                <span>+{item.variance} {item.unit}</span>
                              </span>
                            ) : (
                              <span className="text-rose-700 font-bold flex items-center justify-end space-x-0.5">
                                <TrendingDown className="w-3 h-3" />
                                <span>{item.variance} {item.unit}</span>
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold">
                            {item.varianceFinancialValue === 0 ? (
                              <span className="text-stone-400">$0.00</span>
                            ) : item.varianceFinancialValue > 0 ? (
                              <span className="text-emerald-700">+${item.varianceFinancialValue.toFixed(2)}</span>
                            ) : (
                              <span className="text-rose-700">-${Math.abs(item.varianceFinancialValue).toFixed(2)}</span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            {hasVariance ? (
                              <input
                                type="text"
                                placeholder="e.g. Moisture loss / unlogged pack"
                                value={reasons[item.productId] || ''}
                                onChange={(e) => handleReasonChange(item.productId, e.target.value)}
                                className="w-full px-2 py-1 bg-white border border-stone-300 rounded text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                              />
                            ) : (
                              <span className="text-stone-400 italic">Matched</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Audit Summary Box */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs text-indigo-900 font-semibold block">Audit Discrepancies</span>
                <span className="text-sm font-bold text-indigo-950">
                  {itemsWithVariance.length} of {products.length} products show physical variances
                </span>
              </div>
              <div className="flex items-center space-x-6 text-xs">
                <div>
                  <span className="text-stone-500 block">Total Net Units</span>
                  <span className={`text-sm font-bold ${totalVarianceUnits < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {totalVarianceUnits >= 0 ? `+${totalVarianceUnits}` : totalVarianceUnits} units
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block">Net Financial Impact</span>
                  <span className={`text-base font-extrabold ${totalVarianceValue < 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {totalVarianceValue >= 0 ? `+$${totalVarianceValue.toFixed(2)}` : `-$${Math.abs(totalVarianceValue).toFixed(2)}`} USD
                  </span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Audit Summary Notes / Sign-off
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Month-end count verified with warehouse manager and senior auditor."
                className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-stone-200 bg-stone-50 shrink-0">
            <span className="text-xs text-stone-500 flex items-center space-x-1">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Submitting will adjust physical stock balances and create timestamped ledger adjustments.</span>
            </span>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-stone-600 hover:text-stone-900 font-medium rounded-xl hover:bg-stone-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center space-x-2"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Reconcile & Apply Adjustments</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
