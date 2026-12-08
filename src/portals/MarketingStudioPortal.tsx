import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Download,
  Copy,
  Check,
  Calendar,
  Wand2,
  History,
  Tag,
  Users,
} from 'lucide-react';
import { EcosystemState } from '../types';
import { api } from '../api';

interface MarketingStudioPortalProps {
  state: EcosystemState;
  initialBusinessId?: string;
  onRefresh: () => Promise<void>;
}

const AUDIENCES = [
  'Urban Millennials & Young Professionals',
  'Families & Weekend Mall Visitors',
  'Luxury & Design Enthusiasts',
  'Students & Budget-Smart Creators',
  'B2B & Corporate Buyers',
];

const CAMPAIGN_TYPES = [
  'Festival Mega Campaign (Diwali / Holiday)',
  'Weekend Flash Discount',
  'New Product Flagship Launch',
  'Customer Loyalty Winback',
];

export const MarketingStudioPortal: React.FC<MarketingStudioPortalProps> = ({
  state,
  initialBusinessId,
  onRefresh,
}) => {
  const [businessId, setBusinessId] = useState(
    initialBusinessId || state.businesses[0]?.id || 'biz-hotel-1'
  );
  const business = state.businesses.find((b) => b.id === businessId) || state.businesses[0];
  const bizProducts = state.products.filter((p) => p.businessId === business?.id);

  const [productName, setProductName] = useState(bizProducts[0]?.name || 'Signature Offering');
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [campaignType, setCampaignType] = useState(CAMPAIGN_TYPES[0]);
  const [discount, setDiscount] = useState('20% Off + Bonus Gift');
  const [tone, setTone] = useState('Premium & Global');
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [engineMode, setEngineMode] = useState('Prototype AI Engine');
  const [result, setResult] = useState({
    headline: `${bizProducts[0]?.name || 'Signature Product'} — Crafted by ${business?.name || 'Partner'}`,
    subheadline: `Tailored for ${AUDIENCES[0]} · ${CAMPAIGN_TYPES[0]}`,
    instagramCaption: `Upgrade your lifestyle with ${bizProducts[0]?.name || 'our flagship'} at ${business?.name || 'our store'}. Unlock 20% Off today via VEYORAK AI.`,
    linkedinPost: `Local excellence scaling globally: discover how ${business?.name || 'our team'} serves ${AUDIENCES[0]}.`,
    whatsappMessage: `✨ *${business?.name || 'VEYORAK Partner'} Exclusive!* Enjoy 20% Off on ${bizProducts[0]?.name || 'our featured item'}. Reply YES to reserve!`,
    productDescription: `${bizProducts[0]?.name || 'Featured item'} delivers verified craftsmanship and high value.`,
    recommendedDiscount: '20% Off Limited-Time Launch Bundle',
    campaignIdea: 'Launch a 48-hour social countdown paired with QR storefront checkout.',
    segmentInsight: 'Visual social proof + time-boxed discounts lift conversion rates by ~2.4x.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (bizProducts[0]) {
      setProductName(bizProducts[0].name);
    }
  }, [businessId]);

  // Draw crisp downloadable AI Poster onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !business) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Midnight Aurora / Coral Gradient Background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#17243B');
    grad.addColorStop(0.55, '#1E293B');
    grad.addColorStop(1, '#0F172A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Aurora Orbs
    const orb1 = ctx.createRadialGradient(110, 90, 10, 110, 90, 240);
    orb1.addColorStop(0, 'rgba(255, 91, 98, 0.45)');
    orb1.addColorStop(1, 'rgba(255, 91, 98, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(w - 90, h - 80, 10, w - 90, h - 80, 260);
    orb2.addColorStop(0, 'rgba(66, 189, 235, 0.42)');
    orb2.addColorStop(1, 'rgba(66, 189, 235, 0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);

    // Category Badge
    ctx.fillStyle = 'rgba(66, 220, 197, 0.18)';
    ctx.fillRect(42, 42, 230, 32);
    ctx.fillStyle = '#42DCC5';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(business.category.toUpperCase(), 56, 63);

    // Business Name
    ctx.fillStyle = '#FFD166';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(business.name, 42, 115);

    // Headline wrapped
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px sans-serif';
    const words = result.headline.split(' ');
    let line = '';
    let y = 175;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + ' ';
      if (ctx.measureText(test).width > w - 84 && i > 0) {
        ctx.fillText(line.trim(), 42, y);
        line = words[i] + ' ';
        y += 40;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), 42, y);

    // Discount Pill
    ctx.fillStyle = '#FF5B62';
    ctx.fillRect(42, h - 155, 330, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(discount.slice(0, 28), 60, h - 122);

    // Subheadline & Footer
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Target: ${audience.slice(0, 44)}`, 42, h - 72);
    ctx.fillStyle = '#42BDEB';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('POWERED BY VEYORAK AI MARKETING STUDIO', 42, h - 38);
  }, [business, result, discount, audience]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business) return;
    setLoading(true);
    try {
      const res = await api.generateAiMarketing({
        businessId: business.id,
        businessName: business.name,
        category: business.category,
        productName,
        audience,
        campaignType,
        discount,
        tone,
      });
      setEngineMode(res.mode);
      setResult(res.content);
      await onRefresh();
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleCampaign = async () => {
    if (!business) return;
    await api.createCampaign({
      businessId: business.id,
      title: `${campaignType.split('(')[0].trim()} — ${productName}`,
      audience,
      discount,
      channel: 'Instagram + WhatsApp',
    });
    await onRefresh();
    setCopiedKey('scheduled');
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const downloadPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `veyorak-poster-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="aurora-card aurora-ambient-header rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#A66BFA]" />
            <h2 className="text-xl font-extrabold">AI Marketing Studio</h2>
            <span className="px-2.5 py-0.5 rounded-full aurora-ai-pill text-[11px] font-bold text-[#42BDEB]">
              {engineMode}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Generate AI posters, social captions, WhatsApp promos, customer segments & campaign schedules.
          </p>
        </div>
        {business && (
          <div className="aurora-surface px-4 py-2 rounded-2xl text-xs font-bold">
            Credits Available: <span className="text-[#42DCC5]">{business.aiCredits}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls Column */}
        <form onSubmit={handleGenerate} className="xl:col-span-5 aurora-card rounded-3xl p-5 space-y-4">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-[#FF5B62]" />
            <span>Campaign Brief & Targeting</span>
          </h3>

          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)]">Select Business</label>
            <select
              value={businessId}
              onChange={(e) => setBusinessId(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-xs font-bold"
            >
              {state.businesses.map((b) => (
                <option key={b.id} value={b.id}>{b.name} ({b.category})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)]">Product or Service</label>
            <input
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Product / Offer focus"
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)]">Target Customer Group</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            >
              {AUDIENCES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-muted)]">Campaign Type</label>
              <select
                value={campaignType}
                onChange={(e) => setCampaignType(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl aurora-surface text-xs"
              >
                {CAMPAIGN_TYPES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-muted)]">Brand Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="mt-1 w-full px-3 py-2.5 rounded-xl aurora-surface text-xs"
              >
                <option>Premium & Global</option>
                <option>Festive & High-Energy</option>
                <option>Minimalist & Trustworthy</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)]">Promotional Offer / Discount</label>
            <input
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-xs"
            />
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl aurora-cta text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Generating Campaign...' : 'Generate AI Marketing Suite'}</span>
            </button>
            <button
              type="button"
              onClick={handleScheduleCampaign}
              className="px-4 py-3 rounded-xl aurora-surface text-xs font-bold flex items-center gap-1.5 hover:border-[#42DCC5] cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#42DCC5]" />
              <span>{copiedKey === 'scheduled' ? 'Planned!' : 'Plan'}</span>
            </button>
          </div>
        </form>

        {/* Live Poster + Copy Output Column */}
        <div className="xl:col-span-7 space-y-5">
          <div className="aurora-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">AI Creative Poster Preview (Downloadable PNG)</h3>
              <button
                onClick={downloadPoster}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#17243B] text-white dark:bg-[#42BDEB] dark:text-slate-950 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Poster PNG</span>
              </button>
            </div>
            <canvas
              ref={canvasRef}
              width={640}
              height={400}
              className="w-full rounded-2xl border border-[var(--border-subtle)] shadow-sm"
            />
          </div>

          {/* Generated Copy Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: 'ig', label: 'Instagram / Social Caption', text: result.instagramCaption },
              { id: 'wa', label: 'WhatsApp Promo Message', text: result.whatsappMessage },
              { id: 'desc', label: 'SEO Product Description', text: result.productDescription },
              { id: 'li', label: 'LinkedIn B2B Post', text: result.linkedinPost },
            ].map((item) => (
              <div key={item.id} className="aurora-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{item.label}</span>
                  <button
                    onClick={() => copyText(item.id, item.text)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#42BDEB] cursor-pointer"
                  >
                    {copiedKey === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs text-[var(--text-secondary)] whitespace-pre-line">{item.text}</p>
              </div>
            ))}
          </div>

          {/* Recommended Offers & Audience Segment Insight (MarketMate PDF #3, #4, #5) */}
          <div className="aurora-card rounded-3xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="aurora-surface rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#FF9854]">
                <Tag className="w-4 h-4" />
                <span>Recommended Offer & Campaign</span>
              </div>
              <p className="text-xs font-semibold">{result.recommendedDiscount}</p>
              <p className="text-xs text-[var(--text-muted)]">{result.campaignIdea}</p>
            </div>
            <div className="aurora-surface rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#42DCC5]">
                <Users className="w-4 h-4" />
                <span>Customer Segment Intelligence</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{result.segmentInsight}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Planner & Generation History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#42BDEB]" />
            <span>Campaign Planner ({state.campaigns.length})</span>
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {state.campaigns.map((cmp) => (
              <div key={cmp.id} className="aurora-surface rounded-2xl p-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-bold">{cmp.title}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {cmp.audience} · {cmp.channel} · {cmp.scheduledDate}
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#42DCC5]/15 text-[#0E9F8D] dark:text-[#42DCC5] font-bold">
                  {cmp.roiEstimate}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-3xl p-5 space-y-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <History className="w-4 h-4 text-[#A66BFA]" />
            <span>Recent AI Generation History</span>
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {state.marketingHistory.map((h) => (
              <div key={h.id} className="aurora-surface rounded-2xl p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{h.headline}</span>
                  <span className="text-[10px] text-[#42BDEB]">{h.mode}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">{h.businessName} · {h.audience}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
