/**
 * Novara Financial — Customer Application Layout Shell
 * Stage 2, Prompt 09
 */

import React, { useState } from 'react';
import { Sidebar, NavigationDestination } from './Sidebar.tsx';
import { TopNav } from './TopNav.tsx';
import { MobileNav } from './MobileNav.tsx';
import { SimulationBanner } from '../common/SimulationBanner.tsx';

interface CustomerLayoutProps {
  currentDestination: NavigationDestination;
  onNavigate: (dest: NavigationDestination) => void;
  children: React.ReactNode;
  unreadNotificationsCount?: number;
  onOpenDevExplorer?: () => void;
  onSwitchToAdminPortal?: () => void;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
  currentDestination,
  onNavigate,
  children,
  unreadNotificationsCount = 2,
  onOpenDevExplorer,
  onSwitchToAdminPortal,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Universal Simulation Notice */}
      <SimulationBanner />

      {/* Main Shell Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex shrink-0">
          <Sidebar
            currentDestination={currentDestination}
            onNavigate={onNavigate}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            unreadNotificationsCount={unreadNotificationsCount}
            onOpenDevExplorer={onOpenDevExplorer}
          />
        </div>

        {/* Mobile Navigation Drawer */}
        <MobileNav
          isOpen={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
          currentDestination={currentDestination}
          onNavigate={onNavigate}
          unreadCount={unreadNotificationsCount}
          onOpenDevExplorer={onOpenDevExplorer}
        />

        {/* Content Body */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <TopNav
            currentDestination={currentDestination}
            onNavigate={onNavigate}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            unreadCount={unreadNotificationsCount}
            onOpenDevExplorer={onOpenDevExplorer}
            onSwitchToAdminPortal={onSwitchToAdminPortal}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>

          {/* Subdued Footer */}
          <footer className="py-4 px-6 border-t border-slate-200 text-center text-xs text-slate-400 bg-white">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>
                © 2026 Novara Financial Inc. All rights reserved. <strong>Simulation Demo Environment</strong>.
              </span>
              <div className="flex items-center gap-4 text-slate-500">
                <span>ISO 4217 Multi-Currency</span>
                <span>•</span>
                <span>Double-Entry General Ledger</span>
                <span>•</span>
                <span>Prisma/PostgreSQL 16</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

