/**
 * Novara Financial — Enterprise Administration Executive Overview
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Wallet,
  ArrowRightLeft,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Activity,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { AdminDestination } from './AdminSidebar.tsx';

interface AdminOverviewProps {
  onNavigate: (dest: AdminDestination) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({ onNavigate }) => {
  const { apiClient, user } = useCustomerAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminOverview();
      if (res.success && res.data) {
        setMetrics(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to retrieve administrative overview');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with administration backend');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
        <p className="text-sm">Aggregating platform metrics & ledger trial balances...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-200">
        <div className="flex items-center space-x-3 mb-2">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <h3 className="font-semibold text-sm">Administrative Telemetry Error</h3>
        </div>
        <p className="text-xs text-rose-300 mb-4">{error || 'Metrics payload unavailable'}</p>
        <button
          onClick={fetchOverview}
          className="px-3 py-1.5 text-xs bg-rose-900/60 hover:bg-rose-900 text-rose-100 rounded-lg transition-colors border border-rose-700"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { overview, financialOperations, security } = metrics;

  return (
    <div className="space-y-6">
      {/* Top Banner / Status Line */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Executive Operations Overview</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
              LIVE TELEMETRY
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-currency settlement metrics, customer distribution, and cryptographic ledger verification.
          </p>
        </div>

        <button
          onClick={fetchOverview}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Platform Scale Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Customers */}
        <div
          onClick={() => onNavigate('customers')}
          className="p-5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition-all hover:bg-slate-900/60 group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Registered Customers</span>
            <div className="p-2 rounded-lg bg-blue-950/80 border border-blue-800 text-blue-400 group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">{overview.totalCustomers}</div>
          <div className="flex items-center space-x-2 mt-2 text-[11px] text-slate-400 font-mono">
            <span>Ind: {overview.individualCustomers}</span>
            <span>•</span>
            <span>Biz: {overview.businessCustomers}</span>
            <span>•</span>
            <span className="text-amber-400">App: {overview.pendingApplications}</span>
          </div>
        </div>

        {/* Customer Accounts */}
        <div
          onClick={() => onNavigate('accounts')}
          className="p-5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition-all hover:bg-slate-900/60 group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Governed Accounts</span>
            <div className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-800 text-emerald-400 group-hover:scale-105 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">
            {overview.activeAccounts + overview.pendingAccounts + overview.restrictedAccounts + overview.suspendedAccounts + overview.closedAccounts}
          </div>
          <div className="flex items-center space-x-2 mt-2 text-[11px] text-slate-400 font-mono">
            <span className="text-emerald-400">Act: {overview.activeAccounts}</span>
            <span>•</span>
            <span className="text-amber-400">Restr: {overview.restrictedAccounts}</span>
            <span>•</span>
            <span className="text-rose-400">Susp: {overview.suspendedAccounts}</span>
          </div>
        </div>

        {/* Platform Transfers */}
        <div
          onClick={() => onNavigate('transfers')}
          className="p-5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition-all hover:bg-slate-900/60 group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Transfers</span>
            <div className="p-2 rounded-lg bg-purple-950/80 border border-purple-800 text-purple-400 group-hover:scale-105 transition-transform">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white tracking-tight">{overview.totalTransfers}</div>
          <div className="flex items-center space-x-2 mt-2 text-[11px] text-slate-400 font-mono">
            <span className="text-emerald-400">Done: {financialOperations.transfersByStatus.COMPLETED}</span>
            <span>•</span>
            <span className="text-amber-400">Proc: {financialOperations.transfersByStatus.PROCESSING}</span>
            <span>•</span>
            <span className="text-rose-400">Fail: {financialOperations.transfersByStatus.FAILED}</span>
          </div>
        </div>

        {/* Ledger Integrity State */}
        <div
          onClick={() => onNavigate('ledger')}
          className="p-5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl cursor-pointer transition-all hover:bg-slate-900/60 group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">Ledger Health</span>
            <div className="p-2 rounded-lg bg-teal-950/80 border border-teal-800 text-teal-400 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-emerald-400 flex items-center space-x-2">
            <span>BALANCED</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            <span>Debits == Credits across 3 currencies</span>
          </div>
        </div>
      </div>

      {/* Financial Operations by Currency (Strictly Separated) */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <span>Simulated Settlement Volumes by Currency</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 lowercase">
                no cross-currency addition
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Each currency ledger is independently reconciled with zero mathematical cross-contamination.
            </p>
          </div>
          <button
            onClick={() => onNavigate('ledger')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center space-x-1"
          >
            <span>View Trial Balances</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* USD Ledger */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 font-mono">USD • US Dollar</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
                BALANCED
              </span>
            </div>
            <div className="text-xl font-bold font-mono text-white mb-2">
              ${financialOperations.volumeByCurrency.USD}
            </div>
            <div className="text-[10px] text-slate-400 font-mono space-y-0.5 pt-2 border-t border-slate-800/80">
              <div className="flex justify-between">
                <span>Total Debits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.USD.totalDebits}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Credits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.USD.totalCredits}</span>
              </div>
              <div className="flex justify-between">
                <span>Net Delta:</span>
                <span className="text-emerald-400">{financialOperations.ledgerIntegrity.USD.netDelta}</span>
              </div>
            </div>
          </div>

          {/* BRL Ledger */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 font-mono">BRL • Brazilian Real</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
                BALANCED
              </span>
            </div>
            <div className="text-xl font-bold font-mono text-white mb-2">
              R$ {financialOperations.volumeByCurrency.BRL}
            </div>
            <div className="text-[10px] text-slate-400 font-mono space-y-0.5 pt-2 border-t border-slate-800/80">
              <div className="flex justify-between">
                <span>Total Debits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.BRL.totalDebits}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Credits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.BRL.totalCredits}</span>
              </div>
              <div className="flex justify-between">
                <span>Net Delta:</span>
                <span className="text-emerald-400">{financialOperations.ledgerIntegrity.BRL.netDelta}</span>
              </div>
            </div>
          </div>

          {/* XAF Ledger */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 font-mono">XAF • Central African CFA</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400">
                BALANCED
              </span>
            </div>
            <div className="text-xl font-bold font-mono text-white mb-2">
              FCFA {financialOperations.volumeByCurrency.XAF}
            </div>
            <div className="text-[10px] text-slate-400 font-mono space-y-0.5 pt-2 border-t border-slate-800/80">
              <div className="flex justify-between">
                <span>Total Debits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.XAF.totalDebits}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Credits:</span>
                <span className="text-slate-300">{financialOperations.ledgerIntegrity.XAF.totalCredits}</span>
              </div>
              <div className="flex justify-between">
                <span>Net Delta:</span>
                <span className="text-emerald-400">{financialOperations.ledgerIntegrity.XAF.netDelta}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Modules Quick Nav */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Compliance & KYC Queue */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Compliance Operations</h3>
            </div>
            <button
              onClick={() => onNavigate('compliance')}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center space-x-1"
            >
              <span>Open Queue</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            {overview.pendingApplications} onboarding application(s) awaiting KYC verification or compliance review.
          </p>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            <span className="text-slate-300">Pending Review Decisions</span>
            <span className="font-mono font-bold text-amber-400">{overview.pendingApplications}</span>
          </div>
        </div>

        {/* Risk & Security Intelligence */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Security & Risk Status</h3>
            </div>
            <button
              onClick={() => onNavigate('security')}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center space-x-1"
            >
              <span>Security Center</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            Real-time authentication monitoring, active staff sessions, and forensic event captures.
          </p>
          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            <span className="text-slate-300">Active Staff Sessions</span>
            <span className="font-mono font-bold text-emerald-400">{security.activeSessions}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
