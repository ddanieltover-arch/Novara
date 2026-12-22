/**
 * Novara Financial — Main Application Entry Point
 * Stage 2, Prompt 09 & 10 — Customer Platform & Enterprise Admin Console
 *
 * Implements dual-portal architecture:
 * 1. Customer-facing international banking platform (Prompt 09)
 * 2. Enterprise Administration Dashboard & Operations Console (Prompt 10)
 *
 * Preserves all Stage 1 core developer & architecture tools via the DeveloperExplorer.
 */

import React, { useState, useEffect } from 'react';
import { CustomerAuthProvider, useCustomerAuth } from './context/CustomerAuthContext.tsx';
import { CustomerLayout } from './components/layout/CustomerLayout.tsx';
import { type NavigationDestination } from './components/layout/Sidebar.tsx';

// Customer views
import { OverviewDashboard } from './components/dashboard/OverviewDashboard.tsx';
import { AccountsView } from './components/accounts/AccountsView.tsx';
import { TransfersView } from './components/transfers/TransfersView.tsx';
import { TransactionsView } from './components/transactions/TransactionsView.tsx';
import { CardsView } from './components/cards/CardsView.tsx';
import { BeneficiariesView } from './components/beneficiaries/BeneficiariesView.tsx';
import { StatementsView } from './components/statements/StatementsView.tsx';
import { NotificationsView } from './components/notifications/NotificationsView.tsx';
import { SupportView } from './components/support/SupportView.tsx';
import { SettingsView } from './components/settings/SettingsView.tsx';

// Enterprise Administration views (Stage 2, Prompt 10)
import { AdminLayout } from './components/admin/AdminLayout.tsx';
import { AdminDestination } from './components/admin/AdminSidebar.tsx';
import { AdminOverview } from './components/admin/AdminOverview.tsx';
import { CustomerManagement } from './components/admin/CustomerManagement.tsx';
import { AccountManagement } from './components/admin/AccountManagement.tsx';
import { TransferMonitoring } from './components/admin/TransferMonitoring.tsx';
import { LedgerMonitoring } from './components/admin/LedgerMonitoring.tsx';
import { ComplianceWorkspace } from './components/admin/ComplianceWorkspace.tsx';
import { SecurityMonitoring } from './components/admin/SecurityMonitoring.tsx';
import { StaffManagement } from './components/admin/StaffManagement.tsx';
import { AuditLogViewer } from './components/admin/AuditLogViewer.tsx';
import { ReportsAnalytics } from './components/admin/ReportsAnalytics.tsx';
import { SupportOperations } from './components/admin/SupportOperations.tsx';

// Stage 1 Developer Explorer (preservation)
import { DeveloperExplorer } from './components/dev/DeveloperExplorer.tsx';

// Shared types
import { CustomerAccountWithBalance } from '@novara/shared';

function MainApp() {
  const { user } = useCustomerAuth();

  // Mode: 'customer' or 'admin'
  const isStaffRole = Boolean(
    user?.role &&
      ['SUPER_ADMIN', 'COMPLIANCE_OFFICER', 'FINANCE_OPERATOR', 'SUPPORT', 'READ_ONLY_AUDITOR'].includes(
        user.role,
      ),
  );

  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [customerDestination, setCustomerDestination] = useState<NavigationDestination>('overview');
  const [adminDestination, setAdminDestination] = useState<AdminDestination>('overview');
  const [isDevExplorerOpen, setIsDevExplorerOpen] = useState(false);

  // Transfer flow state
  const [transferSourceAccount, setTransferSourceAccount] = useState<CustomerAccountWithBalance | null>(null);

  // Automatically activate Admin Mode when a staff persona is switched to
  useEffect(() => {
    if (isStaffRole) {
      setIsAdminMode(true);
    } else {
      setIsAdminMode(false);
    }
  }, [user?.role]);

  const handleCustomerNavigate = (dest: NavigationDestination) => {
    setCustomerDestination(dest);
    if (dest !== 'transfers') {
      setTransferSourceAccount(null);
    }
  };

  const handleInitiateTransfer = (account?: CustomerAccountWithBalance) => {
    if (account) {
      setTransferSourceAccount(account);
    }
    setCustomerDestination('transfers');
  };

  const handleSelectAccount = () => {
    setCustomerDestination('accounts');
  };

  const handleOpenNewAccountModal = () => {
    setCustomerDestination('accounts');
  };

  // Render Customer platform views
  const renderCustomerView = () => {
    switch (customerDestination) {
      case 'overview':
        return (
          <OverviewDashboard
            onNavigate={handleCustomerNavigate}
            onSelectAccount={handleSelectAccount}
            onOpenNewAccountModal={handleOpenNewAccountModal}
          />
        );
      case 'accounts':
        return <AccountsView onInitiateTransfer={handleInitiateTransfer} />;
      case 'transfers':
        return <TransfersView initialSourceAccount={transferSourceAccount} />;
      case 'transactions':
        return <TransactionsView />;
      case 'cards':
        return <CardsView />;
      case 'beneficiaries':
        return (
          <BeneficiariesView
            onTransferToBeneficiary={() => {
              setCustomerDestination('transfers');
            }}
          />
        );
      case 'statements':
        return <StatementsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'support':
        return <SupportView />;
      case 'settings':
        return <SettingsView />;
      default:
        return (
          <OverviewDashboard
            onNavigate={handleCustomerNavigate}
            onSelectAccount={handleSelectAccount}
            onOpenNewAccountModal={handleOpenNewAccountModal}
          />
        );
    }
  };

  // Render Enterprise Admin views
  const renderAdminView = () => {
    switch (adminDestination) {
      case 'overview':
        return <AdminOverview onNavigate={(dest) => setAdminDestination(dest)} />;
      case 'customers':
        return <CustomerManagement />;
      case 'accounts':
        return <AccountManagement />;
      case 'transfers':
        return <TransferMonitoring />;
      case 'ledger':
        return <LedgerMonitoring />;
      case 'compliance':
        return <ComplianceWorkspace />;
      case 'security':
        return <SecurityMonitoring />;
      case 'staff':
        return <StaffManagement />;
      case 'audit':
        return <AuditLogViewer />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'support':
        return <SupportOperations />;
      default:
        return <AdminOverview onNavigate={(dest) => setAdminDestination(dest)} />;
    }
  };

  return (
    <>
      {isAdminMode ? (
        <AdminLayout
          currentDestination={adminDestination}
          onNavigate={(dest) => setAdminDestination(dest)}
          onSwitchToCustomerPlatform={() => setIsAdminMode(false)}
          onOpenDevExplorer={() => setIsDevExplorerOpen(true)}
        >
          {renderAdminView()}
        </AdminLayout>
      ) : (
        <CustomerLayout
          currentDestination={customerDestination}
          onNavigate={handleCustomerNavigate}
          onOpenDevExplorer={() => setIsDevExplorerOpen(true)}
          onSwitchToAdminPortal={() => setIsAdminMode(true)}
        >
          {renderCustomerView()}
        </CustomerLayout>
      )}

      {/* Stage 1 Developer & Architecture Explorer — Modal Overlay */}
      {isDevExplorerOpen && (
        <DeveloperExplorer onClose={() => setIsDevExplorerOpen(false)} />
      )}
    </>
  );
}

export default function App() {
  return (
    <CustomerAuthProvider>
      <MainApp />
    </CustomerAuthProvider>
  );
}
