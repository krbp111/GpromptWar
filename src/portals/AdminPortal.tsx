import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  Ban,
  CreditCard,
  Globe2,
  Lock,
  Layers,
  TrendingUp,
} from 'lucide-react';
import { EcosystemState } from '../types';
import { api } from '../api';

interface AdminPortalProps {
  state: EcosystemState;
  health: { geminiConfigured: boolean; phonePeConfigured: boolean } | null;
  onRefresh: () => Promise<void>;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ state, health, onRefresh }) => {
  const [tab, setTab] = useState<'governance' | 'payments' | 'strategy' | 'security'>('governance');

  const toggleBizStatus = async (bizId: string, nextStatus: 'approved' | 'suspended') => {
    await api.updateBusiness(bizId, { status: nextStatus });
    await onRefresh();
  };

  const moderateReview = async (revId: string, status: 'approved' | 'flagged') => {
    await api.updateReview(revId, { status });
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="aurora-card rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#A66BFA]" />
            <span>Global Admin & Governance Control Plane</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Manage users, businesses, malls, review moderation, PhonePe ledger, TAM/SAM/SOM & platform security.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl aurora-surface">
          {[
            { id: 'governance', label: 'Businesses & Moderation' },
            { id: 'payments', label: 'Payments & Subscriptions' },
            { id: 'strategy', label: 'Scale, TAM/SAM/SOM & Competitors' },
            { id: 'security', label: 'Security & API Health' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                tab === item.id ? 'bg-[var(--bg-card)] shadow-xs text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'governance' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="aurora-card rounded-3xl p-5 space-y-3">
            <h3 className="font-bold text-base">Business & Mall Directory ({state.businesses.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {state.businesses.map((b) => (
                <div key={b.id} className="aurora-surface rounded-2xl p-3.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      <span>{b.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          b.status === 'approved'
                            ? 'bg-[#42DCC5]/15 text-[#0E9F8D]'
                            : 'bg-red-500/15 text-red-500'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {b.category} · {b.city} · Plan: {b.plan}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => toggleBizStatus(b.id, 'approved')}
                      className="p-1.5 rounded-lg bg-[#42DCC5]/15 text-[#0E9F8D] cursor-pointer"
                      title="Approve Business"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleBizStatus(b.id, 'suspended')}
                      className="p-1.5 rounded-lg bg-red-500/15 text-red-500 cursor-pointer"
                      title="Suspend Business"
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="aurora-card rounded-3xl p-5 space-y-3">
            <h3 className="font-bold text-base">Review Moderation Queue & Users ({state.users.length})</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {state.reviews.map((rev) => (
                <div key={rev.id} className="aurora-surface rounded-2xl p-3.5 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold">
                      {rev.author} · ★ {rev.rating}{' '}
                      <span className="text-[10px] text-[#42BDEB]">({rev.status})</span>
                    </div>
                    <p className="text-[var(--text-secondary)] mt-0.5">{rev.comment}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => moderateReview(rev.id, 'approved')}
                      className="px-2.5 py-1 rounded-lg bg-[#42DCC5]/15 text-[#0E9F8D] text-[10px] font-bold cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => moderateReview(rev.id, 'flagged')}
                      className="px-2.5 py-1 rounded-lg bg-red-500/15 text-red-500 text-[10px] font-bold cursor-pointer"
                    >
                      Flag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aurora-card rounded-3xl p-5 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#A66BFA]" />
              <span>PhonePe Server-Verified Payment Ledger</span>
            </h3>
            <div className="space-y-2">
              {state.payments.map((p) => (
                <div key={p.txnId} className="aurora-surface rounded-2xl p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{p.txnId} · Order {p.orderId}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {p.provider} · {p.mode} · {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">₹{p.amount.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] font-bold text-[#42DCC5]">{p.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="aurora-card rounded-3xl p-5 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#42BDEB]" />
              <span>Monetization & Subscription Tiers</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {state.plans.map((pl) => (
                <div key={pl.id} className="aurora-surface rounded-2xl p-4 space-y-1.5">
                  <div className="flex justify-between font-bold text-sm">
                    <span>{pl.name}</span>
                    <span className="text-[#42BDEB]">
                      {pl.priceMonthlyINR === 0 ? 'Free' : `₹${pl.priceMonthlyINR}/mo`}
                    </span>
                  </div>
                  <ul className="text-[11px] text-[var(--text-secondary)] space-y-1 list-disc pl-4">
                    {pl.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'strategy' && (
        <div className="space-y-6">
          {/* Transparent TAM / SAM / SOM Estimates */}
          <div className="aurora-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-[#42BDEB]" />
                <span>Global Scale & Market Sizing (Estimated / Transparent Assumptions)</span>
              </h3>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold">
                Prototype Strategic Estimates
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="aurora-surface rounded-2xl p-4 space-y-1">
                <div className="text-xs font-bold text-[#FF5B62]">TAM — Total Addressable Market</div>
                <div className="text-2xl font-extrabold">~$84B / yr (Est.)</div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Assumption: ~350M global SMBs & retail merchants × $240/yr avg SaaS, AI marketing & commerce stack spend.
                </p>
              </div>
              <div className="aurora-surface rounded-2xl p-4 space-y-1">
                <div className="text-xs font-bold text-[#42BDEB]">SAM — Serviceable Available Market</div>
                <div className="text-2xl font-extrabold">~$9.6B / yr (Est.)</div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Assumption: ~40M digitally active Indian & APAC SMBs + shopping malls seeking multilingual AI storefront & billing tools.
                </p>
              </div>
              <div className="aurora-surface rounded-2xl p-4 space-y-1">
                <div className="text-xs font-bold text-[#42DCC5]">SOM — 3-Year Serviceable Target</div>
                <div className="text-2xl font-extrabold">~$12M ARR (Est.)</div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Assumption: 50,000 active SMBs & 120 malls at blended ₹1,650/mo (~$20/mo) subscription + AI credit packs.
                </p>
              </div>
            </div>
          </div>

          {/* Competitor Comparison (MarketMate PDF Section 4) */}
          <div className="aurora-card rounded-3xl p-6 space-y-4 overflow-x-auto">
            <h3 className="font-bold text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#A66BFA]" />
              <span>Competitor Comparison & SME Value Proposition</span>
            </h3>
            <table className="w-full text-xs text-left min-w-[640px]">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2.5">Capability</th>
                  <th className="py-2.5 text-[#42BDEB] font-extrabold">VEYORAK AI</th>
                  <th className="py-2.5">Design Tools (Canva)</th>
                  <th className="py-2.5">Marketing Agencies</th>
                  <th className="py-2.5">Local Directories</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                <tr>
                  <td className="py-2.5 font-semibold">Affordability for Small Businesses</td>
                  <td className="py-2.5 font-bold text-[#42DCC5]">Free Starter – ₹999/mo</td>
                  <td className="py-2.5">Moderate (Design only)</td>
                  <td className="py-2.5">Expensive (₹25k+/mo)</td>
                  <td className="py-2.5">Paid Lead Ads</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold">AI Posters + Captions + Segments</td>
                  <td className="py-2.5 font-bold text-[#42DCC5]">All-in-One Studio</td>
                  <td className="py-2.5">Templates only</td>
                  <td className="py-2.5">Manual turnaround</td>
                  <td className="py-2.5">None</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold">Storefront, Orders, Staff & BI</td>
                  <td className="py-2.5 font-bold text-[#42DCC5]">8 Unified Portals</td>
                  <td className="py-2.5">None</td>
                  <td className="py-2.5">Separate tools</td>
                  <td className="py-2.5">Listing only</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold">Mall + RouteX Indoor Guidance</td>
                  <td className="py-2.5 font-bold text-[#42DCC5]">Integrated Preview</td>
                  <td className="py-2.5">None</td>
                  <td className="py-2.5">None</td>
                  <td className="py-2.5">None</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div className="aurora-card rounded-3xl p-6 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#FF5B62]" />
            <span>Platform Security & Environment Isolation</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="aurora-surface rounded-2xl p-4 space-y-1">
              <div className="font-bold">Gemini AI Backend Key</div>
              <div className={health?.geminiConfigured ? 'text-[#42DCC5] font-bold' : 'text-amber-500 font-bold'}>
                {health?.geminiConfigured ? 'Configured in Server .env' : 'Not Configured — Using Prototype AI Engine'}
              </div>
              <p className="text-[var(--text-muted)]">API calls proxied exclusively via /api/ai/generate.</p>
            </div>
            <div className="aurora-surface rounded-2xl p-4 space-y-1">
              <div className="font-bold">PhonePe Salt & Merchant Key</div>
              <div className={health?.phonePeConfigured ? 'text-[#42DCC5] font-bold' : 'text-amber-500 font-bold'}>
                {health?.phonePeConfigured ? 'Live Credentials Active' : 'Unset — Demo Payment Mode Active'}
              </div>
              <p className="text-[var(--text-muted)]">SHA-256 X-VERIFY signing stays strictly server-side.</p>
            </div>
            <div className="aurora-surface rounded-2xl p-4 space-y-1">
              <div className="font-bold">Role-Based Access & Input Checks</div>
              <div className="text-[#42DCC5] font-bold">Active (Server Validated)</div>
              <p className="text-[var(--text-muted)]">Backend rejects unvalidated roles, negative prices, and empty payloads.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
