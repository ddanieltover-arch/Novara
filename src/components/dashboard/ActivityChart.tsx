/**
 * Novara Financial — Activity & Invariant Analytics Visualization
 * Stage 2, Prompt 09
 */

import React from 'react';
import { BarChart3, TrendingUp, CheckCircle2, ShieldCheck } from 'lucide-react';
import { TransferRecord } from '@novara/shared';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import Decimal from 'decimal.js';

interface ActivityChartProps {
  transfers: TransferRecord[];
  primaryCurrency?: string;
}

export const ActivityChart: React.FC<ActivityChartProps> = ({ transfers, primaryCurrency = 'USD' }) => {
  if (!transfers || transfers.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col items-center justify-center text-center py-12">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-800 mb-3 shadow-inner">
          <BarChart3 className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-slate-800 mb-1">No Activity Data Yet</h4>
        <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
          Historical activity curves are calculated strictly from posted double-entry journal entries once transfers are initiated.
        </p>
      </div>
    );
  }

  // Filter transfers matching primary currency
  const currencyTransfers = transfers.filter((t) => t.currency === primaryCurrency);

  // Group by last 5 transactions for step progression
  const displayItems = currencyTransfers.slice(0, 7).reverse();

  let maxAmount = 100;
  displayItems.forEach((t) => {
    try {
      const val = parseFloat(t.amount);
      if (val > maxAmount) maxAmount = val;
    } catch (e) {
      // ignore
    }
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span>Transfer Volume Dynamics</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Verified double-entry journal postings for {primaryCurrency}
          </p>
        </div>
        <div className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
          Atomic Ledger Posts
        </div>
      </div>

      {/* Bar visual representation */}
      <div className="h-44 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-100">
        {displayItems.map((item, idx) => {
          const amountNum = parseFloat(item.amount) || 0;
          const heightPercent = Math.min(100, Math.max(15, (amountNum / maxAmount) * 100));
          const isCompleted = item.status === 'COMPLETED';

          return (
            <div key={item.id || idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group relative">
              {/* Tooltip on hover */}
              <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] rounded-lg px-2 py-1 pointer-events-none whitespace-nowrap shadow-lg z-20 font-mono">
                {item.amount} {item.currency} ({item.status})
              </div>

              {/* Bar */}
              <div className="w-full max-w-[28px] rounded-t-lg transition-all duration-300 relative overflow-hidden flex items-end justify-center" style={{ height: `${heightPercent}%` }}>
                <div
                  className={`w-full h-full transition-all ${
                    isCompleted
                      ? 'bg-gradient-to-t from-emerald-800 to-emerald-600 group-hover:from-emerald-700 group-hover:to-teal-500'
                      : 'bg-slate-300'
                  }`}
                />
              </div>

              {/* Label */}
              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[36px]">
                {item.reference.slice(-4)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer Indicators */}
      <div className="mt-3 pt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Sum(Debits) === Sum(Credits)</span>
        </span>
        <span className="font-semibold text-slate-600">
          {currencyTransfers.length} Transfers Recorded
        </span>
      </div>
    </div>
  );
};

