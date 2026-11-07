import React from 'react';
import { Tractor, MapPin, Award, ArrowRight, ShieldCheck, PlusCircle } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

interface FarmDirectoryProps {
  onSelectSupplierFilter: (supplierId: string) => void;
}

export const FarmDirectory: React.FC<FarmDirectoryProps> = ({ onSelectSupplierFilter }) => {
  const { suppliers, products, setIsSupplierRegisterOpen } = useMarketplace();

  return (
    <section className="py-12 bg-stone-100/70 border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 uppercase tracking-wide mb-1">
              <span>Verified Zimbabwean Producers</span>
              <span aria-hidden="true">·</span>
              <span>Regional Traceability</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              Know where your food is grown.
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
              Every item on MurimiDirect is linked to a registered farm or artisanal producer. Meet the growers delivering to Harare.
            </p>
          </div>

          <button
            onClick={() => setIsSupplierRegisterOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-800 text-white rounded-lg text-xs font-semibold hover:bg-emerald-900 transition-colors shadow-xs cursor-pointer self-start md:self-auto shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Apply as a Producer</span>
          </button>
        </div>

        {/* Farm Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suppliers.map((sup) => {
            const farmProductsCount = products.filter((p) => p.supplierId === sup.id).length;

            return (
              <div
                key={sup.id}
                className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Farm Image Banner */}
                  <div className="relative h-44 bg-stone-200 overflow-hidden">
                    <img
                      src={sup.imageUrl || '/src/assets/images/farm_produce_box_1794052889672.jpg'}
                      alt={sup.businessName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute top-2.5 left-2.5 bg-stone-900/80 backdrop-blur-xs text-white text-[11px] font-medium px-2 py-0.5 rounded flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-400" />
                      <span>{sup.distanceFromHarareKm} km from Harare</span>
                    </div>

                    <div className="absolute top-2.5 right-2.5 bg-emerald-900/90 text-emerald-200 text-[11px] font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>{sup.verificationStatus === 'verified' ? 'Verified Producer' : 'Pending Verification'}</span>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
                      <span className="font-semibold text-emerald-800">{sup.farmingMethod}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sup.farmSize}</span>
                    </div>

                    <h3 className="text-lg font-bold text-stone-900 mb-2">
                      {sup.businessName}
                    </h3>

                    <p className="text-xs text-stone-600 line-clamp-3 mb-4 leading-relaxed">
                      {sup.description}
                    </p>

                    <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span>Contact: <strong>{sup.contactPerson}</strong></span>
                      <span>{farmProductsCount} active harvests</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={() => onSelectSupplierFilter(sup.id)}
                    className="w-full py-2.5 bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 text-stone-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>View {sup.businessName.split(' ')[0]}'s Produce</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
