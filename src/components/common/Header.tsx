import React, { useState } from 'react';
import { ShoppingBag, MapPin, ChevronDown, User as UserIcon, Shield, Tractor, Truck, Check } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Role } from '../../types';

export const Header: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    selectedSuburb,
    setSelectedSuburb,
    settings,
    cart,
    cartBreakdown,
    setIsCartOpen,
    setIsAccountModalOpen,
    setIsSupplierRegisterOpen,
    activeTab,
    setActiveTab,
    currencyMode,
    toggleCurrencyMode,
    activeSupplierId,
    setActiveSupplierId,
    suppliers,
  } = useMarketplace();

  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200">
      {/* Top micro-bar: Harare Delivery Suburb & Currency Toggle & Role Switcher */}
      <div className="bg-stone-900 text-stone-200 text-xs py-1.5 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer font-medium"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Delivering to: <strong className="text-white underline decoration-emerald-500/60 underline-offset-2">{selectedSuburb}, Harare</strong></span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {isLocationDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-50" onClick={() => setIsLocationDropdownOpen(false)} />
                  <div className="absolute left-0 mt-2 w-64 bg-white text-stone-900 rounded-lg shadow-xl border border-stone-200 p-2 z-50">
                    <p className="text-[11px] font-semibold text-stone-500 px-2 py-1 uppercase tracking-wider">
                      Select Harare Suburb
                    </p>
                    <div className="max-h-56 overflow-y-auto divide-y divide-stone-100">
                      {settings.deliverySuburbs.map((sub) => (
                        <button
                          key={sub.name}
                          onClick={() => {
                            setSelectedSuburb(sub.name);
                            setIsLocationDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-stone-50 rounded transition-colors ${
                            selectedSuburb === sub.name ? 'bg-emerald-50 text-emerald-800 font-semibold' : ''
                          }`}
                        >
                          <div>
                            <div>{sub.name}</div>
                            <div className="text-[10px] text-stone-500">{sub.zone}</div>
                          </div>
                          {sub.surcharge > 0 ? (
                            <span className="text-[10px] text-stone-500">+${sub.surcharge.toFixed(2)}</span>
                          ) : (
                            <span className="text-[10px] text-emerald-600 font-medium">Standard</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <span className="hidden sm:inline text-stone-600">|</span>
            <span className="hidden sm:inline text-stone-400">
              Cold-Chain Guaranteed · Direct Farm Returns
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Currency Preview Switch */}
            <button
              onClick={toggleCurrencyMode}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
              title="Toggle USD / ZiG estimate preview"
            >
              <span>Currency:</span>
              <span className="font-semibold text-emerald-400">{currencyMode}</span>
              {currencyMode === 'USD' ? (
                <span className="text-stone-400 text-[10px]">(Preview ZiG)</span>
              ) : (
                <span className="text-stone-400 text-[10px]">(1 USD ≈ {settings.zigExchangeRateEstimate} ZiG)</span>
              )}
            </button>

            {/* Quick Interactive Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 hover:text-emerald-100 hover:bg-emerald-900 transition-colors cursor-pointer text-[11px]"
              >
                {currentRole === 'customer' && <UserIcon className="w-3 h-3" />}
                {currentRole === 'supplier' && <Tractor className="w-3 h-3 text-emerald-400" />}
                {currentRole === 'admin' && <Shield className="w-3 h-3 text-amber-400" />}
                {currentRole === 'courier' && <Truck className="w-3 h-3 text-blue-400" />}
                <span className="font-semibold capitalize">{currentRole} View</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {isRoleDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-50" onClick={() => setIsRoleDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-72 bg-white text-stone-900 rounded-lg shadow-xl border border-stone-200 p-2 z-50">
                    <p className="text-[11px] font-semibold text-stone-500 px-2 py-1 uppercase tracking-wider">
                      Interactive Role Switcher
                    </p>
                    <p className="text-[11px] text-stone-500 px-2 pb-2">
                      Test all sides of the marketplace with persistent database sync:
                    </p>
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          setCurrentRole('customer');
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs rounded flex items-center justify-between hover:bg-stone-50 ${
                          currentRole === 'customer' ? 'bg-emerald-50 text-emerald-800 font-semibold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-4 h-4 text-emerald-700" />
                          <div>
                            <div className="font-medium">Customer Mode</div>
                            <div className="text-[11px] text-stone-500">Shop, cart, and place orders</div>
                          </div>
                        </div>
                        {currentRole === 'customer' && <Check className="w-4 h-4 text-emerald-700" />}
                      </button>

                      <div className="pt-1 pb-1 border-t border-stone-100">
                        <button
                          onClick={() => {
                            setCurrentRole('supplier');
                            setIsRoleDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded flex items-center justify-between hover:bg-stone-50 ${
                            currentRole === 'supplier' ? 'bg-emerald-50 text-emerald-800 font-semibold' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Tractor className="w-4 h-4 text-emerald-700" />
                            <div>
                              <div className="font-medium">Farmer / Supplier Portal</div>
                              <div className="text-[11px] text-stone-500">Manage produce, prices & orders</div>
                            </div>
                          </div>
                          {currentRole === 'supplier' && <Check className="w-4 h-4 text-emerald-700" />}
                        </button>

                        {/* If in supplier view, allow picking which farm */}
                        {currentRole === 'supplier' && (
                          <div className="ml-6 pl-2 border-l-2 border-emerald-200 my-1 space-y-1">
                            <p className="text-[10px] text-stone-400">Select active farm:</p>
                            {suppliers.slice(0, 3).map((sup) => (
                              <button
                                key={sup.id}
                                onClick={() => {
                                  setActiveSupplierId(sup.id);
                                  setIsRoleDropdownOpen(false);
                                }}
                                className={`w-full text-left text-[11px] px-2 py-1 rounded hover:bg-stone-100 truncate ${
                                  activeSupplierId === sup.id ? 'font-semibold text-emerald-700' : 'text-stone-600'
                                }`}
                              >
                                {sup.businessName}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setCurrentRole('admin');
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs rounded flex items-center justify-between hover:bg-stone-50 ${
                          currentRole === 'admin' ? 'bg-emerald-50 text-emerald-800 font-semibold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-amber-700" />
                          <div>
                            <div className="font-medium">Marketplace Administrator</div>
                            <div className="text-[11px] text-stone-500">Configure margins, approve suppliers</div>
                          </div>
                        </div>
                        {currentRole === 'admin' && <Check className="w-4 h-4 text-emerald-700" />}
                      </button>

                      <button
                        onClick={() => {
                          setCurrentRole('courier');
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs rounded flex items-center justify-between hover:bg-stone-50 ${
                          currentRole === 'courier' ? 'bg-emerald-50 text-emerald-800 font-semibold' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-blue-700" />
                          <div>
                            <div className="font-medium">Courier & Delivery Fleet</div>
                            <div className="text-[11px] text-stone-500">Consolidated dispatch & routes</div>
                          </div>
                        </div>
                        {currentRole === 'courier' && <Check className="w-4 h-4 text-emerald-700" />}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Top Bar (Conforms strictly to 3-zone Top Bar Contract) */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single Brand Wordmark in display face */}
        <button
          onClick={() => {
            setCurrentRole('customer');
            setActiveTab('shop');
          }}
          className="text-left group cursor-pointer whitespace-nowrap shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              M
            </span>
            <div>
              <span className="text-xl font-bold tracking-tight text-stone-900 group-hover:text-emerald-800 transition-colors">
                MurimiDirect
              </span>
              <span className="block text-[10px] uppercase tracking-wider text-emerald-700 font-medium">
                Farm-to-Kitchen Harare
              </span>
            </div>
          </div>
        </button>

        {/* Zone 2: 4-5 Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-700">
          <button
            onClick={() => {
              if (currentRole !== 'customer') setCurrentRole('customer');
              setActiveTab('shop');
            }}
            className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'shop' && currentRole === 'customer'
                ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800 pb-0.5'
                : ''
            }`}
          >
            Marketplace
          </button>
          <button
            onClick={() => {
              if (currentRole !== 'customer') setCurrentRole('customer');
              setActiveTab('suppliers');
            }}
            className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'suppliers'
                ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800 pb-0.5'
                : ''
            }`}
          >
            Farmers & Producers
          </button>
          <button
            onClick={() => {
              if (currentRole !== 'customer') setCurrentRole('customer');
              setActiveTab('boxes');
            }}
            className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'boxes'
                ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800 pb-0.5'
                : ''
            }`}
          >
            Seasonal Harvest Boxes
          </button>
          <button
            onClick={() => {
              setCurrentRole('supplier');
              setActiveTab('portal');
            }}
            className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRole === 'supplier'
                ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800 pb-0.5'
                : ''
            }`}
          >
            Supplier Portal
          </button>
          <button
            onClick={() => {
              setCurrentRole('admin');
              setActiveTab('admin');
            }}
            className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentRole === 'admin'
                ? 'text-emerald-800 font-semibold border-b-2 border-emerald-800 pb-0.5'
                : ''
            }`}
          >
            Admin Console
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action (Cart Trigger with live items count + Account) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsAccountModalOpen(true)}
            className="p-2 text-stone-700 hover:text-emerald-800 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
            title="Customer Account & Order History"
          >
            <UserIcon className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2.5 px-4 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-900 shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 group active:scale-[0.98]"
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4" />
              {totalCartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-amber-500 text-stone-950 font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {totalCartCount}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold">
              {cart.length === 0 ? 'Basket' : `$${cartBreakdown.subtotalRetail.toFixed(2)}`}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
