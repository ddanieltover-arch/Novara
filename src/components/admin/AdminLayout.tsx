/**
 * Novara Financial — Admin Console Layout Shell
 * Light editorial theme harmonized with the public site and customer portal.
 * Never auto-switches personas; displays an explicit access notice for non-staff sessions.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  LogOut,
  Check,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Shield,
  Loader2,
} from 'lucide-react';
import { useCustomerAuth, PersonaKey } from '../../context/CustomerAuthContext.tsx';
import { AdminSidebar, AdminDestination } from './AdminSidebar.tsx';

interface AdminLayoutProps {
  currentDestination: AdminDestination;
  onNavigate: (dest: AdminDestination) => void;
  onSwitchToCustomerPlatform: () => void;
  onOpenDevExplorer: () => void;
  children: React.ReactNode;
}

const STAFF_ROLES = [
  'SUPER_ADMIN',
  'COMPLIANCE_OFFICER',
  'FINANCE_OPERATOR',
  'SUPPORT',
  'READ_ONLY_AUDITOR',
];

const STAFF_PERSONAS: Array<{ key: PersonaKey; name: string; role: string; title: string }> = [
  { key: 'admin', name: 'Elena Vance', role: 'SUPER_ADMIN', title: 'Super Admin' },
  { key: 'compliance', name: 'Marcus Thorne', role: 'COMPLIANCE_OFFICER', title: 'Compliance Officer' },
  { key: 'operator', name: 'David Chen', role: 'FINANCE_OPERATOR', title: 'Finance Operator' },
  { key: 'support', name: 'Sarah Jenkins', role: 'SUPPORT', title: 'Support' },
  { key: 'auditor', name: 'Rachel Adams', role: 'READ_ONLY_AUDITOR', title: 'Read-Only Auditor' },
];

const DESTINATION_LABELS: Record<AdminDestination, string> = {
  overview: 'Overview',
  customers: 'Customers',
  accounts: 'Accounts',
  cards: 'Cards',
  transfers: 'Transfers',
  ledger: 'General Ledger',
  compliance: 'Compliance & KYC',
  security: 'Security',
  staff: 'Staff & Roles',
  audit: 'Audit Trail',
  reports: 'Reports',
  support: 'Support',
};

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  COMPLIANCE_OFFICER: 'Compliance Officer',
  FINANCE_OPERATOR: 'Finance Operator',
  SUPPORT: 'Support',
  READ_ONLY_AUDITOR: 'Read-Only Auditor',
  INDIVIDUAL: 'Individual Customer',
  BUSINESS: 'Business Customer',
};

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
  const [switchingKey, setSwitchingKey] = useState<PersonaKey | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isStaff = Boolean(user?.role && STAFF_ROLES.includes(user.role));

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsStaffMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsStaffMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectPersona = async (key: PersonaKey) => {
    setSwitchingKey(key);
    try {
      await switchPersona(key);
      setIsStaffMenuOpen(false);
    } finally {
      setSwitchingKey(null);
    }
  };

  const displayName = user?.email ? user.email.split('@')[0].replace(/[._]/g, ' ') : 'Guest';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-950">
      {/* Header */}
      <header className="h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-900 flex items-center justify-center font-display font-semibold text-white text-base">
              N
            </div>
            <div className="text-left leading-tight">
              <span className="font-display font-semibold text-slate-950 text-base tracking-tight">
                Novara
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 font-normal ml-2">
                Admin Console
              </span>
            </div>
          </button>

          {isStaff && (
            <div className="hidden md:flex items-center text-xs text-slate-400 pl-4 border-l border-slate-200 gap-1.5 min-w-0">
              <span>Admin</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="text-slate-900 font-medium truncate">
                {DESTINATION_LABELS[currentDestination]}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSwitchToCustomerPlatform}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 border border-slate-200 hover:border-slate-300 bg-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Customer Portal</span>
          </button>

          {/* Staff Persona Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsStaffMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-xs transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-emerald-900 text-white font-semibold text-[11px] flex items-center justify-center shrink-0">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-left hidden md:block leading-tight">
                <div className="text-slate-900 font-medium capitalize truncate max-w-[130px]">
                  {displayName}
                </div>
                <div className="text-[11px] text-slate-500">
                  {user?.role ? ROLE_LABELS[user.role] || user.role : 'Signed out'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isStaffMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <div className="text-xs font-semibold text-slate-950">Switch staff role</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Preview console permissions by role
                  </div>
                </div>

                <div className="py-1">
                  {STAFF_PERSONAS.map((p) => {
                    const active = user?.role === p.role;
                    const busy = switchingKey === p.key;
                    return (
                      <button
                        key={p.key}
                        type="button"
                        disabled={switchingKey !== null}
                        onClick={() => handleSelectPersona(p.key)}
                        className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer disabled:opacity-60 ${
                          active ? 'bg-emerald-50/70 text-emerald-950' : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          <div className="font-medium text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-500">{p.title}</div>
                        </div>
                        {busy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-800" />
                        ) : active ? (
                          <Check className="w-3.5 h-3.5 text-emerald-800" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {user && (
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsStaffMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2 transition-colors font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body */}
      {isStaff ? (
        <div className="flex-1 flex overflow-hidden">
          <AdminSidebar
            currentDestination={currentDestination}
            onNavigate={onNavigate}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            userRole={user?.role}
            onOpenDevExplorer={onOpenDevExplorer}
          />

          <main className="flex-1 min-w-0 overflow-y-auto p-5 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">{children}</div>
          </main>
        </div>
      ) : (
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 mb-3">
                <Shield className="w-5 h-5" />
              </div>
              <h1 className="font-display text-2xl text-slate-950 tracking-tight">
                Staff access required
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                {user
                  ? `You are currently signed in as ${user.email} (${ROLE_LABELS[user.role] || user.role}). Select a staff persona below to open the Admin Console, or return to the Customer Portal.`
                  : 'Sign in with a staff persona below to access the Novara Admin Console, or return to the Customer Portal.'}
              </p>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {STAFF_PERSONAS.map((p) => {
                const busy = switchingKey === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    disabled={switchingKey !== null}
                    onClick={() => handleSelectPersona(p.key)}
                    className="w-full px-4 py-3 bg-white hover:bg-slate-50 flex items-center justify-between text-left transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-950">{p.name}</div>
                      <div className="text-xs text-slate-500">{p.title}</div>
                    </div>
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-800" />
                    ) : (
                      <span className="text-xs font-medium text-emerald-900">Continue</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onSwitchToCustomerPlatform}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-950 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Customer Portal</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Subtle Demo Disclaimer Footer */}
      <footer className="py-3.5 px-6 border-t border-slate-200/80 bg-white text-[11px] text-slate-500 shrink-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Novara Financial simulated operations console — all accounts, balances, and reviews use demo data.
          </span>
          <div className="flex items-center gap-3 text-slate-400 shrink-0">
            <span>{user?.role ? ROLE_LABELS[user.role] || user.role : 'Not signed in'}</span>
            <span aria-hidden="true">·</span>
            <span>English</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
