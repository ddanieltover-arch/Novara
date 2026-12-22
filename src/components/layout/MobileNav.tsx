/**
 * Novara Financial — Mobile Navigation Drawer
 * Stage 2, Prompt 09
 */

import React from 'react';
import {
  X,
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
  LogOut,
  Shield,
  ExternalLink,
} from 'lucide-react';
import { NavigationDestination } from './Sidebar.tsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  currentDestination: NavigationDestination;
  onNavigate: (dest: NavigationDestination) => void;
  unreadCount?: number;
  onOpenDevExplorer?: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  currentDestination,
  onNavigate,
  unreadCount = 2,
  onOpenDevExplorer,
}) => {
  const { user, logout, switchPersona } = useCustomerAuth();

  if (!isOpen) return null;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'accounts', label: 'Accounts', icon: Wallet },
    { id: 'transfers', label: 'Transfers', icon: ArrowRightLeft },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'cards', label: 'Cards', icon: CreditCard, badge: 'Coming Soon' },
    { id: 'beneficiaries', label: 'Beneficiaries', icon: Users },
    { id: 'statements', label: 'Statements', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount > 0 ? unreadCount.toString() : undefined },
    { id: 'support', label: 'Support', icon: HelpCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  const displayName = user?.email ? user.email.split('@')[0] : 'Customer';

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-4/5 max-w-xs bg-slate-900 border-r border-slate-800 flex flex-col z-50 text-white h-full shadow-2xl">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-900 flex items-center justify-center font-extrabold text-white shadow-md">
              N
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight block">NOVARA FINANCIAL</span>
              <span className="text-[10px] text-slate-400">Your World. Your Money.</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentDestination === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id as NavigationDestination);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-emerald-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-300' : 'text-slate-400'}`} />
                <span className="flex-1 text-left">{item.label}</span>
                {(item as any).badge && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-800 text-slate-400 border border-slate-700">
                    {(item as any).badge}
                  </span>
                )}
              </button>
            );
          })}

          {onOpenDevExplorer && (
            <div className="pt-3 mt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  onOpenDevExplorer();
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/20"
              >
                <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="flex-1 text-left">Dev & Architecture Explorer</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-60" />
              </button>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
              {displayName.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate capitalize">{displayName}</p>
              <p className="text-[10px] text-emerald-400 truncate">{user?.role || 'INDIVIDUAL'}</p>
            </div>
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800/60">
            <label className="text-[10px] font-semibold text-slate-400 block mb-1 uppercase tracking-wider">
              Simulation Persona:
            </label>
            <select
              value={user?.email === 'cust2@novara.dev' ? 'cust2' : user?.email === 'sophia@novara.dev' ? 'sophia' : 'cust1'}
              onChange={(e) => {
                switchPersona(e.target.value as any);
                onClose();
              }}
              className="w-full bg-slate-900 border border-slate-700 text-slate-300 text-[11px] rounded-lg px-2 py-1 outline-hidden"
            >
              <option value="cust1">Alex Rivera (US — USD)</option>
              <option value="cust2">Mateo Silva (Brazil — BRL)</option>
              <option value="sophia">Sophia Martinez (VIP — USD)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

