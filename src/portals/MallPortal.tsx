import React, { useState } from 'react';
import { Building2, Clock, Tag, Plus, Navigation, TrendingUp } from 'lucide-react';
import { EcosystemState } from '../types';
import { api } from '../api';

interface MallPortalProps {
  state: EcosystemState;
  onRefresh: () => Promise<void>;
  onNavigateRouteX: (shopName: string) => void;
}

export const MallPortal: React.FC<MallPortalProps> = ({
  state,
  onRefresh,
  onNavigateRouteX,
}) => {
  const mall = state.malls[0];
  const [activeFloor, setActiveFloor] = useState<string>('All');
  const [showAddShop, setShowAddShop] = useState(false);
  const [newShop, setNewShop] = useState({
    shopNumber: '',
    name: '',
    category: 'Clothing & Fashion',
    floor: mall?.floors[0] || 'Ground Floor',
    hours: '10:00 AM – 09:30 PM',
    offer: '',
  });

  if (!mall) return null;

  const floors = ['All', ...mall.floors];
  const filteredShops =
    activeFloor === 'All' ? mall.shops : mall.shops.filter((s) => s.floor === activeFloor);

  const handleAddShop = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createMallShop({ mallId: mall.id, ...newShop });
    await onRefresh();
    setShowAddShop(false);
    setNewShop({
      shopNumber: '',
      name: '',
      category: 'Clothing & Fashion',
      floor: mall.floors[0],
      hours: '10:00 AM – 09:30 PM',
      offer: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Mall Profile Header */}
      <div className="aurora-card aurora-ambient-header rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#42BDEB]" />
            <h2 className="text-xl font-extrabold">{mall.name}</h2>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#42DCC5]/15 text-[#0E9F8D] dark:text-[#42DCC5]">
              Sample Mall Profile
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {mall.address} · {mall.floors.length} Floors · {mall.shops.length} Active Shops
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="aurora-surface px-4 py-2 rounded-2xl text-xs">
            <span className="text-[var(--text-muted)]">Est. Daily Footfall: </span>
            <span className="font-extrabold">{mall.dailyFootfallEstimate.toLocaleString()}</span>
          </div>
          <button
            onClick={() => setShowAddShop((v) => !v)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl aurora-cta text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Mall Shop</span>
          </button>
        </div>
      </div>

      {/* Add Shop Form */}
      {showAddShop && (
        <form onSubmit={handleAddShop} className="aurora-card rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={newShop.shopNumber}
            onChange={(e) => setNewShop({ ...newShop, shopNumber: e.target.value })}
            placeholder="Shop Number (e.g. L2-14)"
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
          />
          <input
            required
            value={newShop.name}
            onChange={(e) => setNewShop({ ...newShop, name: e.target.value })}
            placeholder="Shop Name"
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
          />
          <select
            value={newShop.floor}
            onChange={(e) => setNewShop({ ...newShop, floor: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
          >
            {mall.floors.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <input
            value={newShop.category}
            onChange={(e) => setNewShop({ ...newShop, category: e.target.value })}
            placeholder="Category"
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
          />
          <input
            value={newShop.offer}
            onChange={(e) => setNewShop({ ...newShop, offer: e.target.value })}
            placeholder="Active Promotion / Offer"
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
          />
          <button type="submit" className="px-4 py-2.5 rounded-xl aurora-cta text-xs font-bold cursor-pointer">
            Add Shop to Floor
          </button>
        </form>
      )}

      {/* Multi-Floor Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {floors.map((floor) => (
          <button
            key={floor}
            onClick={() => setActiveFloor(floor)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              activeFloor === floor
                ? 'bg-[#17243B] text-white dark:bg-[#42BDEB] dark:text-slate-950'
                : 'aurora-card text-[var(--text-secondary)]'
            }`}
          >
            {floor}
          </button>
        ))}
      </div>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredShops.map((shop) => (
          <div key={shop.id} className="aurora-card rounded-3xl overflow-hidden flex flex-col justify-between">
            <div>
              <div className="h-40 overflow-hidden relative bg-[var(--bg-elevated)]">
                <img src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold">
                  Unit {shop.shopNumber} · {shop.floor}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-bold text-base">{shop.name}</h3>
                <p className="text-xs text-[var(--text-muted)]">{shop.category}</p>
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{shop.hours}</span>
                </div>
                {shop.offer && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF9854]/15 text-[#FF5B62] text-[11px] font-bold">
                    <Tag className="w-3 h-3" />
                    <span>{shop.offer}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="p-4 pt-0">
              <button
                onClick={() => onNavigateRouteX(shop.name)}
                className="w-full py-2.5 rounded-xl aurora-ai-pill text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#42BDEB]" />
                <span>Navigate Inside via RouteX</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mall Discovery Analytics (Clearly labelled simulated baseline) */}
      <div className="aurora-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#42DCC5]" />
            <span>Mall Floor Discovery & Footfall Breakdown</span>
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">Simulated Mall Telemetry</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {mall.floors.map((f, idx) => {
            const count = mall.shops.filter((s) => s.floor === f).length;
            const share = [38, 28, 20, 14][idx] || 15;
            return (
              <div key={f} className="aurora-surface rounded-2xl p-4 space-y-2">
                <div className="text-xs font-bold">{f}</div>
                <div className="text-lg font-extrabold">{share}% Footfall</div>
                <div className="w-full h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                  <div className="h-full aurora-gradient-bg" style={{ width: `${share}%` }} />
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">{count} registered units</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
