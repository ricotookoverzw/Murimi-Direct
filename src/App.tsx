/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MarketplaceView } from './components/customer/MarketplaceView';
import { FarmDirectory } from './components/customer/FarmDirectory';
import { SeasonalBoxesSection } from './components/customer/SeasonalBoxesSection';
import { CartDrawer } from './components/customer/CartDrawer';
import { CheckoutModal } from './components/customer/CheckoutModal';
import { ProductDetailModal } from './components/customer/ProductDetailModal';
import { OrderTrackerModal } from './components/customer/OrderTrackerModal';
import { CustomerAccountModal } from './components/customer/CustomerAccountModal';
import { SupplierRegisterModal } from './components/supplier/SupplierRegisterModal';
import { SupplierPortal } from './components/supplier/SupplierPortal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CourierPortal } from './components/delivery/CourierPortal';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { currentRole, activeTab, setActiveTab, toasts } = useMarketplace();
  const [selectedFarmFilter, setSelectedFarmFilter] = useState<string | null>(null);

  const handleSelectFarmFilter = (supplierId: string) => {
    setSelectedFarmFilter(supplierId);
    setActiveTab('shop');
    // Scroll to products
    const el = document.getElementById('marketplace-products');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Header />

      {/* Main View Router */}
      <main className="flex-1">
        {currentRole === 'courier' ? (
          <CourierPortal />
        ) : currentRole === 'admin' ? (
          <AdminDashboard />
        ) : currentRole === 'supplier' ? (
          <SupplierPortal />
        ) : activeTab === 'suppliers' ? (
          <>
            <FarmDirectory onSelectSupplierFilter={handleSelectFarmFilter} />
            <MarketplaceView
              supplierFilterId={selectedFarmFilter}
              onClearSupplierFilter={() => setSelectedFarmFilter(null)}
            />
          </>
        ) : activeTab === 'boxes' ? (
          <>
            <SeasonalBoxesSection />
            <MarketplaceView
              supplierFilterId={selectedFarmFilter}
              onClearSupplierFilter={() => setSelectedFarmFilter(null)}
            />
          </>
        ) : (
          <>
            <MarketplaceView
              supplierFilterId={selectedFarmFilter}
              onClearSupplierFilter={() => setSelectedFarmFilter(null)}
            />
            <FarmDirectory onSelectSupplierFilter={handleSelectFarmFilter} />
            <SeasonalBoxesSection />
          </>
        )}
      </main>

      <Footer />

      {/* Persistent Modals */}
      <CartDrawer />
      <CheckoutModal />
      <ProductDetailModal />
      <OrderTrackerModal />
      <CustomerAccountModal />
      <SupplierRegisterModal />

      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2.5 transition-all transform animate-in slide-in-from-bottom-2 ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-800'
                : toast.type === 'warning'
                ? 'bg-amber-950 text-amber-100 border-amber-800'
                : toast.type === 'info'
                ? 'bg-stone-900 text-stone-100 border-stone-800'
                : 'bg-emerald-950 text-emerald-100 border-emerald-800'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            ) : (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <MarketplaceProvider>
      <MainLayout />
    </MarketplaceProvider>
  );
}
