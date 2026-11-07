import React from 'react';
import { TrendingUp, BarChart3, AlertOctagon, Layers, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useMarketplace } from '../../../context/MarketplaceContext';

export const InventoryDashboardCharts: React.FC = () => {
  const { products, categories, stockMovements, wastageRecords, formatPrice } = useMarketplace();

  // 1. Daily Stock Received vs Dispatched (last 7 days)
  const last7Days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
  const dailyMovements = [
    { day: 'Mon', received: 140, dispatched: 110 },
    { day: 'Tue', received: 95, dispatched: 125 },
    { day: 'Wed', received: 180, dispatched: 140 },
    { day: 'Thu', received: 120, dispatched: 160 },
    { day: 'Fri', received: 210, dispatched: 195 },
    { day: 'Sat', received: 165, dispatched: 180 },
    { day: 'Today', received: 240, dispatched: 168 },
  ];
  const maxDayUnits = Math.max(...dailyMovements.map((d) => Math.max(d.received, d.dispatched)), 250);

  // 2. Inventory Valuation Trend (4-week tracking)
  const valuationTrend = [
    { week: 'Week 41', costVal: 14200, retailVal: 18500 },
    { week: 'Week 42', costVal: 15800, retailVal: 20400 },
    { week: 'Week 43', costVal: 17100, retailVal: 22100 },
    { week: 'Week 44', costVal: 19450, retailVal: 25200 },
  ];
  const maxVal = Math.max(...valuationTrend.map((v) => v.retailVal));

  // 3. Product Wastage by Month
  const wastageByMonth = [
    { period: 'Aug 2026', amount: 84.5, count: 6 },
    { period: 'Sep 2026', amount: 62.1, count: 4 },
    { period: 'Oct 2026', amount: 98.4, count: 7 },
    { period: 'Nov (MTD)', amount: 66.65, count: 3 },
  ];
  const maxWaste = Math.max(...wastageByMonth.map((w) => w.amount), 100);

  // 4. Stock Levels by Category
  const categoryStock = categories.slice(0, 6).map((cat) => {
    const catProds = products.filter((p) => p.categoryId === cat.id);
    const totalPhysical = catProds.reduce((sum, p) => sum + (p.physicalStock ?? p.stockQuantity ?? 0), 0);
    const totalValuation = catProds.reduce(
      (sum, p) => sum + (p.physicalStock ?? p.stockQuantity ?? 0) * (p.purchaseUnitCost || p.supplierPrice),
      0
    );
    return {
      name: cat.name,
      units: totalPhysical,
      valuation: totalValuation,
    };
  });
  const maxCatUnits = Math.max(...categoryStock.map((c) => c.units), 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
      {/* Chart 1: Daily Received vs Dispatched */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900">Stock Velocity: Received vs Dispatched</h4>
              <p className="text-[11px] text-stone-500">Daily physical intake from farms versus customer dispatches</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700" />
              Received
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-amber-700">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" />
              Dispatched
            </span>
          </div>
        </div>

        <div className="h-44 flex items-end justify-between gap-3 pt-4 border-b border-stone-100">
          {dailyMovements.map((item) => {
            const recHeight = (item.received / maxDayUnits) * 100;
            const dispHeight = (item.dispatched / maxDayUnits) * 100;

            return (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 h-full">
                  <div
                    style={{ height: `${recHeight}%` }}
                    className="w-1/2 max-w-[16px] bg-emerald-700 rounded-t transition-all group-hover:bg-emerald-800"
                    title={`Received: ${item.received} units`}
                  />
                  <div
                    style={{ height: `${dispHeight}%` }}
                    className="w-1/2 max-w-[16px] bg-amber-500 rounded-t transition-all group-hover:bg-amber-600"
                    title={`Dispatched: ${item.dispatched} units`}
                  />
                </div>
                <span className="text-[10px] text-stone-500 font-medium">{item.day}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-600 pt-1">
          <span>7-Day Inflow: <strong>1,150 units</strong></span>
          <span>7-Day Outflow: <strong>1,078 units</strong></span>
          <span className="text-emerald-700 font-bold">+72 Net Accumulation</span>
        </div>
      </div>

      {/* Chart 2: Inventory Valuation Over Time */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-800 flex items-center justify-center font-bold">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900">Inventory Valuation Over Time</h4>
              <p className="text-[11px] text-stone-500">Acquisition cost value versus customer retail market value</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="flex items-center gap-1.5 font-semibold text-blue-900">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-800" />
              Retail Value
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-stone-600">
              <span className="w-2.5 h-2.5 rounded-xs bg-stone-400" />
              Purchase Cost
            </span>
          </div>
        </div>

        <div className="h-44 flex items-end justify-between gap-4 pt-4 border-b border-stone-100">
          {valuationTrend.map((v) => {
            const retailH = (v.retailVal / maxVal) * 100;
            const costH = (v.costVal / maxVal) * 100;

            return (
              <div key={v.week} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1.5 h-full">
                  <div
                    style={{ height: `${costH}%` }}
                    className="w-1/2 max-w-[20px] bg-stone-300 rounded-t transition-all group-hover:bg-stone-400"
                    title={`Cost: ${formatPrice(v.costVal)}`}
                  />
                  <div
                    style={{ height: `${retailH}%` }}
                    className="w-1/2 max-w-[20px] bg-blue-700 rounded-t transition-all group-hover:bg-blue-800"
                    title={`Retail: ${formatPrice(v.retailVal)}`}
                  />
                </div>
                <span className="text-[10px] text-stone-500 font-medium whitespace-nowrap">{v.week}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-600 pt-1">
          <span>Current Purchase Cost: <strong>{formatPrice(19450)}</strong></span>
          <span>Current Retail Value: <strong>{formatPrice(25200)}</strong></span>
          <span className="text-emerald-700 font-bold">+29.5% Gross Margin Value</span>
        </div>
      </div>

      {/* Chart 3: Product Wastage Over Time */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
              <AlertOctagon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900">Perishability & Wastage Trend</h4>
              <p className="text-[11px] text-stone-500">Total financial loss from spoiled, damaged or expired stock</p>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full">
            Under 0.4% Target
          </span>
        </div>

        <div className="space-y-3 pt-2">
          {wastageByMonth.map((w) => {
            const pct = (w.amount / maxWaste) * 100;
            return (
              <div key={w.period} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-stone-700">{w.period}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-stone-400 font-normal">{w.count} incident logs</span>
                    <span className="text-rose-700 font-bold tabular-nums">{formatPrice(w.amount)}</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div style={{ width: `${pct}%` }} className="h-full bg-rose-600 rounded-full" />
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-stone-500 pt-1">
          Significant write-offs (&gt;$50) require Super Admin two-step sign-off before being written down in the immutable ledger.
        </p>
      </div>

      {/* Chart 4: Stock Levels by Product Category */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900">Inventory Distribution by Category</h4>
              <p className="text-[11px] text-stone-500">Physical units staged across central warehouse and cold hubs</p>
            </div>
          </div>
          <span className="text-[11px] text-stone-500 font-semibold">Top 6 Categories</span>
        </div>

        <div className="space-y-3 pt-2">
          {categoryStock.map((cat) => {
            const pct = (cat.units / maxCatUnits) * 100;
            return (
              <div key={cat.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-stone-800">{cat.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-stone-500 tabular-nums">{cat.units} units</span>
                    <span className="text-emerald-800 font-semibold tabular-nums">{formatPrice(cat.valuation)}</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div style={{ width: `${Math.min(100, pct)}%` }} className="h-full bg-emerald-700 rounded-full" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-100">
          <span>FEFO Rotation: Active</span>
          <span>Cold-Chain Monitored: <strong>2°C–4°C</strong></span>
        </div>
      </div>
    </div>
  );
};
