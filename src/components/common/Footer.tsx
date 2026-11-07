import React from 'react';
import { ShieldCheck, Truck, Tractor, MapPin, Phone, Mail } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export const Footer: React.FC = () => {
  const { setCurrentRole, setIsSupplierRegisterOpen, setActiveTab } = useMarketplace();

  return (
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-lg">
                M
              </span>
              <div>
                <span className="text-lg font-bold tracking-tight text-white block">
                  MurimiDirect
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider block">
                  Farm-to-Kitchen Harare
                </span>
              </div>
            </div>

            <p className="text-stone-400 leading-relaxed text-xs">
              A modern agricultural grocery marketplace connecting Harare households directly with farmers, craft butcheries, and food producers across Zimbabwe.
            </p>

            <div className="pt-2 text-stone-400 space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>Harare Distribution Hub, Zimbabwe</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>WhatsApp Dispatch: +263 77 200 4545</span>
              </div>
            </div>
          </div>

          {/* Harare Suburb Coverage */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Harare Delivery Zones
            </h4>
            <ul className="space-y-1.5 text-stone-400 text-xs">
              <li>Borrowdale & Borrowdale Brooke</li>
              <li>Mount Pleasant & Vainona</li>
              <li>Avondale, Belgravia & Alexandra Park</li>
              <li>Chisipite, Highlands & Newlands</li>
              <li>Glen Lorne & Greystone Park</li>
              <li>Marlborough & Westgate</li>
              <li>Harare Central Business District</li>
            </ul>
          </div>

          {/* Producer Regions */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Source Farming Districts
            </h4>
            <ul className="space-y-1.5 text-stone-400 text-xs">
              <li>Goromonzi Organic Greens & Herbs</li>
              <li>Mazowe Valley Citrus & Vegetables</li>
              <li>Beatrice Grass-Fed Cattle & Boer Goats</li>
              <li>Marondera Free-Range Poultry & Eggs</li>
              <li>Mvurwi & Doma Farmstead Creameries</li>
              <li>Lake Kariba Sustainable Day-Boat Tilapia</li>
              <li>Shamva Grains, Roundnuts & Sugar Beans</li>
            </ul>
          </div>

          {/* Producer & Platform Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Marketplace Operations
            </h4>
            <button
              onClick={() => setIsSupplierRegisterOpen(true)}
              className="w-full text-left py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-emerald-400 hover:text-white transition-colors cursor-pointer font-medium"
            >
              + Apply as a Farmer / Supplier
            </button>
            <button
              onClick={() => {
                setCurrentRole('supplier');
                setActiveTab('portal');
              }}
              className="w-full text-left py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              Supplier Management Portal
            </button>
            <button
              onClick={() => {
                setCurrentRole('admin');
                setActiveTab('admin');
              }}
              className="w-full text-left py-2 px-3 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white transition-colors cursor-pointer"
            >
              Administrator Pricing & Margins
            </button>
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
          <div>
            © {new Date().getFullYear()} MurimiDirect Zimbabwe. Direct Farm-to-Consumer Grocery Marketplace.
          </div>
          <div className="flex items-center gap-4">
            <span>Primary Currency: USD</span>
            <span>·</span>
            <span>EcoCash & Card Ready</span>
            <span>·</span>
            <span>Refrigerated Cold-Chain Fleet</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
