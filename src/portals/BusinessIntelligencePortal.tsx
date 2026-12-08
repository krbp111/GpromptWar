import React from 'react';
import {
  BarChart3,
  Download,
  Sparkles,
  Users,
  Eye,
  ShoppingBag,
  TrendingUp,
  Info,
} from 'lucide-react';
import { EcosystemState } from '../types';

interface BusinessIntelligencePortalProps {
  state: EcosystemState;
}

export const BusinessIntelligencePortal: React.FC<BusinessIntelligencePortalProps> = ({ state }) => {
  const liveSalesTotal = state.orders.reduce((acc, o) => acc + o.total, 0);
  const totalProfileViews = state.businesses.reduce((acc, b) => acc + b.profileViews, 0);
  const totalProductViews = state.products.reduce((acc, p) => acc + p.views, 0);
  const topProducts = [...state.products].sort((a, b) => b.views - a.views).slice(0, 5);

  const segments = [
    { name: 'High-Intent Local Shoppers', share: 38, conversion: '6.4%', avgOrder: '₹3,450', color: '#FF5B62' },
    { name: 'Weekend Mall & Dining Visitors', share: 29, conversion: '5.1%', avgOrder: '₹2,180', color: '#42BDEB' },
    { name: 'Tech & Camera Creators', share: 19, conversion: '4.3%', avgOrder: '₹42,900', color: '#A66BFA' },
    { name: 'Repeat Wellness & Grocery Subscribers', share: 14, conversion: '8.2%', avgOrder: '₹1,390', color: '#42DCC5' },
  ];

  const monthlyTrend = [
    { label: 'Jul', value: 48 },
    { label: 'Aug', value: 62 },
    { label: 'Sep', value: 58 },
    { label: 'Oct', value: 79 },
    { label: 'Nov', value: 91 },
    { label: 'Dec', value: 100 },
  ];

  const recommendations = [
    {
      title: 'Boost Evening Dining & Salon Bundle',
      reason: 'Weekend Mall Visitors convert at 5.1% — cross-promoting Saffron Atelier + Noir & Gold increases repeat visits.',
      impact: '+18% projected bookings (Sample insight)',
    },
    {
      title: 'Restock Low-Inventory High-View SKUs',
      reason: `${state.products.filter((p) => p.stock < 12).length} featured products have under 12 units while ranking in top product views.`,
      impact: 'Prevents ~₹1.4L lost checkout demand',
    },
    {
      title: 'Shift 30% Campaign Spend to WhatsApp Promos',
      reason: 'Repeat Wellness & Grocery subscribers show 8.2% conversion on direct WhatsApp discount drops.',
      impact: '2.4x faster offer redemption',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Real vs Sample Data Distinction */}
      <div className="aurora-card aurora-ambient-header rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#42BDEB]" />
            <h2 className="text-xl font-extrabold">Business Intelligence & AI Insights</h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Real-time session totals paired with clearly labelled baseline sample trends & customer segments.
          </p>
        </div>
        <a
          href="/api/analytics/export"
          download="veyorak-bi-analytics.csv"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl aurora-cta text-xs font-bold shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV (Power BI / Python)</span>
        </a>
      </div>

      {/* Data Provenance Banner */}
      <div className="aurora-surface rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs">
        <Info className="w-4 h-4 text-[#42BDEB] shrink-0" />
        <span>
          <strong>Data Transparency:</strong> Order revenue (₹{liveSalesTotal.toLocaleString('en-IN')}),{' '}
          {state.enquiries.length} enquiries, and {state.reviews.length} reviews reflect live persisted state; historical 6-month curves & segment benchmarks are clearly marked sample baselines.
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Live Order Revenue', value: `₹${liveSalesTotal.toLocaleString('en-IN')}`, tag: 'Live DB', icon: <ShoppingBag className="w-4 h-4 text-[#FF5B62]" /> },
          { label: 'Business Profile Views', value: totalProfileViews.toLocaleString(), tag: 'Sample + Live', icon: <Eye className="w-4 h-4 text-[#42BDEB]" /> },
          { label: 'Product Catalog Views', value: totalProductViews.toLocaleString(), tag: 'Sample + Live', icon: <TrendingUp className="w-4 h-4 text-[#42DCC5]" /> },
          { label: 'Customer Enquiries', value: String(state.enquiries.length), tag: 'Live DB', icon: <Users className="w-4 h-4 text-[#FF9854]" /> },
          { label: 'Est. Customer Retention', value: '68.4%', tag: 'Sample Benchmark', icon: <Sparkles className="w-4 h-4 text-[#A66BFA]" /> },
        ].map((kpi) => (
          <div key={kpi.label} className="aurora-card rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              {kpi.icon}
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full aurora-surface text-[var(--text-muted)]">
                {kpi.tag}
              </span>
            </div>
            <div className="text-xl font-extrabold">{kpi.value}</div>
            <div className="text-[11px] text-[var(--text-muted)]">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Charts + Customer Segmentation Dashboard (MarketMate PDF #4 & #6) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">Engagement & Revenue Index (Sample Baseline)</h3>
            <span className="text-[11px] text-[var(--text-muted)]">6-Month Trajectory</span>
          </div>
          <div className="h-52 flex items-end gap-3 pt-4">
            {monthlyTrend.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="text-[11px] font-bold text-[#42BDEB]">{m.value}%</div>
                <div
                  className="w-full rounded-t-xl aurora-gradient-bg transition-all"
                  style={{ height: `${m.value * 1.4}px` }}
                />
                <div className="text-xs font-semibold text-[var(--text-muted)]">{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">Customer Segmentation Dashboard</h3>
            <span className="text-[11px] text-[var(--text-muted)]">Estimated Cohort Mix</span>
          </div>
          <div className="space-y-3">
            {segments.map((seg) => (
              <div key={seg.name} className="aurora-surface rounded-2xl p-3 space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span>{seg.name}</span>
                  <span>
                    {seg.share}% · Conv {seg.conversion} · AOV {seg.avgOrder}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--bg-card)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${seg.share}%`, backgroundColor: seg.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Popular Products + AI Recommendations (MarketMate PDF #7) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-3">
          <h3 className="font-bold text-base">Top Popular Products by Views</h3>
          <div className="space-y-2">
            {topProducts.map((p, idx) => (
              <div key={p.id} className="aurora-surface rounded-2xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full aurora-ai-pill flex items-center justify-center font-bold text-[11px]">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold">{p.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{p.category}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{p.views.toLocaleString()} views</div>
                  <div className="text-[11px] text-[#42DCC5]">Stock: {p.stock}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-3xl p-5 space-y-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#A66BFA]" />
            <span>AI-Generated Improvement Recommendations</span>
          </h3>
          <div className="space-y-2.5">
            {recommendations.map((rec) => (
              <div key={rec.title} className="aurora-surface rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs">{rec.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#42DCC5]/15 text-[#0E9F8D] dark:text-[#42DCC5] shrink-0">
                    {rec.impact}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{rec.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
