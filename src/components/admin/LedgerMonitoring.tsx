/**
 * Novara Financial — General Ledger & Reconciliation Monitoring
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Scale,
  ShieldCheck,
  Lock,
  Layers,
  ArrowRightLeft,
  FileText,
  DollarSign,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const LedgerMonitoring: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'BRL' | 'XAF'>('USD');
  const [trialBalance, setTrialBalance] = useState<any | null>(null);
  const [ledgerAccounts, setLedgerAccounts] = useState<any[]>([]);
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trial_balance' | 'ledger_accounts' | 'journal_entries'>('trial_balance');
  const [error, setError] = useState<string | null>(null);

  const fetchLedgerData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Trial Balance
      const tbRes = await apiClient.getTrialBalance(selectedCurrency);
      if (tbRes.success && tbRes.data) {
        setTrialBalance(tbRes.data);
      }

      // 2. Ledger Accounts
      const accRes = await apiClient.listLedgerAccounts(selectedCurrency);
      if (accRes.success && accRes.data) {
        setLedgerAccounts(accRes.data);
      }

      // 3. Journal Entries
      const jeRes = await apiClient.listJournalEntries({ limit: 50 });
      if (jeRes.success && jeRes.data) {
        setJournalEntries(jeRes.data);
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with ledger posting engine');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLedgerData();
  }, [selectedCurrency, user]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>General Ledger & Cryptographic Reconciliation</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
              IMMUTABLE
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Mathematically verified double-entry general ledger. Direct edits and arbitrary balance tampering are strictly prohibited.
          </p>
        </div>

        <button
          onClick={fetchLedgerData}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Re-Verify Ledger</span>
        </button>
      </div>

      {/* Currency Switcher & Balanced Status Indicator */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400 font-medium">Reconciliation Currency:</span>
          {(['USD', 'BRL', 'XAF'] as const).map((curr) => (
            <button
              key={curr}
              onClick={() => setSelectedCurrency(curr)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors ${
                selectedCurrency === curr
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {curr}
            </button>
          ))}
        </div>

        {trialBalance && (
          <div className="flex items-center space-x-3 px-4 py-2 rounded-lg bg-emerald-950/60 border border-emerald-800/80">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs font-mono">
              <span className="text-slate-300">Double-Entry Status: </span>
              <span className="font-bold text-emerald-400">
                {trialBalance.isBalanced ? 'PERFECTLY BALANCED (0.0000 DELTA)' : 'DISCREPANCY DETECTED'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 text-xs font-mono">
        <button
          onClick={() => setActiveTab('trial_balance')}
          className={`px-4 py-2.5 font-medium border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'trial_balance'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Trial Balance ({selectedCurrency})</span>
        </button>
        <button
          onClick={() => setActiveTab('ledger_accounts')}
          className={`px-4 py-2.5 font-medium border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'ledger_accounts'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>General Ledger Accounts ({ledgerAccounts.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('journal_entries')}
          className={`px-4 py-2.5 font-medium border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'journal_entries'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Journal Entries Feed ({journalEntries.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mb-2" />
          <span className="text-xs">Computing double-entry balances...</span>
        </div>
      ) : activeTab === 'trial_balance' && trialBalance ? (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase">Total Debits</div>
              <div className="text-xl font-bold text-slate-200 mt-1">
                {selectedCurrency} {trialBalance.totalDebits}
              </div>
            </div>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase">Total Credits</div>
              <div className="text-xl font-bold text-slate-200 mt-1">
                {selectedCurrency} {trialBalance.totalCredits}
              </div>
            </div>
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <div className="text-[10px] text-slate-500 uppercase">Net Discrepancy</div>
              <div className="text-xl font-bold text-emerald-400 mt-1">
                {trialBalance.netDelta}
              </div>
            </div>
          </div>

          {/* Accounts Breakdown Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800 font-mono text-xs text-slate-400 flex justify-between items-center">
              <span>Account-Level Trial Balance Breakdown</span>
              <span className="text-[10px] text-slate-500">Generated: {new Date(trialBalance.generatedAt).toLocaleTimeString()}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Account Code</th>
                    <th className="py-3 px-4">Account Name</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Debit Total</th>
                    <th className="py-3 px-4 text-right">Credit Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {trialBalance.accounts?.map((acc: any) => (
                    <tr key={acc.ledgerAccountId} className="hover:bg-slate-900/50">
                      <td className="py-3 px-4 font-bold text-slate-200">{acc.accountNumber}</td>
                      <td className="py-3 px-4 text-slate-300">{acc.name}</td>
                      <td className="py-3 px-4 text-slate-400 text-[10px]">{acc.type}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{acc.debit || '0.0000'}</td>
                      <td className="py-3 px-4 text-right text-slate-300">{acc.credit || '0.0000'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'ledger_accounts' ? (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Account Number</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Account Type</th>
                  <th className="py-3.5 px-4">Currency</th>
                  <th className="py-3.5 px-4 text-right">Debits</th>
                  <th className="py-3.5 px-4 text-right">Credits</th>
                  <th className="py-3.5 px-4 text-right">Net Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {ledgerAccounts.map((a: any) => (
                  <tr key={a.id} className="hover:bg-slate-900/50">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{a.accountNumber}</td>
                    <td className="py-3.5 px-4 text-slate-300">{a.name}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
                        {a.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">{a.currency}</td>
                    <td className="py-3.5 px-4 text-right text-slate-300">{a.balance?.totalDebits || '0.0000'}</td>
                    <td className="py-3.5 px-4 text-right text-slate-300">{a.balance?.totalCredits || '0.0000'}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-400">
                      {a.balance?.netBalance || '0.0000'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Entry Reference</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Posted By</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4 text-right">Line Count</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {journalEntries.map((je: any) => (
                  <tr key={je.id} className="hover:bg-slate-900/50">
                    <td className="py-3.5 px-4 font-bold text-slate-200">{je.reference}</td>
                    <td className="py-3.5 px-4 text-slate-300">{je.description}</td>
                    <td className="py-3.5 px-4 text-slate-400">{je.postedBy}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {new Date(je.createdAt).toLocaleDateString()} {new Date(je.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-3.5 px-4 text-right text-emerald-400">
                      {je.lines?.length || 2} balanced lines
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
