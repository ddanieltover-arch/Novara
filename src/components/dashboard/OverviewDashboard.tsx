/**
 * Novara Financial — Customer Overview Dashboard
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowRightLeft,
  Receipt,
  Users,
  ShieldCheck,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { CustomerAccountWithBalance, TransferRecord } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { PortfolioSummaryCard } from './PortfolioSummaryCard.tsx';
import { AccountCard } from './AccountCard.tsx';
import { ActivityChart } from './ActivityChart.tsx';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import { NavigationDestination } from '../layout/Sidebar.tsx';

interface OverviewDashboardProps {
  onNavigate: (dest: NavigationDestination) => void;
  onSelectAccount: (account: CustomerAccountWithBalance) => void;
  onOpenNewAccountModal: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  onNavigate,
  onSelectAccount,
  onOpenNewAccountModal,
}) => {
  const { user, apiClient } = useCustomerAuth();
  const [accounts, setAccounts] = useState<CustomerAccountWithBalance[]>([]);
  const [recentTransfers, setRecentTransfers] = useState<TransferRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load customer accounts and recent transfers from backend
  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [accRes, trfRes] = await Promise.allSettled([
        apiClient.getAccounts(),
        apiClient.listTransfers({ limit: 5 }),
      ]);

      if (accRes.status === 'fulfilled' && accRes.value.data) {
        setAccounts(accRes.value.data);
      }
      if (trfRes.status === 'fulfilled' && trfRes.value.data) {
        setRecentTransfers(trfRes.value.data);
      }
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // Greeting & Date
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const displayName = user?.email ? user.email.split('@')[0] : 'Customer';

  const getTransferStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Settled
          </span>
        );
      case 'PROCESSING':
      case 'INITIATED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            <Clock className="w-3 h-3 text-blue-600 animate-spin" />
            Processing
          </span>
        );
      case 'REJECTED':
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200">
            <XCircle className="w-3 h-3 text-red-600" />
            Failed
          </span>
        );
      case 'REVERSED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
            <RotateCcw className="w-3 h-3 text-purple-600" />
            Reversed
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Session
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight capitalize flex items-center gap-2">
            <span>{getGreeting()}, {displayName}</span>
            <Sparkles className="w-5 h-5 text-amber-500 fill-amber-400" />
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Welcome to your simulated Novara Financial international customer dashboard.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('transfers')}
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4 text-emerald-300" />
            <span>Transfer Funds</span>
          </button>
          <button
            onClick={onOpenNewAccountModal}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-slate-600" />
            <span>Open Account</span>
          </button>
        </div>
      </div>

      {/* Portfolio Summary Card (USD, BRL, XAF segregated) */}
      <PortfolioSummaryCard accounts={accounts} isLoading={isLoading} />

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            title: 'Internal Transfer',
            desc: 'Atomic same-currency transfer',
            icon: ArrowRightLeft,
            color: 'text-emerald-700 bg-emerald-50 border-emerald-100',
            action: () => onNavigate('transfers'),
          },
          {
            title: 'Customer Accounts',
            desc: 'View derived balances',
            icon: Wallet,
            color: 'text-blue-700 bg-blue-50 border-blue-100',
            action: () => onNavigate('accounts'),
          },
          {
            title: 'Journal Postings',
            desc: 'Inspect double-entry logs',
            icon: Receipt,
            color: 'text-purple-700 bg-purple-50 border-purple-100',
            action: () => onNavigate('transactions'),
          },
          {
            title: 'Beneficiaries',
            desc: 'Manage internal recipients',
            icon: Users,
            color: 'text-amber-700 bg-amber-50 border-amber-100',
            action: () => onNavigate('beneficiaries'),
          },
        ].map((qa, i) => {
          const Icon = qa.icon;
          return (
            <button
              key={i}
              onClick={qa.action}
              className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-700/40 hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 border ${qa.color} group-hover:scale-105 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block group-hover:text-emerald-800 transition-colors">
                  {qa.title}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5 block leading-tight">
                  {qa.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Accounts Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Your Accounts</h2>
            <p className="text-xs text-slate-400">Multi-currency digital wallet holdings</p>
          </div>
          <button
            onClick={() => onNavigate('accounts')}
            className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
          >
            <span>View All Accounts ({accounts.length})</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {accounts.length === 0 && !isLoading ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center">
            <p className="text-xs text-slate-500">No accounts provisioned yet.</p>
            <button
              onClick={onOpenNewAccountModal}
              className="mt-3 px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              Provision Currency Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onSelect={onSelectAccount}
                onTransfer={() => onNavigate('transfers')}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Grid: Activity Visualization & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Recent Financial Movements</h3>
                <p className="text-[11px] text-slate-400">Authenticated customer internal transfers</p>
              </div>
              <button
                onClick={() => onNavigate('transactions')}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
              >
                <span>Full Ledger</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentTransfers.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No recent transfer records found. Initiate a transfer to see activity.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="pb-3">Reference / Memo</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentTransfers.map((t) => {
                      const isSender = t.sourceCustomerId === user?.id;
                      const dateStr = new Date(t.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      });

                      return (
                        <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pr-2">
                            <span className="font-bold text-slate-900 block truncate max-w-xs">
                              {t.description || 'Internal Customer Transfer'}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">{t.reference}</span>
                          </td>
                          <td className="py-3 text-slate-500 whitespace-nowrap">{dateStr}</td>
                          <td className="py-3 whitespace-nowrap">
                            <CurrencyDisplay
                              amount={t.amount}
                              currency={t.currency}
                              size="sm"
                              prefixSign={isSender ? '-' : '+'}
                              className={isSender ? 'text-slate-900 font-bold' : 'text-emerald-700 font-bold'}
                            />
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {getTransferStatusBadge(t.status)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Backed by double-entry posted journal lines</span>
            <span className="text-emerald-700 font-semibold cursor-pointer" onClick={() => onNavigate('transfers')}>
              + New Transfer
            </span>
          </div>
        </div>

        {/* Right Col: Activity Visualizer */}
        <div className="flex flex-col gap-4">
          <ActivityChart transfers={recentTransfers} primaryCurrency={accounts[0]?.currency || 'USD'} />

          {/* Customer Security Summary Box */}
          <div className="bg-emerald-950 rounded-2xl p-5 text-white border border-emerald-800 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                Security Posture
              </span>
            </div>
            <p className="text-xs text-emerald-100/80 leading-relaxed mb-3">
              Your customer account is protected by hardware-bound simulated token rotation and strict RBAC isolation.
            </p>
            <div className="flex items-center justify-between text-[11px] text-emerald-300/80 pt-2 border-t border-emerald-800/80">
              <span>MFA Protection:</span>
              <span className="font-bold text-emerald-400">Available in Settings</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

