import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  List,
  Map as MapIcon,
  Star,
  Heart,
  ShoppingBag,
  Calendar,
  MessageSquare,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  Navigation,
  X,
} from 'lucide-react';
import { Business, EcosystemState, OrderItem, Product } from '../types';
import { INDUSTRY_THEMES } from '../styles/industryThemes';
import { LeafletMap } from '../components/LeafletMap';
import { t } from '../i18n/translations';
import { api } from '../api';

interface CustomerPortalProps {
  state: EcosystemState;
  lang: string;
  currentUserName: string;
  onAddToCart: (product: Product) => void;
  onRefresh: () => Promise<void>;
  onNavigateRouteX: (shopName: string) => void;
}

const VISUAL_CATEGORIES = [
  { label: 'All', image: '/images/veyorak-logo.svg', subtitle: 'Full Ecosystem' },
  { label: 'Hotels & Food', image: '/images/cat-hotel-food.jpg', subtitle: 'Gourmet & Stays' },
  { label: 'Pharmacy & Medicines', image: '/images/cat-pharmacy.svg', subtitle: '24/7 Wellness' },
  { label: 'Automobile Parts', image: '/images/cat-automobile.svg', subtitle: 'OEM & Performance' },
  { label: 'DSLR Cameras & Accessories', image: '/images/cat-camera.svg', subtitle: 'Pro Optics & Rigs' },
  { label: 'Clothing & Fashion', image: '/images/cat-clothing.jpg', subtitle: 'Luxury Tailoring' },
  { label: 'Grocery & Fresh', image: '/images/cat-grocery.jpg', subtitle: 'Organic Market' },
  { label: 'Barber & Salon', image: '/images/cat-salon.jpg', subtitle: 'Noir & Gold Lounge' },
  { label: 'Electronics & Smart Tech', image: '/images/cat-electronics.svg', subtitle: 'AI Devices' },
];

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  state,
  lang,
  currentUserName,
  onAddToCart,
  onRefresh,
  onNavigateRouteX,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<string>('');
  const [favourites, setFavourites] = useState<string[]>(['biz-hotel-1', 'biz-camera-1']);
  const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
  const [bookingForm, setBookingForm] = useState({ serviceName: '', date: '2026-12-12', time: '04:00 PM' });
  const [enquiryForm, setEnquiryForm] = useState({ subject: '', message: '' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const approvedBusinesses = useMemo(
    () => state.businesses.filter((b) => b.status === 'approved'),
    [state.businesses]
  );

  const filteredBusinesses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return approvedBusinesses.filter((b) => {
      const catMatch = selectedCategory === 'All' || b.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const hasMatchingProduct = state.products.some(
        (p) => p.businessId === b.id && p.name.toLowerCase().includes(q)
      );
      return (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.tagline.toLowerCase().includes(q) ||
        hasMatchingProduct
      );
    });
  }, [approvedBusinesses, selectedCategory, search, state.products]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Browser geolocation unavailable. Showing sample Bengaluru grid.');
      return;
    }
    setGeoStatus('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus('Location permission granted · Showing map centered near you.');
        setViewMode('map');
      },
      () => {
        setGeoStatus('Location permission declined · Respecting privacy, showing sample grid.');
      }
    );
  };

  const toggleFav = (id: string) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBookService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBusiness) return;
    const service =
      bookingForm.serviceName ||
      state.products.find((p) => p.businessId === activeBusiness.id)?.name ||
      'Consultation & Store Visit';
    await api.createBooking({
      businessId: activeBusiness.id,
      businessName: activeBusiness.name,
      serviceName: service,
      customerName: currentUserName,
      date: bookingForm.date,
      time: bookingForm.time,
    });
    await onRefresh();
    showToast(`Appointment requested at ${activeBusiness.name}!`);
    setBookingForm({ ...bookingForm, serviceName: '' });
  };

  const handleSendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBusiness || !enquiryForm.subject || !enquiryForm.message) return;
    await api.createEnquiry({
      businessId: activeBusiness.id,
      customerName: currentUserName,
      subject: enquiryForm.subject,
      message: enquiryForm.message,
    });
    await onRefresh();
    showToast('Enquiry sent to business owner & staff inbox.');
    setEnquiryForm({ subject: '', message: '' });
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBusiness || !reviewForm.comment) return;
    await api.createReview({
      businessId: activeBusiness.id,
      author: currentUserName,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    });
    await onRefresh();
    showToast('Review published!');
    setReviewForm({ rating: 5, comment: '' });
  };

  const handleRequestRefund = async (orderId: string) => {
    await api.updateOrder(orderId, { refundStatus: 'requested' });
    await onRefresh();
    showToast(`Refund request submitted for ${orderId}.`);
  };

  const activeProducts = activeBusiness
    ? state.products.filter((p) => p.businessId === activeBusiness.id)
    : [];
  const activeReviews = activeBusiness
    ? state.reviews.filter((r) => r.businessId === activeBusiness.id && r.status === 'approved')
    : [];

  return (
    <div className="space-y-8">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl aurora-cta text-xs font-semibold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Hero Aurora Section */}
      <section className="aurora-card aurora-ambient-header rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full aurora-ai-pill text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#42BDEB]" />
            <span>VEYORAK AI Global Marketplace · {t(lang, 'demoNotice')}</span>
          </span>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            {favourites.length} Favourites · {state.orders.length} Orders
          </span>
        </div>

        <div className="max-w-3xl space-y-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            <span className="aurora-text-gradient">{t(lang, 'heroTitle')}</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            {t(lang, 'heroSubtitle')}
          </p>
        </div>

        {/* Search & Location Bar */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'searchPlaceholder')}
              className="w-full pl-11 pr-4 py-3 rounded-2xl aurora-surface text-sm focus:outline-none focus:ring-2 focus:ring-[#42BDEB]"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={requestLocation}
              className="flex items-center gap-1.5 px-4 py-3 rounded-2xl aurora-card text-xs font-semibold hover:border-[#42DCC5] cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#FF5B62]" />
              <span>Near Me (GPS)</span>
            </button>
            <div className="flex p-1 rounded-2xl aurora-surface">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  viewMode === 'list' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-muted)]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>{t(lang, 'listView')}</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  viewMode === 'map' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-muted)]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>{t(lang, 'mapView')}</span>
              </button>
            </div>
          </div>
        </div>
        {geoStatus && <p className="text-xs text-[#42BDEB] font-medium">{geoStatus}</p>}
      </section>

      {/* Curated Visual Categories */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{t(lang, 'exploreCategories')}</h2>
          <span className="text-xs text-[var(--text-muted)]">
            Visual Industry Showcases · Click to filter
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-3">
          {VISUAL_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => setSelectedCategory(cat.label)}
                className={`group text-left rounded-2xl overflow-hidden aurora-card transition-all cursor-pointer ${
                  active ? 'ring-2 ring-[#42BDEB] scale-[1.02]' : 'hover:-translate-y-0.5'
                }`}
              >
                <div className="h-20 w-full overflow-hidden bg-[var(--bg-elevated)]">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-bold truncate">{cat.label}</div>
                  <div className="text-[10px] text-[var(--text-muted)] truncate">{cat.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Map or Business Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {t(lang, 'nearbyBusinesses')} ({filteredBusinesses.length})
          </h2>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-semibold text-[#42BDEB] hover:underline cursor-pointer"
            >
              Clear filter ({selectedCategory})
            </button>
          )}
        </div>

        {viewMode === 'map' ? (
          <LeafletMap
            businesses={filteredBusinesses}
            userLocation={userLocation}
            onSelectBusiness={(biz) => setActiveBusiness(biz)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {filteredBusinesses.map((biz) => {
              const indTheme = INDUSTRY_THEMES[biz.industryTheme] || INDUSTRY_THEMES.electronics;
              const bizProducts = state.products.filter((p) => p.businessId === biz.id);
              const isFav = favourites.includes(biz.id);
              return (
                <div
                  key={biz.id}
                  className={`aurora-card rounded-3xl overflow-hidden flex flex-col justify-between ${indTheme.borderAccent}`}
                >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-[var(--bg-elevated)]">
                      <img
                        src={biz.image}
                        alt={biz.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <button
                        onClick={() => toggleFav(biz.id)}
                        aria-label="Toggle Favourite"
                        className="absolute top-3 right-3 p-2 rounded-full bg-white/85 dark:bg-slate-900/85 backdrop-blur shadow cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFav ? 'fill-[#FF5B62] text-[#FF5B62]' : 'text-[var(--text-muted)]'
                          }`}
                        />
                      </button>
                      <span
                        className={`absolute bottom-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur border ${indTheme.badgeClass} bg-white/85 dark:bg-slate-900/85`}
                      >
                        {biz.category}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-base leading-snug">{biz.name}</h3>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {biz.rating}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                        {biz.tagline}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        <Clock className="w-3 h-3" />
                        <span>{biz.openingHours}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] px-2 py-0.5 rounded-full aurora-surface font-medium">
                          {biz.isSample ? 'Sample Partner' : 'Live Registered'}
                        </span>
                        <span className="text-[11px] font-semibold text-[#42BDEB]">
                          {bizProducts.length} items
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex gap-2">
                    <button
                      onClick={() => setActiveBusiness(biz)}
                      className="flex-1 py-2.5 rounded-xl bg-[#17243B] text-white dark:bg-white dark:text-slate-950 text-xs font-bold hover:opacity-90 cursor-pointer"
                    >
                      Open Storefront
                    </button>
                    {biz.mallShopId && (
                      <button
                        onClick={() => onNavigateRouteX(biz.name)}
                        title="Indoor route via RouteX"
                        className="px-3 py-2.5 rounded-xl aurora-ai-pill text-xs font-bold cursor-pointer"
                      >
                        <Navigation className="w-4 h-4 text-[#42BDEB]" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Customer Orders, Bookings & Refund Requests */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#FF5B62]" />
              <span>Your Orders & Refund Requests</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">PhonePe Verified Ledger</span>
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {state.orders.map((ord) => (
              <div
                key={ord.id}
                className="aurora-surface rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold flex items-center gap-2">
                    <span>{ord.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#42DCC5]/15 text-[#0E9F8D] dark:text-[#42DCC5] text-[10px]">
                      {ord.status}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)]">{ord.paymentMethod}</span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {ord.items.map((i: OrderItem) => `${i.name} ×${i.qty}`).join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">₹{ord.total.toLocaleString('en-IN')}</span>
                  {ord.refundStatus === 'none' ? (
                    <button
                      onClick={() => handleRequestRefund(ord.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-[var(--border-subtle)] hover:border-[#FF5B62] text-[var(--text-secondary)] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Refund</span>
                    </button>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 font-semibold">
                      Refund: {ord.refundStatus}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="aurora-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#42BDEB]" />
              <span>Upcoming Appointments & Bookings</span>
            </h3>
            <span className="text-[11px] text-[var(--text-muted)]">Real-time Queue</span>
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {state.bookings.map((b) => (
              <div
                key={b.id}
                className="aurora-surface rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold">{b.serviceName}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {b.businessName} · {b.date} at {b.time}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#A66BFA]/15 text-[#A66BFA] uppercase">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Industry-Themed Business Storefront Modal */}
      {activeBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6">
          <div className="aurora-card rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative">
            {/* Industry-themed header banner */}
            <div
              className={`bg-gradient-to-r ${
                (INDUSTRY_THEMES[activeBusiness.industryTheme] || INDUSTRY_THEMES.electronics)
                  .headerGradient
              } text-white p-6 sm:p-8 relative`}
            >
              <button
                onClick={() => setActiveBusiness(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold opacity-90 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur">
                  {activeBusiness.category}
                </span>
                <span>
                  Theme: {(INDUSTRY_THEMES[activeBusiness.industryTheme] || INDUSTRY_THEMES.electronics).paletteDescription}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">{activeBusiness.name}</h2>
              <p className="text-sm opacity-90 mt-1">{activeBusiness.description}</p>
              <div className="flex flex-wrap gap-4 mt-4 text-xs opacity-90">
                <span>★ {activeBusiness.rating} ({activeBusiness.reviewCount} reviews)</span>
                <span>📍 {activeBusiness.address}</span>
                <span>🕒 {activeBusiness.openingHours}</span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Products & Services */}
              <div>
                <h3 className="font-bold text-base mb-3">Products & Services</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeProducts.map((prod) => (
                    <div key={prod.id} className="aurora-surface rounded-2xl p-4 flex gap-3.5">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-20 h-20 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="font-bold text-sm">{prod.name}</div>
                          <div className="text-[11px] text-[var(--text-muted)] line-clamp-2">
                            {prod.description}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="font-extrabold text-sm">
                            ₹{prod.price.toLocaleString('en-IN')}
                          </span>
                          <button
                            onClick={() => {
                              onAddToCart(prod);
                              showToast(`Added ${prod.name} to cart!`);
                            }}
                            className="px-3 py-1.5 rounded-xl aurora-cta text-[11px] font-bold cursor-pointer"
                          >
                            {t(lang, 'addToCart')}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Book Appointment + Send Enquiry */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <form onSubmit={handleBookService} className="aurora-surface rounded-2xl p-4 space-y-3">
                  <h4 className="font-bold text-sm flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#42BDEB]" />
                    <span>{t(lang, 'bookAppointment')}</span>
                  </h4>
                  <input
                    value={bookingForm.serviceName}
                    onChange={(e) => setBookingForm({ ...bookingForm, serviceName: e.target.value })}
                    placeholder="Service / Table / Consultation"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={bookingForm.date}
                      onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs"
                    />
                    <input
                      value={bookingForm.time}
                      onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-[#17243B] text-white dark:bg-[#42BDEB] dark:text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Confirm Appointment Request
                  </button>
                </form>

                <form onSubmit={handleSendEnquiry} className="aurora-surface rounded-2xl p-4 space-y-3">
                  <h4 className="font-bold text-sm flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-[#FF9854]" />
                    <span>Direct Customer Enquiry</span>
                  </h4>
                  <input
                    required
                    value={enquiryForm.subject}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, subject: e.target.value })}
                    placeholder="Subject (e.g. Bulk Order / Fitment)"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs"
                  />
                  <textarea
                    required
                    rows={2}
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                    placeholder="Ask the store team directly..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl aurora-cta text-xs font-bold cursor-pointer"
                  >
                    Send Enquiry
                  </button>
                </form>
              </div>

              {/* Reviews */}
              <div className="space-y-3">
                <h4 className="font-bold text-sm">Verified Customer Reviews</h4>
                <div className="space-y-2">
                  {activeReviews.map((rev) => (
                    <div key={rev.id} className="aurora-surface rounded-2xl p-3 text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>{rev.author}</span>
                        <span className="text-amber-500">{'★'.repeat(rev.rating)}</span>
                      </div>
                      <p className="text-[var(--text-secondary)]">{rev.comment}</p>
                      {rev.ownerReply && (
                        <p className="text-[11px] text-[#42BDEB] pt-1">
                          Owner Reply: {rev.ownerReply}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                <form onSubmit={handlePostReview} className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                    className="px-3 py-2 rounded-xl aurora-surface text-xs"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="Write a review for this store..."
                    className="flex-1 px-3 py-2 rounded-xl aurora-surface text-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#17243B] text-white dark:bg-white dark:text-slate-950 text-xs font-bold cursor-pointer"
                  >
                    Post Review
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
