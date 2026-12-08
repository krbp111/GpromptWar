import React from 'react';
import {
  Store,
  Briefcase,
  Building2,
  Navigation,
  Sparkles,
  Users,
  ShieldCheck,
  BarChart3,
  Sun,
  Moon,
  Globe,
  ShoppingCart,
  LogIn,
} from 'lucide-react';
import { PortalId, User } from '../types';
import { VeyorakLogo } from './VeyorakLogo';
import { INITIAL_LANGUAGES, FUTURE_GLOBAL_LANGUAGES, t } from '../i18n/translations';

interface NavbarProps {
  activePortal: PortalId;
  setActivePortal: (p: PortalId) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  lang: string;
  setLang: (l: string) => void;
  currentUser: User | null;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePortal,
  setActivePortal,
  theme,
  toggleTheme,
  lang,
  setLang,
  currentUser,
  cartCount,
  onOpenCart,
  onOpenAuth,
}) => {
  const portals: { id: PortalId; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'customer', label: t(lang, 'portalCustomer'), icon: <Store className="w-4 h-4" /> },
    { id: 'owner', label: t(lang, 'portalOwner'), icon: <Briefcase className="w-4 h-4" /> },
    { id: 'mall', label: t(lang, 'portalMall'), icon: <Building2 className="w-4 h-4" /> },
    { id: 'routex', label: t(lang, 'portalRoutex'), icon: <Navigation className="w-4 h-4" />, badge: 'Sim' },
    { id: 'marketing', label: t(lang, 'portalMarketing'), icon: <Sparkles className="w-4 h-4" />, badge: 'AI' },
    { id: 'staff', label: t(lang, 'portalStaff'), icon: <Users className="w-4 h-4" /> },
    { id: 'admin', label: t(lang, 'portalAdmin'), icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'bi', label: t(lang, 'portalBi'), icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[var(--bg-page)]/88 border-b border-[var(--border-subtle)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setActivePortal('customer')}
          className="text-left focus:outline-none cursor-pointer"
        >
          <VeyorakLogo size="md" />
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* Language Selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl aurora-card text-xs font-medium">
            <Globe className="w-3.5 h-3.5 text-[#42BDEB]" />
            <select
              aria-label="Select Language"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent text-[var(--text-primary)] focus:outline-none cursor-pointer"
            >
              <optgroup label="Active Languages (9)">
                {INITIAL_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-[var(--bg-card)]">
                    {l.nativeLabel} ({l.label})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Global Roadmap (Architecture Ready)">
                {FUTURE_GLOBAL_LANGUAGES.map((l) => (
                  <option key={l.code} value="en" disabled className="bg-[var(--bg-card)]">
                    {l.nativeLabel} — Coming Soon
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Midnight Aurora Dark Theme' : 'Switch to Aurora Light Theme'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl aurora-card text-xs font-semibold hover:scale-[1.02] cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-[#A66BFA]" />
                <span className="hidden md:inline">{t(lang, 'darkTheme')}</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-[#FFD166]" />
                <span className="hidden md:inline">{t(lang, 'lightTheme')}</span>
              </>
            )}
          </button>

          {/* Cart Button */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl aurora-card text-xs font-semibold hover:border-[#42BDEB] cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-[#FF5B62]" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#FF5B62] text-white text-[10px] font-bold">
                {cartCount}
              </span>
            )}
          </button>

          {/* User / Auth Switcher */}
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl aurora-cta text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>
              {currentUser ? `${currentUser.name.split(' ')[0]} · ${currentUser.role}` : 'Sign In'}
            </span>
          </button>
        </div>
      </div>

      {/* 8-Portal Navigation Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-2.5 overflow-x-auto">
        <nav className="flex items-center gap-1.5 min-w-max">
          {portals.map((p) => {
            const isActive = activePortal === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setActivePortal(p.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#17243B] text-white dark:bg-gradient-to-r dark:from-[#42BDEB] dark:to-[#A66BFA] dark:text-slate-950 shadow-sm'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p.icon}
                <span>{p.label}</span>
                {p.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive
                        ? 'bg-white/20 text-current'
                        : 'bg-[#42BDEB]/15 text-[#42BDEB]'
                    }`}
                  >
                    {p.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
