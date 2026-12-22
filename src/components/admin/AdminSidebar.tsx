/**
 * Novara Financial — Enterprise Administration Navigation Sidebar
 * Stage 2, Prompt 10
 */

import React from 'react';
import {
  LayoutDashboard,
  Users,
  Wallet,
  ArrowRightLeft,
  BookOpen,
  ShieldCheck,
  ShieldAlert,
  UserCog,
  FileSearch,
  BarChart3,
  LifeBuoy,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { UserRole } from '@novara/shared';

export type AdminDestination =
  | 'overview'
  | 'customers'
  | 'accounts'
  | 'transfers'
  | 'ledger'
  | 'compliance'
  | 'security'
  | 'staff'
  | 'audit'
  | 'reports'
  | 'support';

interface AdminSidebarProps {
  currentDestination: AdminDestination;
  onNavigate: (dest: AdminDestination) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  userRole?: UserRole | string;
}

interface NavItemConfig {
  id: AdminDestination;
  label: string;
  icon: React.ElementType;
  roles: string[]; // Allowed roles
  badge?: string;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentDestination,
  onNavigate,
  collapsed,
  onToggleCollapse,
  userRole = 'SUPER_ADMIN',
}) => {
  const allStaffRoles = [
    'SUPER_ADMIN',
    'COMPLIANCE_OFFICER',
    'FINANCE_OPERATOR',
    'SUPPORT',
    'READ_ONLY_AUDITOR',
  ];

  const navItems: NavItemConfig[] = [
    {
      id: 'overview',
      label: 'Executive Overview',
      icon: LayoutDashboard,
      roles: allStaffRoles,
    },
    {
      id: 'customers',
      label: 'Customer Directory',
      icon: Users,
      roles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'SUPPORT', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'accounts',
      label: 'Account Governance',
      icon: Wallet,
      roles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'FINANCE_OPERATOR', 'SUPPORT', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'transfers',
      label: 'Transfer Monitoring',
      icon: ArrowRightLeft,
      roles: allStaffRoles,
    },
    {
      id: 'ledger',
      label: 'General Ledger',
      icon: BookOpen,
      roles: ['SUPER_ADMIN', 'FINANCE_OPERATOR', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'compliance',
      label: 'KYC & Compliance',
      icon: ShieldCheck,
      roles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'READ_ONLY_AUDITOR'],
      badge: 'KYC',
    },
    {
      id: 'security',
      label: 'Risk & Security',
      icon: ShieldAlert,
      roles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'staff',
      label: 'Staff & Roles',
      icon: UserCog,
      roles: ['SUPER_ADMIN', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'audit',
      label: 'Forensic Audit Logs',
      icon: FileSearch,
      roles: ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'FINANCE_OPERATOR', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: BarChart3,
      roles: ['SUPER_ADMIN', 'FINANCE_OPERATOR', 'COMPLIANCE_OFFICER', 'READ_ONLY_AUDITOR'],
    },
    {
      id: 'support',
      label: 'Support Operations',
      icon: LifeBuoy,
      roles: ['SUPER_ADMIN', 'SUPPORT', 'READ_ONLY_AUDITOR'],
    },
  ];

  return (
    <aside
      className={`bg-slate-950 border-r border-slate-800 transition-all duration-300 flex flex-col shrink-0 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Navigation List */}
      <div className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider font-mono">
          {!collapsed ? 'Administrative Console' : 'Menu'}
        </div>

        {navItems.map((item) => {
          const isPermitted = item.roles.includes(userRole);
          const isActive = currentDestination === item.id;
          const Icon = item.icon;

          if (!isPermitted) {
            // Render locked / unauthorized indicator
            return (
              <div
                key={item.id}
                title={`Access restricted: requires ${item.roles.join(', ')}`}
                className={`flex items-center px-3 py-2 rounded-lg text-xs font-medium text-slate-600 cursor-not-allowed opacity-50 ${
                  collapsed ? 'justify-center' : 'space-x-3'
                }`}
              >
                <div className="relative">
                  <Icon className="w-4 h-4 shrink-0" />
                  <Lock className="w-2.5 h-2.5 absolute -top-1 -right-1 text-slate-500" />
                </div>
                {!collapsed && (
                  <span className="truncate flex-1 flex items-center justify-between">
                    <span>{item.label}</span>
                    <span className="text-[9px] uppercase tracking-wider px-1 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500">
                      Locked
                    </span>
                  </span>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                collapsed ? 'justify-center' : 'space-x-3'
              } ${
                isActive
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 shadow-sm shadow-emerald-900/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-emerald-400' : 'text-slate-500'
                }`}
              />

              {!collapsed && (
                <span className="truncate flex-1 text-left flex items-center justify-between">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-900/60 border border-emerald-700/60 text-emerald-300">
                      {item.badge}
                    </span>
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Collapse Toggle */}
      <div className="p-2 border-t border-slate-800/80">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 text-xs transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center space-x-2 text-slate-400">
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">Collapse Menu</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};

