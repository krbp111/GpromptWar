import React, { useState } from 'react';
import {
  Plus,
  Package,
  Store,
  Sparkles,
  Calendar,
  MessageSquare,
  CreditCard,
  Trash2,
  CheckCircle,
  Palette,
} from 'lucide-react';
import { EcosystemState, IndustryThemeId } from '../types';
import { INDUSTRY_THEMES } from '../styles/industryThemes';
import { api } from '../api';

interface BusinessOwnerPortalProps {
  state: EcosystemState;
  onRefresh: () => Promise<void>;
  onOpenMarketingStudio: (businessId: string) => void;
}

export const BusinessOwnerPortal: React.FC<BusinessOwnerPortalProps> = ({
  state,
  onRefresh,
  onOpenMarketingStudio,
}) => {
  const [selectedBizId, setSelectedBizId] = useState<string>(
    state.businesses[0]?.id || 'biz-hotel-1'
  );
  const [showNewBizForm, setShowNewBizForm] = useState(false);
  const [newBiz, setNewBiz] = useState({
    name: '',
    category: 'Hotels & Food',
    industryTheme: 'restaurant' as IndustryThemeId,
    tagline: '',
    city: 'Bengaluru',
    address: '',
  });
  const [newProd, setNewProd] = useState({
    name: '',
    type: 'product',
    price: '',
    stock: '20',
    description: '',
  });
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState('');

  const business =
    state.businesses.find((b) => b.id === selectedBizId) || state.businesses[0];
  const indTheme =
    INDUSTRY_THEMES[business?.industryTheme || 'electronics'] || INDUSTRY_THEMES.electronics;

  const products = state.products.filter((p) => p.businessId === business?.id);
  const orders = state.orders.filter((o) => o.businessId === business?.id);
  const bookings = state.bookings.filter((b) => b.businessId === business?.id);
  const enquiries = state.enquiries.filter((e) => e.businessId === business?.id);
  const reviews = state.reviews.filter((r) => r.businessId === business?.id);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleRegisterBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    const themeMeta = INDUSTRY_THEMES[newBiz.industryTheme];
    const created = (await api.createBusiness({
      ...newBiz,
      image: themeMeta.defaultImage,
    })) as { id: string };
    await onRefresh();
    setSelectedBizId(created.id);
    setShowNewBizForm(false);
    setNewBiz({
      name: '',
      category: 'Hotels & Food',
      industryTheme: 'restaurant',
      tagline: '',
      city: 'Bengaluru',
      address: '',
    });
    notify('New business profile registered & published!');
  };

  const handleThemeChange = async (themeId: IndustryThemeId) => {
    if (!business) return;
    await api.updateBusiness(business.id, { industryTheme: themeId });
    await onRefresh();
    notify(`Industry theme switched to ${INDUSTRY_THEMES[themeId].label}.`);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;
    await api.createProduct({
      businessId: business.id,
      name: newProd.name,
      type: newProd.type,
      category: business.category,
      price: Number(newProd.price),
      stock: Number(newProd.stock),
      description: newProd.description,
      image: business.image,
    });
    await onRefresh();
    setNewProd({ name: '', type: 'product', price: '', stock: '20', description: '' });
    notify('Product / service added to inventory.');
  };

  const adjustStock = async (prodId: string, nextStock: number) => {
    await api.updateProduct(prodId, { stock: Math.max(0, nextStock) });
    await onRefresh();
  };

  const deleteProd = async (prodId: string) => {
    await api.deleteProduct(prodId);
    await onRefresh();
    notify('Item removed from catalog.');
  };

  const handleUpgradePlan = async (planId: string) => {
    if (!business) return;
    await api.upgradeSubscription({ businessId: business.id, planId });
    await onRefresh();
    notify('Subscription & AI credits updated!');
  };

  const revenue = orders.reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="px-4 py-3 rounded-2xl aurora-ai-pill text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-[#42DCC5]" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Owner Header & Business Selector */}
      <div className="aurora-card rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-[#FF5B62]" />
            <h2 className="text-xl font-extrabold">Business Owner Command Center</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Manage storefront profile, industry theme, inventory, orders, bookings & AI credits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={business?.id}
            onChange={(e) => setSelectedBizId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs font-bold focus:outline-none"
          >
            {state.businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.category})
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowNewBizForm((v) => !v)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl aurora-surface text-xs font-bold hover:border-[#42BDEB] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register Business</span>
          </button>
          <button
            onClick={() => business && onOpenMarketingStudio(business.id)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl aurora-cta text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch AI Studio</span>
          </button>
        </div>
      </div>

      {/* Register New Business Form (MarketMate PDF Requirement #1) */}
      {showNewBizForm && (
        <form onSubmit={handleRegisterBusiness} className="aurora-card rounded-3xl p-6 space-y-4">
          <h3 className="font-bold text-base">Register New Business Profile</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              value={newBiz.name}
              onChange={(e) => setNewBiz({ ...newBiz, name: e.target.value })}
              placeholder="Business Name"
              className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            />
            <select
              value={newBiz.industryTheme}
              onChange={(e) => {
                const id = e.target.value as IndustryThemeId;
                setNewBiz({ ...newBiz, industryTheme: id, category: INDUSTRY_THEMES[id].label });
              }}
              className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            >
              {Object.values(INDUSTRY_THEMES).map((th) => (
                <option key={th.id} value={th.id}>
                  {th.label} ({th.paletteDescription})
                </option>
              ))}
            </select>
            <input
              required
              value={newBiz.city}
              onChange={(e) => setNewBiz({ ...newBiz, city: e.target.value })}
              placeholder="City"
              className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            />
            <input
              value={newBiz.tagline}
              onChange={(e) => setNewBiz({ ...newBiz, tagline: e.target.value })}
              placeholder="Short Tagline"
              className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs md:col-span-2"
            />
            <input
              value={newBiz.address}
              onChange={(e) => setNewBiz({ ...newBiz, address: e.target.value })}
              placeholder="Store Address"
              className="px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewBizForm(false)}
              className="px-4 py-2 rounded-xl aurora-surface text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl aurora-cta text-xs font-bold cursor-pointer">
              Save & Publish Business
            </button>
          </div>
        </form>
      )}

      {/* Active Business KPI Strip & Industry Theme Switcher */}
      {business && (
        <>
          <div className={`aurora-card rounded-3xl overflow-hidden ${indTheme.borderAccent}`}>
            <div className={`bg-gradient-to-r ${indTheme.headerGradient} text-white p-5 flex flex-wrap items-center justify-between gap-4`}>
              <div>
                <div className="text-xs font-semibold opacity-85">
                  Active Storefront · {business.plan} Plan · {business.aiCredits} AI Credits Remaining
                </div>
                <h3 className="text-xl font-extrabold mt-0.5">{business.name}</h3>
                <p className="text-xs opacity-90">{business.tagline}</p>
              </div>
              <div className="flex items-center gap-2 bg-black/25 backdrop-blur px-3 py-2 rounded-2xl">
                <Palette className="w-4 h-4" />
                <span className="text-xs font-semibold">Industry Theme:</span>
                <select
                  value={business.industryTheme}
                  onChange={(e) => handleThemeChange(e.target.value as IndustryThemeId)}
                  className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer"
                >
                  {Object.values(INDUSTRY_THEMES).map((th) => (
                    <option key={th.id} value={th.id} className="text-slate-900">
                      {th.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-[var(--border-subtle)] p-4">
              <div className="px-3">
                <div className="text-[11px] text-[var(--text-muted)]">Store Revenue</div>
                <div className="text-xl font-extrabold">₹{revenue.toLocaleString('en-IN')}</div>
              </div>
              <div className="px-3">
                <div className="text-[11px] text-[var(--text-muted)]">Products / SKUs</div>
                <div className="text-xl font-extrabold">{products.length}</div>
              </div>
              <div className="px-3">
                <div className="text-[11px] text-[var(--text-muted)]">Bookings</div>
                <div className="text-xl font-extrabold">{bookings.length}</div>
              </div>
              <div className="px-3">
                <div className="text-[11px] text-[var(--text-muted)]">Profile Views</div>
                <div className="text-xl font-extrabold">{business.profileViews.toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Inventory & Product CRUD */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 aurora-card rounded-3xl p-5 space-y-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Package className="w-4 h-4 text-[#42BDEB]" />
                <span>Products, Services & Inventory Management</span>
              </h3>

              <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                <input
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="Product / Service Name"
                  className="sm:col-span-2 px-3 py-2 rounded-xl aurora-surface text-xs"
                />
                <input
                  required
                  type="number"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  placeholder="Price (₹)"
                  className="px-3 py-2 rounded-xl aurora-surface text-xs"
                />
                <input
                  required
                  type="number"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  placeholder="Stock"
                  className="px-3 py-2 rounded-xl aurora-surface text-xs"
                />
                <button type="submit" className="px-3 py-2 rounded-xl aurora-cta text-xs font-bold cursor-pointer">
                  + Add SKU
                </button>
              </form>

              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="aurora-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <div className="text-xs font-bold">{p.name}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          ₹{p.price.toLocaleString('en-IN')} · {p.type} · {p.views} views
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjustStock(p.id, p.stock - 1)}
                        className="w-7 h-7 rounded-lg bg-[var(--bg-card)] text-xs font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                          p.stock < 10 ? 'bg-red-500/15 text-red-500' : 'bg-[#42DCC5]/15 text-[#0E9F8D]'
                        }`}
                      >
                        {p.stock} in stock
                      </span>
                      <button
                        onClick={() => adjustStock(p.id, p.stock + 5)}
                        className="w-7 h-7 rounded-lg bg-[var(--bg-card)] text-xs font-bold cursor-pointer"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => deleteProd(p.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subscription & AI Credits */}
            <div className="aurora-card rounded-3xl p-5 space-y-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#A66BFA]" />
                <span>Subscription & AI Credits</span>
              </h3>
              <div className="space-y-2.5">
                {state.plans.map((pl) => {
                  const isCurrent = business.plan === pl.name;
                  return (
                    <div
                      key={pl.id}
                      className={`rounded-2xl p-3.5 border ${
                        isCurrent ? 'border-[#42BDEB] bg-[#42BDEB]/10' : 'border-[var(--border-subtle)] aurora-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{pl.name}</span>
                        <span className="text-xs font-extrabold">
                          {pl.priceMonthlyINR === 0 ? 'Free' : `₹${pl.priceMonthlyINR}/mo`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-1">
                        +{pl.aiCredits} AI Credits · {pl.features[0]}
                      </div>
                      {!isCurrent && (
                        <button
                          onClick={() => handleUpgradePlan(pl.id)}
                          className="mt-2 w-full py-1.5 rounded-xl bg-[#17243B] text-white dark:bg-white dark:text-slate-950 text-[11px] font-bold cursor-pointer"
                        >
                          Switch / Add Credits (Demo)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bookings, Enquiries & Reviews */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="aurora-card rounded-3xl p-5 space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#42DCC5]" />
                <span>Appointments & Orders</span>
              </h3>
              {bookings.length === 0 && <p className="text-xs text-[var(--text-muted)]">No bookings yet.</p>}
              {bookings.map((b) => (
                <div key={b.id} className="aurora-surface rounded-2xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">{b.serviceName}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {b.customerName} · {b.date} {b.time}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {(['confirmed', 'completed'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={async () => {
                          await api.updateBooking(b.id, { status: st });
                          await onRefresh();
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                          b.status === st ? 'bg-[#42DCC5] text-slate-950' : 'bg-[var(--bg-card)]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="aurora-card rounded-3xl p-5 space-y-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#FF9854]" />
                <span>Customer Enquiries & Review Replies</span>
              </h3>
              {enquiries.map((enq) => (
                <div key={enq.id} className="aurora-surface rounded-2xl p-3 space-y-2 text-xs">
                  <div className="flex justify-between font-bold">
                    <span>{enq.subject} ({enq.customerName})</span>
                    <span className="text-[#42BDEB]">{enq.status}</span>
                  </div>
                  <p className="text-[var(--text-secondary)]">{enq.message}</p>
                  {enq.reply ? (
                    <p className="text-[11px] text-[#42DCC5]">Replied: {enq.reply}</p>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[enq.id] || ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [enq.id]: e.target.value })}
                        placeholder="Write reply..."
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--bg-card)] text-xs"
                      />
                      <button
                        onClick={async () => {
                          if (!replyDrafts[enq.id]) return;
                          await api.updateEnquiry(enq.id, { reply: replyDrafts[enq.id] });
                          await onRefresh();
                        }}
                        className="px-3 py-1.5 rounded-xl aurora-cta text-[11px] font-bold cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {reviews.map((rev) => (
                <div key={rev.id} className="aurora-surface rounded-2xl p-3 text-xs space-y-1">
                  <div className="font-bold">★ {rev.rating} — {rev.author}</div>
                  <p className="text-[var(--text-secondary)]">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
