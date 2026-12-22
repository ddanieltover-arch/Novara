/**
 * Novara Financial — Customer Platform Navigation Sidebar
 * Stage 2, Prompt 09
 */

import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  ArrowRightLeft,
  Receipt,
  CreditCard,
  Users,
  FileText,
  Bell,
  HelpCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export type NavigationDestination =
  | 'overview'
  | 'accounts'
  | 'transfers'
  | 'transactions'
  | 'cards'
  | 'beneficiaries'
  | 'statements'
  | 'notifications'
  | 'support'
  | 'settings';

interface SidebarProps {
  currentDestination: NavigationDestination;
  onNavigate: (dest: NavigationDestination) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  unreadNotificationsCount?: number;
  onOpenDevExplorer?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentDestination,
  onNavigate,
  collapsed,
  onToggleCollapse,
  unreadNotificationsCount = 2,
  onOpenDevExplorer,
}) => {
  const { user, logout, switchPersona } = useCustomerAuth();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Wallet },
    { id: 'transfers', label: 'Transfers', icon: ArrowRightLeft },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'cards', label: 'Cards', icon: CreditCard, badge: 'Coming Soon' },
    { id: 'beneficiaries', label: 'Beneficiaries', icon: Users },
    { id: 'statements', label: 'Statements', icon: FileText },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount.toString() : undefined,
      isCount: true,
    },
    { id: 'support', label: 'Support', icon: HelpCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  const displayName = user?.email ? user.email.split('@')[0] : 'Customer';
  const roleLabel = user?.role || 'INDIVIDUAL';

  return (
    <aside
      className={`relative flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 select-none z-30 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-18 flex items-center px-4 border-b border-slate-800/80 bg-slate-950/40">
        <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => onNavigate('overview')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-900 flex items-center justify-center shrink-0 shadow-md shadow-emerald-950 border border-emerald-400/30">
            <span className="text-white font-extrabold text-xl tracking-wider">N</span>
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                NOVARA
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-sm bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  PLATFORM
                </span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide truncate">
                Your World. Your Money.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase px-3 py-1 mb-1">
          {!collapsed ? 'Menu' : '•••'}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentDestination === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as NavigationDestination)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all relative group cursor-pointer ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-xs font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 transition-colors ${
                  isActive ? 'text-emerald-300' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              {!collapsed && (
                <span className="truncate flex-1 text-left">{item.label}</span>
              )}
              {!collapsed && (item as any).badge && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-tight ${
                    (item as any).isCount
                      ? 'bg-emerald-500 text-slate-950 font-extrabold'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {(item as any).badge}
                </span>
              )}
              {collapsed && (item as any).isCount && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}

        {/* Developer Console Link */}
        {onOpenDevExplorer && (
          <div className="pt-4 mt-4 border-t border-slate-800/80">
            <button
              onClick={onOpenDevExplorer}
              title={collapsed ? 'Stage 1 Architecture Explorer' : undefined}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-amber-400/90 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition-all cursor-pointer"
            >
              <Shield className="w-4 h-4 shrink-0 text-amber-400" />
              {!collapsed && (
                <span className="truncate flex-1 text-left font-semibold">Dev & Ledger Tools</span>
              )}
              {!collapsed && <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />}
            </button>
          </div>
        )}
      </nav>

      {/* Collapse Toggle Button */}
      <button
        onClick={onToggleCollapse}
        className="hidden md:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-slate-300 items-center justify-center hover:bg-emerald-700 hover:text-white transition-colors shadow-md cursor-pointer z-40"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Authenticated User Snippet & Persona Switcher */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-inner">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-200 truncate capitalize">{displayName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] text-emerald-400/90 font-medium truncate">{roleLabel}</span>
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={() => logout()}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick persona selector when expanded */}
        {!collapsed && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-800/60">
            <label className="text-[10px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">
              Simulation Persona:
            </label>
            <select
              value={user?.email === 'cust2@novara.dev' ? 'cust2' : user?.email === 'sophia@novara.dev' ? 'sophia' : 'cust1'}
              onChange={(e) => switchPersona(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-[11px] rounded-lg px-2 py-1 focus:ring-1 focus:ring-emerald-500 outline-hidden cursor-pointer"
            >
              <option value="cust1">Alex Rivera (US — USD)</option>
              <option value="cust2">Mateo Silva (Brazil — BRL)</option>
              <option value="sophia">Sophia Martinez (VIP — USD)</option>
            </select>
          </div>
        )}
      </div>
    </aside>
  );
};

