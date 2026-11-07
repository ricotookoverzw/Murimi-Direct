import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  ShieldCheck,
  RotateCw,
} from 'lucide-react';
import { pesepayService, PesepayChannel, PESEPAY_SUPPORTED_CHANNELS } from '../../services/pesepayService';

interface PesepayProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (paymentReference: string) => void;
  orderNumber: string;
  amountUSD: number;
  currency: 'USD' | 'ZiG';
  zigRate: number;
  channelCode: string;
  customerPhone: string;
  customerName: string;
  customerEmail: string;
}

export const PesepayProcessingModal: React.FC<PesepayProcessingModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  orderNumber,
  amountUSD,
  currency,
  zigRate,
  channelCode,
  customerPhone,
  customerName,
  customerEmail,
}) => {
  const [status, setStatus] = useState<'initiating' | 'waiting_user' | 'paid' | 'failed'>('initiating');
  const [reference, setReference] = useState<string>('');
  const [instructions, setInstructions] = useState<string>('');
  const [timerCount, setTimerCount] = useState<number>(60);
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);

  const channel: PesepayChannel =
    PESEPAY_SUPPORTED_CHANNELS.find((c) => c.code === channelCode) || PESEPAY_SUPPORTED_CHANNELS[0];

  const payableAmount = currency === 'ZiG' ? Number((amountUSD * zigRate).toFixed(2)) : amountUSD;

  // Initiate transaction on open
  useEffect(() => {
    let mounted = true;

    if (isOpen) {
      setStatus('initiating');
      setTimerCount(60);

      pesepayService
        .initiatePayment({
          orderNumber,
          amount: payableAmount,
          currencyCode: currency,
          paymentMethodCode: channel.code,
          customerName,
          customerPhone,
          customerEmail,
        })
        .then((res) => {
          if (!mounted) return;
          setReference(res.referenceNumber);
          setInstructions(
            res.instructions ||
              `A USSD prompt has been sent to ${customerPhone}. Please authorize ${currency} ${payableAmount.toFixed(2)}.`
          );
          setStatus('waiting_user');
        })
        .catch(() => {
          if (!mounted) return;
          setStatus('failed');
        });
    }

    return () => {
      mounted = false;
    };
  }, [isOpen, orderNumber, payableAmount, currency, channel.code, customerPhone, customerName, customerEmail]);

  // Countdown timer
  useEffect(() => {
    if (status === 'waiting_user' && timerCount > 0) {
      const interval = setInterval(() => {
        setTimerCount((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, timerCount]);

  if (!isOpen) return null;

  const handleSimulateApprove = async () => {
    if (!reference) return;
    setIsProcessingAction(true);
    await pesepayService.simulateApprove(reference);
    setIsProcessingAction(false);
    setStatus('paid');
    setTimeout(() => {
      onSuccess(reference);
    }, 1200);
  };

  const handleSimulateCancel = async () => {
    if (!reference) return;
    setIsProcessingAction(true);
    await pesepayService.simulateReject(reference);
    setIsProcessingAction(false);
    setStatus('failed');
  };

  return (
    <div className="fixed inset-0 z-60 overflow-y-auto bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-xs">
        {/* Header with Pesepay Branding */}
        <div className="bg-emerald-950 text-white p-5 border-b border-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-sm">
              P
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-white tracking-tight">Pesepay Gateway</span>
                <span className="bg-emerald-800 text-[10px] text-emerald-200 px-1.5 py-0.2 rounded font-semibold">
                  Secure Checkout
                </span>
              </div>
              <span className="text-[10px] text-emerald-300">Zimbabwe National Payment Engine</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-lg hover:bg-emerald-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Amount and Reference banner */}
          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-center space-y-1">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
              Total Payable Amount ({channel.name})
            </span>
            <div className="text-2xl font-extrabold text-stone-900 tabular-nums">
              {currency === 'ZiG' ? `ZiG ${payableAmount.toFixed(2)}` : `$${payableAmount.toFixed(2)} USD`}
            </div>
            {reference && (
              <div className="text-[10px] text-stone-400 font-mono pt-1">
                Pesepay Ref: <strong className="text-stone-700">{reference}</strong> · Order: {orderNumber}
              </div>
            )}
          </div>

          {/* Status View: Initiating */}
          {status === 'initiating' && (
            <div className="py-8 text-center space-y-3">
              <Loader2 className="w-8 h-8 mx-auto text-emerald-800 animate-spin" />
              <div className="font-bold text-stone-800">Connecting to Pesepay Engine...</div>
              <p className="text-[11px] text-stone-500 max-w-xs mx-auto">
                Encrypting payment payload via AES-256-CBC and initiating channel request for {channel.name}.
              </p>
            </div>
          )}

          {/* Status View: Waiting for User (USSD Prompt sent or Card Redirect) */}
          {status === 'waiting_user' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex items-start gap-3">
                {channel.type === 'seamless' ? (
                  <Smartphone className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                ) : (
                  <CreditCard className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold text-emerald-950 block text-xs">
                    {channel.type === 'seamless' ? 'USSD Prompt Sent to Mobile' : 'Pesepay Card Gateway'}
                  </span>
                  <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                    {instructions}
                  </p>
                </div>
              </div>

              {/* Countdown & Live Poller */}
              <div className="flex items-center justify-between text-stone-500 text-[11px] px-1">
                <span className="flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5 text-emerald-700 animate-spin" />
                  <span>Awaiting mobile network confirmation...</span>
                </span>
                <span className="font-mono font-semibold text-stone-700">{timerCount}s</span>
              </div>

              {/* Interactive Simulation Controls */}
              <div className="pt-2 border-t border-stone-200 space-y-2">
                <span className="text-[10px] uppercase font-bold text-stone-400 block">
                  Simulate Customer Mobile Response:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSimulateApprove}
                    disabled={isProcessingAction}
                    className="py-2.5 px-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve (Enter PIN)</span>
                  </button>

                  <button
                    onClick={handleSimulateCancel}
                    disabled={isProcessingAction}
                    className="py-2.5 px-3 bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-700 rounded-lg font-semibold text-xs border border-stone-200 cursor-pointer"
                  >
                    <span>Cancel / Decline</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Status View: Paid Successfully */}
          {status === 'paid' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div className="font-bold text-sm text-stone-900">Payment Verified by Pesepay!</div>
              <p className="text-[11px] text-stone-500">
                Transaction reference <strong>{reference}</strong> confirmed. Directing to your order confirmation...
              </p>
            </div>
          )}

          {/* Status View: Failed */}
          {status === 'failed' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="font-bold text-sm text-stone-900">Payment Not Completed</div>
              <p className="text-[11px] text-stone-500">
                The transaction was either declined by the subscriber or timed out.
              </p>
              <button
                onClick={() => setStatus('waiting_user')}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Retry Pesepay Request
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-stone-50 p-3 border-t border-stone-200 flex items-center justify-between text-[10px] text-stone-500">
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>256-Bit Encrypted Payments</span>
          </div>
          <span>Pesepay Zimbabwe</span>
        </div>
      </div>
    </div>
  );
};
