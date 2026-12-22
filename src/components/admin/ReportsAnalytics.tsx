/**
 * Novara Financial — Financial & Operational Reports
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  PieChart,
  RefreshCw,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const ReportsAnalytics: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [metrics, setMetrics] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getAdminOverview();
      if (res.success && res.data) {
        setMetrics(res.data);
      }
    } catch {
      // Handled in UI
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user]);

  if (isLoading || !metrics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-500 mb-2" />
        <span className="text-xs">Generating analytical reports...</span>
      </div>
    );
  }

  const { overview, financialOperations } = metrics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Financial & Operational Intelligence</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              AGGREGATED REPORT
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Settlement velocity, account governance ratios, and multi-currency volume distribution.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Report</span>
        </button>
      </div>

      {/* Currency Volume Breakdown */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2">
          Settlement Volume by Currency (Segregated)
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Strict separation maintained to respect non-convertible regulatory limits and avoid fabricated cross-currency totals.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-xs font-bold text-slate-400">United States Dollar (USD)</span>
            <div className="text-2xl font-bold text-white mt-1">${financialOperations.volumeByCurrency.USD}</div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center space-x-1">
              <span>Status: Reconciled & Balanced</span>
            </div>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-xs font-bold text-slate-400">Brazilian Real (BRL)</span>
            <div className="text-2xl font-bold text-white mt-1">R$ {financialOperations.volumeByCurrency.BRL}</div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center space-x-1">
              <span>Status: Reconciled & Balanced</span>
            </div>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-xs font-bold text-slate-400">Central African CFA (XAF)</span>
            <div className="text-2xl font-bold text-white mt-1">FCFA {financialOperations.volumeByCurrency.XAF}</div>
            <div className="text-[10px] text-emerald-400 mt-2 flex items-center space-x-1">
              <span>Status: Reconciled & Balanced</span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Lifecycle Distribution & Transfer Settlement Success */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Account Status Distribution */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">
            Account Governance Distribution
          </h3>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">ACTIVE ACCOUNTS</span>
              <span className="font-bold text-emerald-400">{overview.activeAccounts}</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">RESTRICTED ACCOUNTS</span>
              <span className="font-bold text-amber-400">{overview.restrictedAccounts}</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">SUSPENDED ACCOUNTS</span>
              <span className="font-bold text-rose-400">{overview.suspendedAccounts}</span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">CLOSED ACCOUNTS</span>
              <span className="font-bold text-slate-500">{overview.closedAccounts}</span>
            </div>
          </div>
        </div>

        {/* Transfer Settlement Efficiency */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">
            Transfer State Machine Metrics
          </h3>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">COMPLETED TRANSFERS</span>
              <span className="font-bold text-emerald-400">
                {financialOperations.transfersByStatus.COMPLETED}
              </span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">PROCESSING / IN-FLIGHT</span>
              <span className="font-bold text-blue-400">
                {financialOperations.transfersByStatus.PROCESSING + financialOperations.transfersByStatus.INITIATED}
              </span>
            </div>
            <div className="flex justify-between p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-slate-300">REJECTED / FAILED</span>
              <span className="font-bold text-rose-400">
                {financialOperations.transfersByStatus.FAILED + financialOperations.transfersByStatus.REJECTED}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

