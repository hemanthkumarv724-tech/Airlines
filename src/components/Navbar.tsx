import React, { useState, useRef, useEffect } from 'react';
import {
  Plane,
  Moon,
  Sun,
  Globe,
  Shield,
  User as UserIcon,
  Menu,
  X,
  LogOut,
  Ticket,
  ChevronDown,
  Phone,
  Sparkles,
  Info,
  Activity,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage, LANGUAGES, CURRENCIES, LanguageCode, CurrencyCode } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, currency, setCurrency, t } = useLanguage();
  const { user, isAuthenticated, isAdmin, openAuthModal, logout, toggleAdminRole } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'none' | 'lang' | 'currency' | 'user' | 'more'>('none');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu('none');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const primaryLinks = [
    { id: 'search', label: t('home') },
    { id: 'listings', label: t('bookFlights') },
    { id: 'destinations', label: t('destinations') },
    { id: 'offers', label: t('offers') },
    { id: 'dashboard', label: t('myBookings') },
    { id: 'status', label: t('flightTracker') },
  ];

  const moreLinks = [
    { id: 'ai', label: t('aiAssistant'), icon: Sparkles },
    { id: 'airports', label: t('airportsDb'), icon: Globe },
    { id: 'verify', label: 'Verify Ticket', icon: Ticket },
    { id: 'tracker', label: 'Route Map', icon: Activity },
    { id: 'about', label: t('aboutUs'), icon: Info },
    { id: 'contact', label: t('contact'), icon: Phone },
  ];

  const go = (tab: string) => {
    setActiveTab(tab);
    setOpenMenu('none');
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-white/95 dark:bg-[#071426]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('search')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-[#0B1F3A] dark:bg-sky-500 flex items-center justify-center shrink-0">
              <Plane className="w-5 h-5 text-white dark:text-[#071426] -rotate-45" />
            </div>
            <span className="font-display font-extrabold text-lg tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap">
              SkyWings <span className="text-sky-600 dark:text-sky-400">Global</span>
            </span>
          </button>

          {/* Primary Single-Line Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {primaryLinks.map((link) => {
              const active = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            {/* More Menu covering AI Assistant, Airports, Verify, Route Map, About Us, Contact */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'more' ? 'none' : 'more')}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer ${
                  moreLinks.some((m) => m.id === activeTab)
                    ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span>More</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {openMenu === 'more' && (
                <div className="absolute left-0 mt-2 w-52 bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
                  {moreLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => go(item.id)}
                        className={`w-full text-left px-3.5 py-2 text-sm flex items-center gap-2.5 cursor-pointer transition-colors ${
                          activeTab === item.id
                            ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Currency */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'currency' ? 'none' : 'currency')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-sky-500 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                aria-label="Select currency"
              >
                <span>{currency}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {openMenu === 'currency' && (
                <div className="absolute right-0 mt-2 w-28 bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 z-50">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => {
                        setCurrency(cur);
                        setOpenMenu('none');
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between cursor-pointer ${
                        currency === cur
                          ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{cur}</span>
                      <span className="text-slate-400">{CURRENCIES[cur].symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language (18+ languages) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'lang' ? 'none' : 'lang')}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 cursor-pointer"
                aria-label="Select language"
                title="Language"
              >
                <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              </button>
              {openMenu === 'lang' && (
                <div className="absolute right-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1 z-50">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code as LanguageCode);
                        setOpenMenu('none');
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between cursor-pointer ${
                        language === lang.code
                          ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-[11px] text-slate-400">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-sky-400" /> : <Moon className="w-4 h-4 text-[#0B1F3A]" />}
            </button>

            {/* User Profile Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'user' ? 'none' : 'user')}
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-sky-500 cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-md bg-[#0B1F3A] dark:bg-sky-500 text-white dark:text-[#071426] font-bold text-xs flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden xl:inline text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
                </button>
                {openMenu === 'user' && (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0F1D32] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => go('profile')}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <span>{t('profile')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('dashboard')}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Ticket className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <span>{t('myBookings')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('admin')}
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      <span>{isAdmin ? 'Admin Dashboard' : 'Open Admin Dashboard'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleAdminRole();
                        setOpenMenu('none');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Switch role: {isAdmin ? 'Standard User' : 'Demo Admin'}
                    </button>
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          setOpenMenu('none');
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-3.5 py-2 rounded-lg bg-[#0B1F3A] hover:bg-[#13325C] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-[#071426] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('loginRegister')}
              </button>
            )}

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-1.5">
            {[
              ...primaryLinks,
              { id: 'ai', label: t('aiAssistant') },
              { id: 'airports', label: t('airportsDb') },
              { id: 'verify', label: 'Verify Ticket' },
              { id: 'about', label: t('aboutUs') },
              { id: 'contact', label: t('contact') },
              { id: 'profile', label: t('profile') },
              { id: 'admin', label: t('adminPanel') },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};
