/**
 * Novara Financial — Customer Transactions & Ledger View
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Download,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { TransferRecord } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import { TransactionDetailsModal } from './TransactionDetailsModal.tsx';
import { EmptyState } from '../common/EmptyState.tsx';

export const TransactionsView: React.FC = () => {
  const { user, apiClient } = useCustomerAuth();
  const [transactions, setTransactions] = useState<TransferRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTx, setSelectedTx] = useState<TransferRecord | null>(null);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.listTransfers({ limit: 100 });
      if (res.data) {
        setTransactions(res.data);
      }
    } catch (err) {
      console.warn('Failed to load customer transactions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [user]);

  // Filter transactions
  const filtered = transactions.filter((t) => {
    if (currencyFilter !== 'ALL' && t.currency !== currencyFilter) return false;
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchRef = t.reference.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchSrc = t.sourceAccountNumber?.toLowerCase().includes(q);
      const matchDst = t.destinationAccountNumber?.toLowerCase().includes(q);
      if (!matchRef && !matchDesc && !matchSrc && !matchDst) return false;
    }
    return true;
  });

  // Export transactions to simulated CSV
  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ['Reference', 'Date', 'Type', 'Source Account', 'Destination Account', 'Amount', 'Currency', 'Status', 'Memo'];
    const rows = filtered.map((t) => [
      t.reference,
      new Date(t.createdAt).toISOString(),
      'INTERNAL_TRANSFER',
      t.sourceAccountNumber,
      t.destinationAccountNumber,
      t.amount,
      t.currency,
      t.status,
      `"${t.description || ''}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `novara-transactions-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
              Double-Entry General Ledger
            </span>
            <span className="text-xs text-slate-400">• Immutable Journal Records</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Transaction Activity & Ledger History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Every movement is an immutable double-entry journal entry sealed in PostgreSQL 16.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Download className="w-4 h-4 text-slate-600" />
          <span>Export Activity (CSV)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by reference, account, or memo..."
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
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-xl px-3 py-2 outline-hidden cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Settled / Completed</option>
            <option value="PROCESSING">Processing</option>
            <option value="REJECTED">Failed / Rejected</option>
            <option value="REVERSED">Reversed</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-slate-400">Loading ledger activity...</div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No Transactions Found"
            description={
              searchQuery || currencyFilter !== 'ALL' || statusFilter !== 'ALL'
                ? 'No transactions match your search and filter criteria.'
                : 'You have not initiated any transfers yet.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="pb-3.5 pl-2">Reference</th>
                  <th className="pb-3.5">Date & Time</th>
                  <th className="pb-3.5">Routing</th>
                  <th className="pb-3.5">Description / Memo</th>
                  <th className="pb-3.5">Amount</th>
                  <th className="pb-3.5 text-center">Status</th>
                  <th className="pb-3.5 text-right pr-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => {
                  const isSender = t.sourceCustomerId === user?.id;
                  const dateStr = new Date(t.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                  const timeStr = new Date(t.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedTx(t)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 pl-2 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {t.reference}
                      </td>
                      <td className="py-3.5 text-slate-500 whitespace-nowrap">
                        <div>{dateStr}</div>
                        <div className="text-[10px] text-slate-400">{timeStr}</div>
                      </td>
                      <td className="py-3.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        <span>{t.sourceAccountNumber.slice(-6)}</span>
                        <span className="text-slate-400 mx-1">→</span>
                        <span>{t.destinationAccountNumber.slice(-6)}</span>
                      </td>
                      <td className="py-3.5 text-slate-800 max-w-xs truncate">
                        {t.description || 'Simulated Customer Transfer'}
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        <CurrencyDisplay
                          amount={t.amount}
                          currency={t.currency}
                          size="sm"
                          prefixSign={isSender ? '-' : '+'}
                          className={isSender ? 'text-slate-900 font-bold' : 'text-emerald-700 font-bold'}
                          showCode
                        />
                      </td>
                      <td className="py-3.5 text-center whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTx(t);
                          }}
                          className="text-xs font-semibold text-slate-400 group-hover:text-emerald-800 inline-flex items-center gap-1 transition-colors"
                        >
                          <span>Details</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details Inspector Modal */}
      <TransactionDetailsModal transaction={selectedTx} onClose={() => setSelectedTx(null)} />
    </div>
  );
};

