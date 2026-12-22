/**
 * Novara Financial — Enterprise Administration Layout Shell
 * Stage 2, Prompt 10
 *
 * Provides a dedicated, operational administrative shell with
 * role-aware navigation, staff identity badge, breadcrumbs,
 * simulation banner, and developer explorer integration.
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  Sliders,
  LogOut,
  UserCheck,
  Search,
  ExternalLink,
  ChevronRight,
  Sparkles,
  RefreshCw,
  ArrowLeftRight,
} from 'lucide-react';
import { useCustomerAuth, PRESET_PERSONAS, PersonaKey } from '../../context/CustomerAuthContext.tsx';
import { AdminSidebar, AdminDestination } from './AdminSidebar.tsx';
import { SimulationBanner } from '../common/SimulationBanner.tsx';

interface AdminLayoutProps {
  currentDestination: AdminDestination;
  onNavigate: (dest: AdminDestination) => void;
  onSwitchToCustomerPlatform: () => void;
  onOpenDevExplorer: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentDestination,
  onNavigate,
  onSwitchToCustomerPlatform,
  onOpenDevExplorer,
  children,
}) => {
  const { user, logout, switchPersona } = useCustomerAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [isStaffMenuOpen, setIsStaffMenuOpen] = useState(false);

  // Map destination to breadcrumb title
  const destinationLabels: Record<AdminDestination, string> = {
    overview: 'Executive Overview',
    customers: 'Customer Directory',
    accounts: 'Account Lifecycle & Governance',
    transfers: 'Transfer & Transaction Monitoring',
    ledger: 'General Ledger & Reconciliation',
    compliance: 'KYC & Compliance Operations',
    security: 'Risk & Security Intelligence',
    staff: 'Staff & Role Management',
    audit: 'Immutable Forensic Audit Logs',
    reports: 'Financial & Operational Reports',
    support: 'Customer Support Workspace',
  };

  const getRoleBadgeStyle = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'COMPLIANCE_OFFICER':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'FINANCE_OPERATOR':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'READ_ONLY_AUDITOR':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'SUPPORT':
        return 'bg-teal-100 text-teal-900 border-teal-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const staffPersonas: Array<{ key: PersonaKey; label: string; role: string }> = [
    { key: 'admin', label: 'Elena Vance', role: 'SUPER_ADMIN' },
    { key: 'compliance', label: 'Marcus Thorne', role: 'COMPLIANCE_OFFICER' },
    { key: 'operator', label: 'David Chen', role: 'FINANCE_OPERATOR' },
    { key: 'support', label: 'Sarah Jenkins', role: 'SUPPORT' },
    { key: 'auditor', label: 'Rachel Adams', role: 'READ_ONLY_AUDITOR' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans text-slate-100 selection:bg-emerald-500 selection:text-white">
      {/* Top Universal Simulation Notice */}
      <SimulationBanner />

      {/* Operations Header / Top Bar */}
      <header className="h-16 bg-slate-950 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white text-base shadow-sm shadow-emerald-500/20">
              N
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold tracking-tight text-white text-sm">Novara Financial</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
                  Operations Portal
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Stage 2 • Enterprise Operations</p>
            </div>
          </div>

          <div className="hidden md:flex items-center text-xs text-slate-400 pl-4 border-l border-slate-800 space-x-1.5">
            <span>Admin</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-slate-200 font-medium">{destinationLabels[currentDestination]}</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Switch to Customer Platform */}
          <button
            onClick={onSwitchToCustomerPlatform}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-emerald-900/60 hover:border-emerald-700 rounded-lg transition-colors"
            title="Switch to customer dashboard view"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Customer Platform</span>
          </button>

          {/* Developer Explorer Modal Trigger */}
          <button
            onClick={onOpenDevExplorer}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-medium text-amber-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-amber-900/60 hover:border-amber-700 rounded-lg transition-colors"
            title="Inspect Stage 1 Core Backend Services"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Core Dev Tools</span>
          </button>

          {/* Staff Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsStaffMenuOpen(!isStaffMenuOpen)}
              className="flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-900/80 border border-emerald-700 flex items-center justify-center text-[11px] font-bold text-emerald-300">
                {user?.email?.charAt(0).toUpperCase() || 'S'}
              </div>
              <div className="text-left hidden md:block">
                <div className="text-slate-200 font-medium truncate max-w-[120px]">{user?.email}</div>
                <div className="text-[10px] text-slate-400 font-mono">{user?.role}</div>
              </div>
              <span
                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border uppercase ${getRoleBadgeStyle(
                  user?.role,
                )}`}
              >
                {user?.role?.replace('_', ' ') || 'STAFF'}
              </span>
            </button>

            {isStaffMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-72 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95"
                onMouseLeave={() => setIsStaffMenuOpen(false)}
              >
                <div className="px-3 py-2 border-b border-slate-800/80 mb-1">
                  <div className="text-xs font-semibold text-slate-300">Switch Staff Persona (RBAC Testing)</div>
                  <div className="text-[10px] text-slate-400">Verifies backend authorization enforcement</div>
                </div>

                <div className="space-y-1">
                  {staffPersonas.map((p) => (
                    <button
                      key={p.key}
                      onClick={async () => {
                        await switchPersona(p.key);
                        setIsStaffMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                        user?.email?.includes(p.key) || user?.role === p.role
                          ? 'bg-emerald-950/60 border border-emerald-800 text-emerald-300'
                          : 'hover:bg-slate-900 text-slate-300'
                      }`}
                    >
                      <div>
                        <div className="font-medium text-slate-200">{p.label}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{p.role}</div>
                      </div>
                      {user?.role === p.role && <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  ))}
                </div>

                <div className="pt-2 mt-1 border-t border-slate-800/80">
                  <button
                    onClick={() => {
                      logout();
                      setIsStaffMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-950/40 flex items-center space-x-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Operational Body Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <AdminSidebar
          currentDestination={currentDestination}
          onNavigate={onNavigate}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          userRole={user?.role}
        />

        {/* Content View Area */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-slate-900 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Admin Operational Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 px-6 py-2.5 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-2 font-mono">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium text-[11px]">ADMIN GATEWAY CONNECTED</span>
          </span>
          <span className="text-slate-600">•</span>
          <span>Role: {user?.role || 'UNAUTHENTICATED'}</span>
          <span className="text-slate-600">•</span>
          <span>Security Context: STAFF_SESSION</span>
        </div>
        <div className="text-[11px] text-slate-500">
          Novara Financial Simulated Enterprise Administration • Stage 2
        </div>
      </footer>
    </div>
  );
};

