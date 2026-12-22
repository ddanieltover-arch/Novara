/**
 * Novara Financial — Customer Top Navigation Bar
 * Stage 2, Prompt 09
 */

import React, { useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  Globe,
  ArrowRightLeft,
  ChevronDown,
  User,
  Shield,
  LogOut,
  Check,
  ExternalLink,
} from 'lucide-react';
import { useCustomerAuth, SupportedLanguage } from '../../context/CustomerAuthContext.tsx';
import { NavigationDestination } from './Sidebar.tsx';

interface TopNavProps {
  currentDestination: NavigationDestination;
  onNavigate: (dest: NavigationDestination) => void;
  onOpenMobileNav: () => void;
  unreadCount?: number;
  onOpenDevExplorer?: () => void;
  onSwitchToAdminPortal?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentDestination,
  onNavigate,
  onOpenMobileNav,
  unreadCount = 2,
  onOpenDevExplorer,
  onSwitchToAdminPortal,
}) => {
  const { user, language, setLanguage, logout } = useCustomerAuth();
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotificationsPreview, setShowNotificationsPreview] = useState(false);

  const destinationTitles: Record<NavigationDestination, { title: string; subtitle: string }> = {
    overview: { title: 'Dashboard Overview', subtitle: 'Your portfolio performance, accounts, and recent movements' },
    accounts: { title: 'Customer Accounts', subtitle: 'Simulated currency holdings with zero mutable balance columns' },
    transfers: { title: 'Internal Transfers', subtitle: 'Double-entry atomic transfers across customer accounts' },
    transactions: { title: 'Transaction History', subtitle: 'Complete immutable double-entry journal postings' },
    cards: { title: 'Payment Cards', subtitle: 'Novara physical and virtual cards program' },
    beneficiaries: { title: 'Beneficiary Management', subtitle: 'Saved internal transfer accounts and trusted recipients' },
    statements: { title: 'Account Statements', subtitle: 'Simulated monthly activity reports and audit ledger exports' },
    notifications: { title: 'Notification Centre', subtitle: 'Account security notices and transaction confirmations' },
    support: { title: 'Customer Support', subtitle: 'Help centre, live simulated support, and banking assistance' },
    settings: { title: 'Profile & Security', subtitle: 'Personal preferences, active sessions, and multi-factor security' },
  };

  const currentInfo = destinationTitles[currentDestination] || {
    title: 'Novara Platform',
    subtitle: 'Your World. Your Money. Your Future.',
  };

  const languages: Array<{ code: SupportedLanguage; label: string; flag: string }> = [
    { code: 'en', label: 'English (US)', flag: '🇺🇸' },
    { code: 'pt', label: 'Português (BR)', flag: '🇧🇷' },
    { code: 'fr', label: 'Français (CM)', flag: '🇨🇲' },
  ];

  const recentNotificationsPreview = [
    {
      id: 'notif-1',
      title: 'Transfer Settled',
      desc: 'Simulated internal transfer #TRF-9021 settled successfully.',
      time: '12m ago',
      type: 'transfer',
    },
    {
      id: 'notif-2',
      title: 'Security Session Active',
      desc: 'New login session authenticated from Windows IP.',
      time: '1h ago',
      type: 'security',
    },
  ];

  const displayName = user?.email ? user.email.split('@')[0] : 'Customer';

  return (
    <header className="h-18 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shadow-xs">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileNav}
          className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:inline">
              Novara /
            </span>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate capitalize">
              {currentInfo.title}
            </h1>
          </div>
          <p className="text-xs text-slate-500 truncate hidden md:block">
            {currentInfo.subtitle}
          </p>
        </div>
      </div>

      {/* Middle: Search bar (Desktop) */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search accounts, transfers, or references..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Quick Transfer CTA */}
        <button
          onClick={() => onNavigate('transfers')}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer"
        >
          <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-300" />
          <span>New Transfer</span>
        </button>

        {/* Operations Admin Portal Toggle */}
        {onSwitchToAdminPortal && (
          <button
            onClick={onSwitchToAdminPortal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-emerald-400 border border-emerald-900/60 hover:bg-slate-800 transition-colors cursor-pointer shadow-xs"
            title="Open Novara Enterprise Operations Portal"
          >
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Admin Portal</span>
          </button>
        )}

        {/* Developer Console Toggle */}
        {onOpenDevExplorer && (
          <button
            onClick={onOpenDevExplorer}
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200/80 hover:bg-amber-100 transition-colors cursor-pointer"
            title="Open Stage 1 Architecture & Ledger Tools"
          >
            <Shield className="w-3.5 h-3.5 text-amber-700" />
            <span>Dev Tools</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </button>
        )}

        {/* Language Selector */}
        <div className="relative">
          <button
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
            title="Change display language"
          >
            <Globe className="w-4 h-4 text-slate-500" />
            <span className="uppercase font-semibold hidden sm:inline">{language}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </button>

          {showLangMenu && (
            <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                Display Language
              </div>
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLanguage(l.code);
                    setShowLangMenu(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs transition-colors hover:bg-slate-50 cursor-pointer ${
                    language === l.code ? 'font-bold text-emerald-900 bg-emerald-50/50' : 'text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{l.flag}</span>
                    <span>{l.label}</span>
                  </span>
                  {language === l.code && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notification Bell with Preview */}
        <div className="relative">
          <button
            onClick={() => setShowNotificationsPreview(!showNotificationsPreview)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            )}
          </button>

          {showNotificationsPreview && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">Notifications</span>
                <button
                  onClick={() => {
                    setShowNotificationsPreview(false);
                    onNavigate('notifications');
                  }}
                  className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 cursor-pointer"
                >
                  View All
                </button>
              </div>

              <div className="space-y-2">
                {recentNotificationsPreview.map((n) => (
                  <div key={n.id} className="p-2 rounded-xl bg-slate-50 hover:bg-emerald-50/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{n.title}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setShowNotificationsPreview(false);
                  onNavigate('notifications');
                }}
                className="w-full mt-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors text-center cursor-pointer"
              >
                Go to Notification Centre
              </button>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-700 to-teal-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <span className="text-xs font-bold text-slate-800 hidden sm:inline capitalize">
              {displayName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900 capitalize">{displayName}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {user?.role || 'INDIVIDUAL'}
                </div>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Account & Profile</span>
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigate('support');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  <span>Help & Support</span>
                </button>
              </div>

              <div className="pt-1 border-t border-slate-100">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors font-medium cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

