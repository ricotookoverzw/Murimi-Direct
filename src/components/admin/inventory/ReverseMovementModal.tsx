import React, { useState } from 'react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { StockMovement } from '../../types';
import {
  X,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  User,
  Info
} from 'lucide-react';

interface ReverseMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  movement: StockMovement | null;
}

export const ReverseMovementModal: React.FC<ReverseMovementModalProps> = ({
  isOpen,
  onClose,
  movement,
}) => {
  const { reverseStockMovement } = useMarketplace();

  const [reason, setReason] = useState('');
  const [employee, setEmployee] = useState('Chipo Sithole (Auditor)');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !movement) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!reason.trim()) {
      setErrorMsg('A mandatory reversal reason is required by audit policy');
      return;
    }

    if (!employee.trim()) {
      setErrorMsg('Please specify the authorizing supervisor or auditor');
      return;
    }

    const result = reverseStockMovement(movement.id, reason.trim(), employee.trim());
    if (result.success) {
      onClose();
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-stone-900 text-white border-b border-stone-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/30 text-amber-300 rounded-lg border border-amber-500/30">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">Reverse Stock Movement</h3>
              <p className="text-xs text-stone-400">
                Post an opposite compensating ledger entry to correct balances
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

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-stone-800 text-sm">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start space-x-2 text-red-700 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Original Movement Summary */}
          <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-1 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Movement ID:</span>
              <span className="font-mono text-stone-900 font-semibold">{movement.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Product:</span>
              <span className="font-semibold text-stone-900">{movement.productName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Type:</span>
              <span className="font-semibold text-stone-900">{movement.movementType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Quantity Effect:</span>
              <span className="font-bold text-stone-900">
                {movement.quantityIn > 0 ? `+${movement.quantityIn}` : `-${movement.quantityOut}`} {movement.unit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Recorded By:</span>
              <span className="text-stone-700">{movement.employeeResponsible} ({new Date(movement.timestamp).toLocaleDateString()})</span>
            </div>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start space-x-2 text-xs text-amber-900">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div>
              <strong>Immutable Audit Trail Rule:</strong> The original transaction will not be deleted or edited. A compensating opposite movement will be appended, and physical inventory balance will be adjusted accordingly.
            </div>
          </div>

          {/* Reversal Reason */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Mandatory Reversal Justification *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Data entry error: 50 kg entered instead of 5 kg on intake sheet. Corrected per invoice #SUP-882."
              className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-sm"
              required
            />
          </div>

          {/* Supervisor */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Authorising Supervisor / Auditor *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
              <input
                type="text"
                value={employee}
                onChange={(e) => setEmployee(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-stone-600 hover:text-stone-900 font-medium rounded-xl hover:bg-stone-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-semibold rounded-xl shadow-xs transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Confirm Reversal Entry</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
