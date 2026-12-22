/**
 * Novara Financial — Customer Accounts View
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  Filter,
  CheckCircle,
  ShieldAlert,
  Search,
  Sparkles,
  ArrowRightLeft,
} from 'lucide-react';
import { CustomerAccountWithBalance, CustomerAccountStatus } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { AccountCard } from '../dashboard/AccountCard.tsx';
import { AccountDetailsModal } from './AccountDetailsModal.tsx';
import { ProvisionAccountModal } from './ProvisionAccountModal.tsx';
import { EmptyState } from '../common/EmptyState.tsx';

interface AccountsViewProps {
  onInitiateTransfer: (account?: CustomerAccountWithBalance) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({ onInitiateTransfer }) => {
  const { user, apiClient } = useCustomerAuth();
  const [accounts, setAccounts] = useState<CustomerAccountWithBalance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<CustomerAccountWithBalance | null>(null);
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | CustomerAccountStatus>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getAccounts();
      if (res.data) {
        setAccounts(res.data);
      }
    } catch (err) {
      console.warn('Failed to load accounts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [user]);

  // Filter accounts
  const filteredAccounts = accounts.filter((acc) => {
    if (statusFilter !== 'ALL' && acc.status !== statusFilter) return false;
    if (currencyFilter !== 'ALL' && acc.currency !== currencyFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchNum = acc.accountNumber?.toLowerCase().includes(q);
      const matchCurr = acc.currency?.toLowerCase().includes(q);
      const matchType = acc.accountType?.toLowerCase().includes(q);
      if (!matchNum && !matchCurr && !matchType) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
              Core Ledger Accounts
            </span>
            <span className="text-xs text-slate-400">• Anti-Overdraft Protected</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Customer Multi-Currency Accounts
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Isolated customer liabilities backed by real-time posted double-entry journal entries.
          </p>
        </div>

        <button
          onClick={() => setIsProvisionModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4 text-emerald-300" />
          <span>Open Currency Account</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by account number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
          />
        </div>

        {/* Currency & Status Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {(['ALL', 'USD', 'BRL', 'XAF'] as const).map((curr) => (
              <button
                key={curr}
                onClick={() => setCurrencyFilter(curr)}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  currencyFilter === curr
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-xl px-3 py-2 outline-hidden cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="RESTRICTED">Restricted</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      {/* Account Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-slate-200/60" />
          ))}
        </div>
      ) : filteredAccounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No Accounts Matching Filters"
          description={
            searchQuery || statusFilter !== 'ALL' || currencyFilter !== 'ALL'
              ? 'Try adjusting your currency or status filters above.'
              : 'You do not have any accounts provisioned yet.'
          }
          actionText="Open Account"
          onAction={() => setIsProvisionModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAccounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              onSelect={setSelectedAccount}
              onTransfer={onInitiateTransfer}
            />
          ))}
        </div>
      )}

      {/* Account Details Modal */}
      <AccountDetailsModal
        account={selectedAccount}
        onClose={() => setSelectedAccount(null)}
        onInitiateTransfer={onInitiateTransfer}
      />

      {/* Provision Account Modal */}
      <ProvisionAccountModal
        isOpen={isProvisionModalOpen}
        onClose={() => setIsProvisionModalOpen(false)}
        onAccountCreated={(newAcc) => {
          setAccounts((prev) => [...prev, newAcc]);
        }}
      />
    </div>
  );
};

