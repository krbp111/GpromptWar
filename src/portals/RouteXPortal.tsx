import React, { useMemo, useState } from 'react';
import { Navigation, QrCode, Search, Accessibility, ArrowUpDown, AlertTriangle } from 'lucide-react';
import { EcosystemState } from '../types';

interface RouteXPortalProps {
  state: EcosystemState;
  initialDestination?: string;
}

const ENTRY_POINTS = [
  { id: 'qr-main', label: 'QR-01: Main Atrium Entrance (GF)', x: 50, y: 88, floor: 'Ground Floor' },
  { id: 'qr-west', label: 'QR-02: West Parking Gate (GF)', x: 12, y: 52, floor: 'Ground Floor' },
  { id: 'qr-metro', label: 'QR-03: Metro Skywalk Entry (L1)', x: 88, y: 52, floor: 'Level 1' },
];

export const RouteXPortal: React.FC<RouteXPortalProps> = ({ state, initialDestination }) => {
  const mall = state.malls[0];
  const [entryId, setEntryId] = useState(ENTRY_POINTS[0].id);
  const [selectedFloor, setSelectedFloor] = useState(mall?.floors[0] || 'Ground Floor');
  const [searchShop, setSearchShop] = useState(initialDestination || '');
  const [preferLift, setPreferLift] = useState(true);
  const [targetShopId, setTargetShopId] = useState<string>(() => {
    const found = mall?.shops.find((s) =>
      initialDestination ? s.name.toLowerCase().includes(initialDestination.toLowerCase()) : false
    );
    return found?.id || mall?.shops[0]?.id || '';
  });

  const entry = ENTRY_POINTS.find((e) => e.id === entryId) || ENTRY_POINTS[0];
  const targetShop = mall?.shops.find((s) => s.id === targetShopId) || mall?.shops[0];

  const matchingShops = useMemo(() => {
    if (!mall) return [];
    const q = searchShop.trim().toLowerCase();
    return mall.shops.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.shopNumber.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [mall, searchShop]);

  if (!mall || !targetShop) return null;

  const liftNode = { x: 50, y: 50 };
  const stairsNode = { x: 20, y: 50 };
  const transitNode = preferLift ? liftNode : stairsNode;
  const needsFloorChange = entry.floor !== targetShop.floor;

  const floorShops = mall.shops.filter((s) => s.floor === selectedFloor);

  // Simulated distance & steps
  const dx = targetShop.x - entry.x;
  const dy = targetShop.y - entry.y;
  const approxMeters = Math.round(Math.hypot(dx, dy) * 2.2 + (needsFloorChange ? 35 : 0));
  const walkMinutes = Math.max(1, Math.ceil(approxMeters / 65));

  const routeSteps = [
    `Scan ${entry.label} to calibrate starting anchor.`,
    `Walk ${Math.round(approxMeters * 0.4)}m toward Central Atrium ${preferLift ? 'Glass Elevators' : 'East Staircase'}.`,
    ...(needsFloorChange
      ? [`Take ${preferLift ? 'Elevator Bank A' : 'Stairwell B'} from ${entry.floor} to ${targetShop.floor}.`]
      : [`Stay on ${entry.floor} and follow cyan corridor markers.`]),
    `Arrive at Unit ${targetShop.shopNumber} — ${targetShop.name}.`,
  ];

  return (
    <div className="space-y-6">
      {/* Honest Simulation Disclaimer */}
      <div className="aurora-card rounded-3xl p-5 border-l-4 border-l-[#42BDEB] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-[#42BDEB]" />
            <h2 className="text-xl font-extrabold">RouteX Indoor & Outdoor Navigation Preview</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-bold">
              SIMULATED PROTOTYPE
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Future integration module for <strong>RouteX</strong> (Developed by AIK Team — Founder: Krishna · Co-Founder: Abhitodhan).
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] px-3 py-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Simulated route guidance only. Real-time IPS/BLE beacons not connected.</span>
        </div>
      </div>

      {/* Controls & Interactive Floor Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5 mb-1.5">
              <QrCode className="w-3.5 h-3.5 text-[#FF5B62]" />
              <span>1. QR Entry Point</span>
            </label>
            <select
              value={entryId}
              onChange={(e) => setEntryId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl aurora-surface text-xs font-semibold"
            >
              {ENTRY_POINTS.map((ep) => (
                <option key={ep.id} value={ep.id}>{ep.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-1.5 mb-1.5">
              <Search className="w-3.5 h-3.5 text-[#42BDEB]" />
              <span>2. Destination Shop</span>
            </label>
            <input
              value={searchShop}
              onChange={(e) => setSearchShop(e.target.value)}
              placeholder="Search shop name or unit..."
              className="w-full px-3 py-2 rounded-xl aurora-surface text-xs mb-2"
            />
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {matchingShops.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setTargetShopId(s.id);
                    setSelectedFloor(s.floor);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                    s.id === targetShop.id
                      ? 'bg-[#42BDEB]/15 border border-[#42BDEB] font-bold'
                      : 'aurora-surface hover:opacity-90'
                  }`}
                >
                  <span className="truncate">{s.name}</span>
                  <span className="text-[10px] text-[var(--text-muted)] shrink-0 ml-2">
                    {s.shopNumber} · {s.floor}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between aurora-surface rounded-2xl p-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Accessibility className="w-4 h-4 text-[#42DCC5]" />
              <span>{preferLift ? 'Lift / Elevator Mode' : 'Stairs Mode'}</span>
            </div>
            <button
              onClick={() => setPreferLift((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-card)] text-[11px] font-bold cursor-pointer"
            >
              <ArrowUpDown className="w-3 h-3" />
              <span>Switch</span>
            </button>
          </div>

          {/* Turn-by-turn Simulated Guidance */}
          <div className="aurora-surface rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Simulated Route Summary</span>
              <span className="text-[#42BDEB]">~{approxMeters}m · {walkMinutes} min walk</span>
            </div>
            <ol className="space-y-1.5 text-xs text-[var(--text-secondary)] list-decimal pl-4">
              {routeSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        {/* SVG Multi-Floor Blueprint Map */}
        <div className="lg:col-span-2 aurora-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 overflow-x-auto">
              {mall.floors.map((fl) => (
                <button
                  key={fl}
                  onClick={() => setSelectedFloor(fl)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    selectedFloor === fl
                      ? 'bg-[#17243B] text-white dark:bg-[#42BDEB] dark:text-slate-950'
                      : 'aurora-surface text-[var(--text-secondary)]'
                  }`}
                >
                  {fl}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              Showing {floorShops.length} shops on {selectedFloor}
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[#0E1629] text-white p-3">
            <svg viewBox="0 0 100 100" className="w-full h-[380px]">
              {/* Architectural Grid */}
              <defs>
                <pattern id="rxGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1E293B" strokeWidth="0.3" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#rxGrid)" rx="4" />

              {/* Corridors */}
              <rect x="8" y="44" width="84" height="12" rx="2" fill="#17243B" stroke="#334155" strokeWidth="0.4" />
              <rect x="44" y="10" width="12" height="80" rx="2" fill="#17243B" stroke="#334155" strokeWidth="0.4" />

              {/* Lift & Stairs Nodes */}
              <g>
                <rect x="46.5" y="46.5" width="7" height="7" rx="1.5" fill="#42DCC5" fillOpacity="0.25" stroke="#42DCC5" strokeWidth="0.5" />
                <text x="50" y="51" fontSize="2.6" fill="#42DCC5" textAnchor="middle" fontWeight="bold">LIFT</text>
              </g>
              <g>
                <rect x="16.5" y="46.5" width="7" height="7" rx="1.5" fill="#FFD166" fillOpacity="0.22" stroke="#FFD166" strokeWidth="0.5" />
                <text x="20" y="51" fontSize="2.4" fill="#FFD166" textAnchor="middle" fontWeight="bold">STAIRS</text>
              </g>

              {/* Simulated Path Visualization */}
              <polyline
                points={`${entry.x},${entry.y} ${transitNode.x},${entry.y} ${transitNode.x},${transitNode.y} ${targetShop.x},${transitNode.y} ${targetShop.x},${targetShop.y}`}
                fill="none"
                stroke="#42BDEB"
                strokeWidth="1.2"
                strokeDasharray="2 1.2"
              />

              {/* QR Entry Anchor */}
              <circle cx={entry.x} cy={entry.y} r="2.6" fill="#FF5B62" stroke="#FFFFFF" strokeWidth="0.6" />
              <text x={entry.x} y={entry.y - 4} fontSize="2.8" fill="#FF9854" textAnchor="middle" fontWeight="bold">
                QR START
              </text>

              {/* Shops on Selected Floor */}
              {floorShops.map((s) => {
                const isDest = s.id === targetShop.id;
                return (
                  <g
                    key={s.id}
                    onClick={() => setTargetShopId(s.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={s.x - 10}
                      y={s.y - 6}
                      width="20"
                      height="12"
                      rx="2"
                      fill={isDest ? '#A66BFA' : '#1E293B'}
                      fillOpacity={isDest ? 0.35 : 0.85}
                      stroke={isDest ? '#42BDEB' : '#475569'}
                      strokeWidth={isDest ? '0.9' : '0.4'}
                    />
                    <text x={s.x} y={s.y - 0.5} fontSize="2.5" fill="#F8FAFC" textAnchor="middle" fontWeight="bold">
                      {s.shopNumber}
                    </text>
                    <text x={s.x} y={s.y + 3.2} fontSize="2.1" fill="#94A3B8" textAnchor="middle">
                      {s.name.slice(0, 15)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
