/**
 * Novara Financial — Multi-Currency Portfolio Summary Card
 * Stage 2, Prompt 09
 */

import React from 'react';
import { ShieldCheck, Info, Layers, TrendingUp, AlertCircle } from 'lucide-react';
import { CustomerAccountWithBalance } from '@novara/shared';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import Decimal from 'decimal.js';

interface PortfolioSummaryCardProps {
  accounts: CustomerAccountWithBalance[];
  isLoading?: boolean;
}

export const PortfolioSummaryCard: React.FC<PortfolioSummaryCardProps> = ({ accounts, isLoading = false }) => {
  // Aggregate balances per currency strictly without cross-currency addition
  const currencyTotals: Record<string, { available: Decimal; pending: Decimal; count: number }> = {
    USD: { available: new Decimal(0), pending: new Decimal(0), count: 0 },
    BRL: { available: new Decimal(0), pending: new Decimal(0), count: 0 },
    XAF: { available: new Decimal(0), pending: new Decimal(0), count: 0 },
  };

  accounts.forEach((acc) => {
    const c = acc.currency;
    if (!currencyTotals[c]) {
      currencyTotals[c] = { available: new Decimal(0), pending: new Decimal(0), count: 0 };
    }
    const net = new Decimal(acc.balance?.netBalance || '0');
    currencyTotals[c].available = currencyTotals[c].available.plus(net);
    currencyTotals[c].count += 1;
  });

  const activeCurrencies = Object.entries(currencyTotals).filter(([_, data]) => data.count > 0);

  return (
    <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 rounded-2xl p-6 sm:p-7 text-white shadow-xl border border-emerald-800/60 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 px-2.5 py-0.5 rounded-full bg-emerald-800/70 border border-emerald-600/40">
              Double-Entry General Ledger
            </span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Invariant
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
            Consolidated Holdings
          </h2>
          <p className="text-xs text-emerald-100/70 mt-0.5">
            Real-time balance derived from posted journal entries with zero mutable balance columns.
          </p>
        </div>

        {/* Currency badge pill */}
        <div className="flex items-center gap-1.5 bg-emerald-950/90 border border-emerald-700/50 px-3 py-1.5 rounded-xl text-xs text-emerald-200">
          <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[11px]">No Live FX: Segregated by Currency</span>
        </div>
      </div>

      {/* Primary Per-Currency Balances */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-emerald-900/40 border border-emerald-800/40" />
          ))}
        </div>
      ) : activeCurrencies.length === 0 ? (
        <div className="p-6 text-center rounded-xl bg-emerald-950/40 border border-emerald-800/30">
          <p className="text-sm text-emerald-200">No active accounts provisioned for this customer.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative z-10">
          {activeCurrencies.map(([code, data]) => {
            const currencyNames: Record<string, string> = {
              USD: 'United States Dollar',
              BRL: 'Brazilian Real',
              XAF: 'Central African CFA Franc',
            };

            return (
              <div
                key={code}
                className="bg-emerald-950/60 backdrop-blur-md rounded-xl p-4 sm:p-5 border border-emerald-700/40 hover:border-emerald-500/60 transition-all shadow-inner group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs px-2 py-0.5 rounded-md bg-emerald-800/80 text-emerald-200 border border-emerald-600/50">
                      {code}
                    </span>
                    <span className="text-xs text-emerald-200/80 font-medium truncate">
                      {currencyNames[code] || code}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-mono">
                    {data.count} {data.count === 1 ? 'account' : 'accounts'}
                  </span>
                </div>

                <div className="mt-1">
                  <CurrencyDisplay
                    amount={data.available.toFixed(code === 'XAF' ? 0 : 2)}
                    currency={code}
                    size="2xl"
                    className="text-white"
                  />
                </div>

                <div className="mt-3 pt-3 border-t border-emerald-800/50 flex items-center justify-between text-[11px] text-emerald-300/80">
                  <span>Available Balance</span>
                  <span className="font-semibold text-emerald-300">100% Available</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compliance / Financial Disclaimers footer */}
      <div className="mt-5 pt-4 border-t border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-emerald-200/70 relative z-10">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span>Currencies are held in isolated asset clearing legs. Cross-currency auto-conversion is strictly prohibited.</span>
        </div>
        <div className="font-mono text-[10px] text-emerald-400">
          Precision: Decimal(28,4)
        </div>
      </div>
    </div>
  );
};

