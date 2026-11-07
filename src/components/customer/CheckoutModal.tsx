import React, { useState } from 'react';
import {
  X,
  Check,
  Truck,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Info,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { PesepayProcessingModal } from './PesepayProcessingModal';
import { PESEPAY_SUPPORTED_CHANNELS } from '../../services/pesepayService';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartBreakdown,
    selectedSuburb,
    setSelectedSuburb,
    settings,
    createOrder,
    currentUser,
    formatPrice,
  } = useMarketplace();

  if (!isCheckoutOpen) return null;

  // Form states
  const [customerName, setCustomerName] = useState(currentUser.name || 'Chipo Manatsa');
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '+263 77 123 4567');
  const [customerEmail, setCustomerEmail] = useState(currentUser.email || 'chipo.manatsa@gmail.com');
  const [streetAddress, setStreetAddress] = useState('14 Kingsmead Road');
  const [deliveryInstructions, setDeliveryInstructions] = useState('Gate 2 intercom. Please keep cold dairy cuts in insulated cooler.');
  const [deliveryMethod, setDeliveryMethod] = useState<'home_delivery' | 'farmgate_pickup'>('home_delivery');

  // Delivery slot
  const [deliveryDate, setDeliveryDate] = useState('Tomorrow (Saturday Fresh Run)');
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState('08:00 - 12:00 (Morning Fresh Harvest)');

  // Pesepay Payment Selection
  const [paymentCurrency, setPaymentCurrency] = useState<'USD' | 'ZiG'>('USD');
  const [selectedChannelCode, setSelectedChannelCode] = useState<string>('PZW211'); // Default EcoCash USD
  const [isPesepayModalOpen, setIsPesepayModalOpen] = useState<boolean>(false);
  const [tempOrderNumber, setTempOrderNumber] = useState<string>(
    `MD-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [isSubmittingCod, setIsSubmittingCod] = useState<boolean>(false);

  const isCod = selectedChannelCode === 'COD';

  // Amount calculation
  const totalAmountUSD = cartBreakdown.totalAmount;
  const totalAmountZiG = Number((totalAmountUSD * settings.zigExchangeRateEstimate).toFixed(2));

  const handleStartPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (isCod) {
      // Direct Cash on Delivery placement
      setIsSubmittingCod(true);
      setTimeout(() => {
        createOrder({
          customerId: currentUser.id,
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress: {
            street: streetAddress,
            suburb: selectedSuburb,
            city: 'Harare',
            instructions: deliveryInstructions,
          },
          deliveryMethod,
          deliverySlot: {
            date: deliveryDate,
            timeWindow: deliveryTimeSlot,
          },
          items: cart,
          paymentMethod: 'cod',
        });
        setIsSubmittingCod(false);
        setIsCheckoutOpen(false);
      }, 500);
    } else {
      // Launch Pesepay processing modal
      setIsPesepayModalOpen(true);
    }
  };

  const handlePesepaySuccess = (pesepayRef: string) => {
    setIsPesepayModalOpen(false);
    createOrder({
      customerId: currentUser.id,
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress: {
        street: streetAddress,
        suburb: selectedSuburb,
        city: 'Harare',
        instructions: deliveryInstructions,
      },
      deliveryMethod,
      deliverySlot: {
        date: deliveryDate,
        timeWindow: deliveryTimeSlot,
      },
      items: cart,
      paymentMethod: selectedChannelCode === 'PZW215' ? 'card' : 'ecocash',
      paymentReference: pesepayRef,
    });
    setIsCheckoutOpen(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-stone-900">Direct Farm Checkout</h2>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  Pesepay Integrated
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Consolidating {cart.length} item(s) from {cartBreakdown.uniqueSuppliersCount} farm(s) for delivery in Harare.
              </p>
            </div>
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleStartPayment} className="p-4 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Section 1: Contact Information */}
            <div>
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3">
                01. Contact & Recipient Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Mobile / EcoCash Number (for USSD push)
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+263 77..."
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">
                    Email Address (for Pesepay receipt)
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Delivery Destination in Harare */}
            <div className="pt-4 border-t border-stone-100">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3">
                02. Harare Delivery Destination
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Harare Suburb / Area</label>
                  <select
                    value={selectedSuburb}
                    onChange={(e) => setSelectedSuburb(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                  >
                    {settings.deliverySuburbs.map((sub) => (
                      <option key={sub.name} value={sub.name}>
                        {sub.name} ({sub.zone}) {sub.surcharge > 0 ? `+$${sub.surcharge.toFixed(2)}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Street Address / House Number</label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="e.g. 14 Kingsmead Road"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">Delivery / Gate Instructions</label>
                <input
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Gate code, guard instructions, keep cool, etc."
                  className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            {/* Section 3: Time Slot */}
            <div className="pt-4 border-t border-stone-100">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider mb-3">
                03. Scheduled Farm Dispatch Window
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Dispatch Day</label>
                  <select
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                  >
                    <option value="Tomorrow (Saturday Fresh Run)">Tomorrow (Saturday Fresh Run)</option>
                    <option value="Monday Morning Harvest">Monday Morning Harvest</option>
                    <option value="Wednesday Mid-Week Box">Wednesday Mid-Week Box</option>
                    <option value="Friday Braai & Weekend Prep">Friday Braai & Weekend Prep</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Time Slot</label>
                  <select
                    value={deliveryTimeSlot}
                    onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
                  >
                    <option value="08:00 - 12:00 (Morning Fresh Harvest)">08:00 - 12:00 (Morning Fresh Harvest)</option>
                    <option value="13:00 - 17:00 (Afternoon Cold Drop)">13:00 - 17:00 (Afternoon Cold Drop)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 4: Pesepay Gateway & Payment Channels */}
            <div className="pt-4 border-t border-stone-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                    04. Payment Processor: Pesepay Zimbabwe
                  </h3>
                </div>

                {/* Currency Choice */}
                <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-lg text-[11px]">
                  <span className="text-stone-500 font-medium px-1">Pay in:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentCurrency('USD');
                      if (selectedChannelCode === 'PZW201' || selectedChannelCode === 'PZW204') {
                        setSelectedChannelCode('PZW211');
                      }
                    }}
                    className={`px-2.5 py-0.5 rounded font-bold transition-colors cursor-pointer ${
                      paymentCurrency === 'USD'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    USD ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentCurrency('ZiG');
                      if (selectedChannelCode === 'PZW211' || selectedChannelCode === 'PZW212') {
                        setSelectedChannelCode('PZW201');
                      }
                    }}
                    className={`px-2.5 py-0.5 rounded font-bold transition-colors cursor-pointer ${
                      paymentCurrency === 'ZiG'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    ZiG (ZWG)
                  </button>
                </div>
              </div>

              {/* Channel Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-3">
                {PESEPAY_SUPPORTED_CHANNELS.map((ch) => {
                  const isSelected = selectedChannelCode === ch.code;
                  return (
                    <button
                      key={ch.code}
                      type="button"
                      onClick={() => {
                        setSelectedChannelCode(ch.code);
                        setPaymentCurrency(ch.currency);
                      }}
                      className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        isSelected
                          ? 'border-emerald-800 bg-emerald-50/80 shadow-xs ring-1 ring-emerald-800'
                          : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        {ch.code.includes('211') || ch.code.includes('201') || ch.code.includes('212') ? (
                          <Smartphone className="w-4 h-4 text-emerald-800" />
                        ) : (
                          <CreditCard className="w-4 h-4 text-emerald-800" />
                        )}
                        <span className="text-[10px] font-bold text-stone-400 font-mono">{ch.currency}</span>
                      </div>
                      <div className="text-xs font-bold text-stone-900 truncate">{ch.name}</div>
                      <span className="text-[10px] text-stone-500 line-clamp-1">{ch.description}</span>
                    </button>
                  );
                })}

                {/* Farmgate Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setSelectedChannelCode('COD')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    isCod
                      ? 'border-emerald-800 bg-emerald-50/80 shadow-xs ring-1 ring-emerald-800'
                      : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <Truck className="w-4 h-4 text-emerald-800" />
                    <span className="text-[10px] font-bold text-stone-400">USD</span>
                  </div>
                  <div className="text-xs font-bold text-stone-900 truncate">Farmgate / COD</div>
                  <span className="text-[10px] text-stone-500">Pay on cold inspection</span>
                </button>
              </div>

              {/* Informational callout for Pesepay */}
              {!isCod ? (
                <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Protected by Pesepay Payment Engine</span>
                    <span className="text-[11px] text-emerald-800">
                      When you click below, Pesepay will dispatch a direct USSD push prompt to{' '}
                      <strong>{customerPhone}</strong> or open the 3D-Secure card verification interface.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-stone-100 border border-stone-200 rounded-xl text-xs text-stone-700 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
                  <span>
                    Inspect your sealed fresh cold box upon arrival at your gate in <strong>{selectedSuburb}</strong>. Pay via cash USD.
                  </span>
                </div>
              )}
            </div>

            {/* Transparent Cost Breakdown */}
            <div className="p-4 bg-stone-100 rounded-xl border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between text-stone-600">
                <span>Items Subtotal:</span>
                <span className="font-semibold text-stone-900 tabular-nums">{formatPrice(cartBreakdown.subtotalRetail)}</span>
              </div>

              {cartBreakdown.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promotional Discount:</span>
                  <span className="font-semibold tabular-nums">-{formatPrice(cartBreakdown.discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-stone-600">
                <span>Multi-Farm Cold-Chain Route:</span>
                <span className="font-semibold text-stone-900 tabular-nums">
                  {cartBreakdown.deliveryFee === 0 ? 'FREE' : formatPrice(cartBreakdown.deliveryFee)}
                </span>
              </div>

              <div className="pt-2 border-t border-stone-200 flex justify-between text-sm font-extrabold text-stone-900">
                <span>Final Payable:</span>
                <span className="text-base text-emerald-900 tabular-nums">
                  {paymentCurrency === 'ZiG'
                    ? `ZiG ${totalAmountZiG.toFixed(2)}`
                    : `$${totalAmountUSD.toFixed(2)} USD`}
                </span>
              </div>

              {paymentCurrency === 'USD' && (
                <div className="text-[10px] text-stone-500 pt-0.5">
                  ZiG equivalent: ~ZiG {totalAmountZiG.toFixed(2)} (at 1 USD = {settings.zigExchangeRateEstimate} ZiG)
                </div>
              )}
            </div>

            {/* Submit / Pay Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmittingCod}
                className="w-full py-3.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmittingCod ? (
                  <span>Recording Cash Order...</span>
                ) : isCod ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm Order ({formatPrice(totalAmountUSD)})</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Pay {paymentCurrency === 'ZiG' ? `ZiG ${totalAmountZiG.toFixed(2)}` : `$${totalAmountUSD.toFixed(2)}`} with Pesepay
                    </span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Interactive Pesepay Processing Modal */}
      <PesepayProcessingModal
        isOpen={isPesepayModalOpen}
        onClose={() => setIsPesepayModalOpen(false)}
        onSuccess={handlePesepaySuccess}
        orderNumber={tempOrderNumber}
        amountUSD={totalAmountUSD}
        currency={paymentCurrency}
        zigRate={settings.zigExchangeRateEstimate}
        channelCode={selectedChannelCode}
        customerPhone={customerPhone}
        customerName={customerName}
        customerEmail={customerEmail}
      />
    </>
  );
};
