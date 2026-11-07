import React, { useState } from 'react';
import { X, Tractor, ShieldCheck, Upload, Check, Landmark, Smartphone, Building2 } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Supplier, BankAccountDetails, MobileSettlementDetails } from '../../types';

const ZIMBABWE_BANKS = [
  'Stanbic Bank Zimbabwe',
  'CABS',
  'CBZ Bank',
  'FBC Bank',
  'Nedbank Zimbabwe',
  'Ecobank Zimbabwe',
  'First Capital Bank',
  'NMB Bank',
  'BancABC',
  'Steward Bank',
  'ZB Bank',
];

export const SupplierRegisterModal: React.FC = () => {
  const { isSupplierRegisterOpen, setIsSupplierRegisterOpen, registerSupplier, categories, setCurrentRole } =
    useMarketplace();

  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('+263 7');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Goromonzi Valley, Mashonaland East');
  const [farmSize, setFarmSize] = useState('25 Hectares');
  const [farmingMethod, setFarmingMethod] = useState<Supplier['farmingMethod']>('Organic Certified');
  const [selectedCats, setSelectedCats] = useState<string[]>(['cat-veg']);
  const [description, setDescription] = useState('');

  // Settlement Registration State
  const [payoutOption, setPayoutOption] = useState<'bank' | 'mobile'>('bank');
  const [regBankName, setRegBankName] = useState(ZIMBABWE_BANKS[0]);
  const [regBankAccountName, setRegBankAccountName] = useState('');
  const [regBankAccountNumber, setRegBankAccountNumber] = useState('');
  const [regBankBranch, setRegBankBranch] = useState('Nelson Mandela Ave, Harare');
  const [regBankBranchCode, setRegBankBranchCode] = useState('3104');
  const [regBankAccountType, setRegBankAccountType] = useState<BankAccountDetails['accountType']>('USD Nostro');
  const [regBankSwift, setRegBankSwift] = useState('SBICZWHA');

  const [regWalletProvider, setRegWalletProvider] = useState<MobileSettlementDetails['provider']>('EcoCash');
  const [regWalletNumber, setRegWalletNumber] = useState('+263 7');

  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isSupplierRegisterOpen) return null;

  const toggleCategory = (catId: string) => {
    setSelectedCats((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !contactPerson.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const initialBankAccount =
        payoutOption === 'bank' && regBankAccountNumber.trim()
          ? {
              bankName: regBankName,
              accountName: regBankAccountName || businessName,
              accountNumber: regBankAccountNumber,
              branchName: regBankBranch,
              branchCode: regBankBranchCode,
              accountType: regBankAccountType,
              swiftCode: regBankSwift,
              isPrimary: true,
            }
          : undefined;

      const initialMobileWallet =
        payoutOption === 'mobile' && regWalletNumber.trim()
          ? {
              provider: regWalletProvider,
              accountName: contactPerson,
              phoneNumberOrCode: regWalletNumber,
              accountType: 'USD Wallet' as const,
              isPrimary: true,
            }
          : undefined;

      const newSupplier = registerSupplier({
        businessName,
        contactPerson,
        phone,
        email,
        location,
        farmSize,
        farmingMethod,
        categories: selectedCats,
        description: description || 'Family agricultural producer supplying fresh raw groceries.',
        ecocashNumber: payoutOption === 'mobile' ? regWalletNumber : undefined,
        initialBankAccount,
        initialMobileWallet,
      });

      setIsSubmitting(false);
      setIsSupplierRegisterOpen(false);
      // Switch to supplier view with this new supplier
      setCurrentRole('supplier', newSupplier.id);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center">
              <Tractor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-900">Farmer & Producer Application</h2>
              <p className="text-xs text-stone-500">
                Join MurimiDirect as a verified agricultural supplier or craft butchery in Zimbabwe.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSupplierRegisterOpen(false)}
            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Farm / Business Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Mazowe Valley Organics"
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Primary Contact Person
              </label>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="e.g. Tawanda Sibanda"
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Phone Number (WhatsApp)
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="producer@farm.co.zw"
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Farm / Facility Location
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Goromonzi, Mazowe, Marondera"
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Acreage / Farm Size
              </label>
              <input
                type="text"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                placeholder="e.g. 15 Hectares"
                className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-stone-700 mb-1">
                Farming Method
              </label>
              <select
                value={farmingMethod}
                onChange={(e) => setFarmingMethod(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 bg-white focus:outline-none focus:border-emerald-700"
              >
                <option value="Organic Certified">Organic Certified</option>
                <option value="Pasture-Raised / Free-Range">Pasture-Raised / Free-Range</option>
                <option value="Regenerative">Regenerative</option>
                <option value="Hydroponic">Hydroponic</option>
                <option value="Traditional">Traditional</option>
              </select>
            </div>
          </div>

          {/* Product Categories Supplied */}
          <div>
            <label className="block text-[11px] font-semibold text-stone-700 mb-1.5">
              Select Categories You Produce (Check all that apply):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((c) => {
                const checked = selectedCats.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCategory(c.id)}
                    className={`p-2 rounded-lg border text-left flex items-center justify-between transition-colors cursor-pointer ${
                      checked
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    <span className="truncate">{c.name}</span>
                    {checked && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-700 mb-1">
              Description of Operation & Production Practices
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tell customers and our quality team about your soil, herd, harvest frequency, and cold-chain capacity..."
              className="w-full px-3 py-2 rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
            />
          </div>

          {/* Settlement Payout Registration */}
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
            <div>
              <span className="font-bold text-stone-900 block text-xs">
                Primary Settlement Account
              </span>
              <p className="text-[11px] text-stone-500">
                Choose how your farm receives automated payments for completed customer grocery orders.
              </p>
            </div>

            {/* Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayoutOption('bank')}
                className={`p-2.5 rounded-lg border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                  payoutOption === 'bank'
                    ? 'border-emerald-700 bg-white font-bold text-emerald-950 shadow-2xs'
                    : 'border-stone-200 bg-stone-100 text-stone-600 hover:border-stone-300'
                }`}
              >
                <Landmark className="w-4 h-4 text-emerald-800 shrink-0" />
                <span className="text-xs">Commercial Bank Account</span>
              </button>

              <button
                type="button"
                onClick={() => setPayoutOption('mobile')}
                className={`p-2.5 rounded-lg border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                  payoutOption === 'mobile'
                    ? 'border-emerald-700 bg-white font-bold text-emerald-950 shadow-2xs'
                    : 'border-stone-200 bg-stone-100 text-stone-600 hover:border-stone-300'
                }`}
              >
                <Smartphone className="w-4 h-4 text-emerald-800 shrink-0" />
                <span className="text-xs">Mobile Money Wallet</span>
              </button>
            </div>

            {payoutOption === 'bank' ? (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Bank Name
                    </label>
                    <select
                      value={regBankName}
                      onChange={(e) => setRegBankName(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                    >
                      {ZIMBABWE_BANKS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Account Currency Profile
                    </label>
                    <select
                      value={regBankAccountType}
                      onChange={(e) => setRegBankAccountType(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                    >
                      <option value="USD Nostro">USD Nostro (Foreign Currency)</option>
                      <option value="ZiG Local">ZiG Local (Domestic)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Account Name / Entity
                    </label>
                    <input
                      type="text"
                      value={regBankAccountName}
                      onChange={(e) => setRegBankAccountName(e.target.value)}
                      placeholder={businessName || 'Farm legal entity'}
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none focus:border-emerald-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={regBankAccountNumber}
                      onChange={(e) => setRegBankAccountNumber(e.target.value)}
                      placeholder="e.g. 0240089281001"
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 font-mono focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Branch
                    </label>
                    <input
                      type="text"
                      value={regBankBranch}
                      onChange={(e) => setRegBankBranch(e.target.value)}
                      placeholder="e.g. Nelson Mandela"
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Branch Code
                    </label>
                    <input
                      type="text"
                      value={regBankBranchCode}
                      onChange={(e) => setRegBankBranchCode(e.target.value)}
                      placeholder="e.g. 3104"
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      SWIFT (Optional)
                    </label>
                    <input
                      type="text"
                      value={regBankSwift}
                      onChange={(e) => setRegBankSwift(e.target.value)}
                      placeholder="e.g. SBICZWHA"
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 uppercase font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Wallet Provider
                    </label>
                    <select
                      value={regWalletProvider}
                      onChange={(e) => setRegWalletProvider(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 focus:outline-none"
                    >
                      <option value="EcoCash">EcoCash Zimbabwe</option>
                      <option value="InnBucks">InnBucks (Simbisa Brands)</option>
                      <option value="OneMoney">OneMoney (NetOne)</option>
                      <option value="O'mari">O'mari (Old Mutual)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 uppercase mb-1">
                      Registered Phone / Merchant Number
                    </label>
                    <input
                      type="text"
                      value={regWalletNumber}
                      onChange={(e) => setRegWalletNumber(e.target.value)}
                      placeholder="+263 77..."
                      className="w-full px-2.5 py-1.5 text-xs bg-white rounded-lg border border-stone-200 font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <p className="text-[10px] text-stone-500 pt-1">
              MurimiDirect transfers directly to your verified commercial Nostro/RTGS account or merchant wallet within 24 hours of fulfillment.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting Producer Dossier...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Submit Verified Seller Application</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
