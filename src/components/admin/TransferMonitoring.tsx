/**
 * Novara Financial — Enterprise Transfer & Transaction Monitoring
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Eye,
  RefreshCw,
  X,
  FileText,
  DollarSign,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { TransferRecord, TransferStatus } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const TransferMonitoring: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');

  // Inspection modal
  const [selectedTransfer, setSelectedTransfer] = useState<TransferRecord | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [statusHistory, setStatusHistory] = useState<any[]>([]);

  const fetchTransfers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.listTransfers({
        status: statusFilter !== 'ALL' ? (statusFilter as TransferStatus) : undefined,
        currency: currencyFilter !== 'ALL' ? currencyFilter : undefined,
        limit: 100,
      });

      if (res.success && res.data) {
        setTransfers(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list platform transfers');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with transfer service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [statusFilter, currencyFilter, user]);

  const handleInspectTransfer = async (t: TransferRecord) => {
    setSelectedTransfer(t);
    setHistoryLoading(true);
    setStatusHistory([]);
    try {
      const res = await apiClient.getTransferHistory(t.id);
      if (res.success && res.data) {
        setStatusHistory(res.data.statusHistory || []);
      }
    } catch {
      // Ignored
    } finally {
      setHistoryLoading(false);
    }
  };

  const getStatusBadge = (status: TransferStatus) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'PROCESSING':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      case 'INITIATED':
        return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'FAILED':
        return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'REJECTED':
        return 'bg-slate-900 text-slate-400 border-slate-700';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  const filteredTransfers = transfers.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      t.reference.toLowerCase().includes(q) ||
      t.idempotencyKey.toLowerCase().includes(q) ||
      t.sourceAccountNumber.toLowerCase().includes(q) ||
      t.destinationAccountNumber.toLowerCase().includes(q) ||
      t.sourceCustomerId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Transfer & Transaction Monitoring</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {transfers.length} CAPTURED
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time surveillance of inter-customer settlement, state machine transitions, and double-entry postings.
          </p>
        </div>

        <button
          onClick={fetchTransfers}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Toolbar / Filters */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by reference, idempotency key, account number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-600 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-3">
          {/* Status Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-600"
            >
              <option value="ALL">All Statuses</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="INITIATED">INITIATED</option>
              <option value="FAILED">FAILED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>

          {/* Currency Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Currency:</span>
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-600"
            >
              <option value="ALL">All Currencies</option>
              <option value="USD">USD</option>
              <option value="BRL">BRL</option>
              <option value="XAF">XAF</option>
            </select>
          </div>

          <button
            onClick={fetchTransfers}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Transfers Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-purple-500 mb-2" />
          <span className="text-xs">Streaming platform transactions...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : filteredTransfers.length === 0 ? (
        <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400">
          <ArrowRightLeft className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No Transfers Found</div>
          <div className="text-xs text-slate-500 mt-1">No transaction records match the current filter selection.</div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Route</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Ledger Journal</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4 text-right">Audit Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {filteredTransfers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">{t.reference}</div>
                      <div className="text-[10px] text-slate-500">Key: {t.idempotencyKey.substring(0, 16)}...</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-200">
                        {t.currency === 'USD' ? '$' : t.currency === 'BRL' ? 'R$ ' : 'FCFA '}
                        {t.amount}
                      </div>
                      <div className="text-[10px] text-slate-500">{t.currency}</div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px]">
                      <div className="flex items-center space-x-1.5 text-slate-300">
                        <span>{t.sourceAccountNumber}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span>{t.destinationAccountNumber}</span>
                      </div>
                      <div className="text-[9px] text-slate-500">
                        Src: {t.sourceCustomerId} • Dst: {t.destinationCustomerId}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          t.status,
                        )}`}
                      >
                        {t.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-[11px]">
                      {t.journalEntryId ? (
                        <span className="text-emerald-400 font-medium">#{t.journalEntryId.substring(0, 12)}</span>
                      ) : (
                        <span className="text-slate-600 italic">None</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(t.createdAt).toLocaleDateString()} {new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>

                    <td className="py-3.5 px-4 text-right font-sans">
                      <button
                        onClick={() => handleInspectTransfer(t)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-700 text-xs inline-flex items-center space-x-1 transition-colors"
                      >
                        <Eye className="w-3 h-3 text-purple-400" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transfer State Machine Inspection Drawer */}
      {selectedTransfer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                  <span>Transfer Lifecycle Telemetry</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-purple-400">
                    {selectedTransfer.reference}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Idempotency Key: {selectedTransfer.idempotencyKey}</p>
              </div>

              <button
                onClick={() => setSelectedTransfer(null)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Core Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase">Settlement Amount</div>
                <div className="text-base font-bold text-white mt-1">
                  {selectedTransfer.amount} {selectedTransfer.currency}
                </div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase">State Machine Result</div>
                <div className="text-base font-bold text-emerald-400 mt-1">{selectedTransfer.status}</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase">Source Customer</div>
                <div className="text-slate-200 mt-1 truncate">{selectedTransfer.sourceCustomerId}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{selectedTransfer.sourceAccountNumber}</div>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div className="text-[10px] text-slate-500 uppercase">Destination Customer</div>
                <div className="text-slate-200 mt-1 truncate">{selectedTransfer.destinationCustomerId}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{selectedTransfer.destinationAccountNumber}</div>
              </div>
            </div>

            {/* General Ledger Journal Link */}
            <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-xs font-mono">
              <div className="text-[10px] text-slate-500 uppercase mb-1">Double-Entry Journal Entry</div>
              {selectedTransfer.journalEntryId ? (
                <div className="text-emerald-400 font-bold flex items-center space-x-2">
                  <span>Entry ID: {selectedTransfer.journalEntryId}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800">
                    POSTED
                  </span>
                </div>
              ) : (
                <div className="text-slate-500 italic">No ledger entry posted for this failed or pending attempt.</div>
              )}
            </div>

            {/* Status History Timeline */}
            <div>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono mb-3 flex items-center space-x-2">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                <span>State Transition Audit Trail</span>
              </h4>

              {historyLoading ? (
                <div className="p-6 text-center text-slate-500 text-xs">
                  <RefreshCw className="w-4 h-4 animate-spin text-purple-500 mx-auto mb-1" />
                  Loading transition timestamps...
                </div>
              ) : statusHistory.length === 0 ? (
                <div className="p-4 bg-slate-900/40 border border-slate-800/80 rounded-lg text-xs text-slate-500">
                  Initial state: {selectedTransfer.status} recorded at {selectedTransfer.createdAt}
                </div>
              ) : (
                <div className="space-y-2 font-mono text-xs">
                  {statusHistory.map((h, idx) => (
                    <div
                      key={h.id || idx}
                      className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-slate-400">{h.fromStatus || 'NULL'}</span>
                          <ArrowRight className="w-3 h-3 text-slate-600" />
                          <span className="font-bold text-purple-400">{h.toStatus}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Reason: {h.reason || 'Normal state progression'}
                        </div>
                      </div>
                      <div className="text-right text-[10px] text-slate-400">
                        <div>{new Date(h.changedAt).toLocaleTimeString()}</div>
                        <div className="text-slate-500">By: {h.changedBy}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedTransfer(null)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
