import React, { useCallback, useEffect, useState } from 'react';
import { EcosystemState, PortalId, Product, User } from './types';
import { api } from './api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CustomerPortal } from './portals/CustomerPortal';
import { BusinessOwnerPortal } from './portals/BusinessOwnerPortal';
import { MallPortal } from './portals/MallPortal';
import { RouteXPortal } from './portals/RouteXPortal';
import { MarketingStudioPortal } from './portals/MarketingStudioPortal';
import { StaffPortal } from './portals/StaffPortal';
import { AdminPortal } from './portals/AdminPortal';
import { BusinessIntelligencePortal } from './portals/BusinessIntelligencePortal';

export function App() {
  const [state, setState] = useState<EcosystemState | null>(null);
  const [health, setHealth] = useState<{ geminiConfigured: boolean; phonePeConfigured: boolean } | null>(null);
  const [activePortal, setActivePortal] = useState<PortalId>('customer');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('veyorak_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [lang, setLang] = useState<string>(() => localStorage.getItem('veyorak_lang') || 'en');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<(Product & { qty: number })[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [routeXDest, setRouteXDest] = useState<string>('');
  const [marketingBizId, setMarketingBizId] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('veyorak_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('veyorak_lang', lang);
  }, [lang]);

  const loadData = useCallback(async () => {
    try {
      const [s, h] = await Promise.all([api.getState(), api.getHealth()]);
      setState(s);
      setHealth(h);
      setCurrentUser((prev) => prev || s.users.find((u) => u.role === 'customer') || s.users[0] || null);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to VEYORAK API.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addToCart = (prod: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === prod.id);
      if (found) {
        return prev.map((i) => (i.id === prod.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...prod, qty: 1 }];
    });
  };

  const handleNavigateRouteX = (shopName: string) => {
    setRouteXDest(shopName);
    setActivePortal('routex');
  };

  const handleOpenMarketingStudio = (bizId: string) => {
    setMarketingBizId(bizId);
    setActivePortal('marketing');
  };

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="aurora-card rounded-3xl p-8 max-w-md w-full text-center space-y-3">
          <img src="/images/veyorak-logo.svg" alt="VEYORAK AI" className="w-14 h-14 mx-auto" />
          <h1 className="text-xl font-extrabold">VEYORAK AI</h1>
          <p className="text-xs text-[var(--text-muted)]">
            {error || 'Initializing Global Business Ecosystem...'}
          </p>
        </div>
      </div>
    );
  }

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activePortal={activePortal}
        setActivePortal={setActivePortal}
        theme={theme}
        toggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        lang={lang}
        setLang={setLang}
        currentUser={currentUser}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activePortal === 'customer' && (
          <CustomerPortal
            state={state}
            lang={lang}
            currentUserName={currentUser?.name || 'Customer'}
            onAddToCart={addToCart}
            onRefresh={loadData}
            onNavigateRouteX={handleNavigateRouteX}
          />
        )}
        {activePortal === 'owner' && (
          <BusinessOwnerPortal
            state={state}
            onRefresh={loadData}
            onOpenMarketingStudio={handleOpenMarketingStudio}
          />
        )}
        {activePortal === 'mall' && (
          <MallPortal
            state={state}
            onRefresh={loadData}
            onNavigateRouteX={handleNavigateRouteX}
          />
        )}
        {activePortal === 'routex' && (
          <RouteXPortal state={state} initialDestination={routeXDest} />
        )}
        {activePortal === 'marketing' && (
          <MarketingStudioPortal
            state={state}
            initialBusinessId={marketingBizId}
            onRefresh={loadData}
          />
        )}
        {activePortal === 'staff' && <StaffPortal state={state} onRefresh={loadData} />}
        {activePortal === 'admin' && (
          <AdminPortal state={state} health={health} onRefresh={loadData} />
        )}
        {activePortal === 'bi' && <BusinessIntelligencePortal state={state} />}
      </main>

      <Footer lang={lang} />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        users={state.users}
        currentUser={currentUser}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          if (user.role === 'owner') setActivePortal('owner');
          if (user.role === 'mall_manager') setActivePortal('mall');
          if (user.role === 'staff') setActivePortal('staff');
          if (user.role === 'admin') setActivePortal('admin');
          if (user.role === 'customer') setActivePortal('customer');
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        currentUser={currentUser}
        phonePeConfigured={Boolean(health?.phonePeConfigured)}
        onRemoveItem={(id) => setCart((prev) => prev.filter((i) => i.id !== id))}
        onClearCart={() => setCart([])}
        onOrderSuccess={loadData}
      />
    </div>
  );
}

export default App;
