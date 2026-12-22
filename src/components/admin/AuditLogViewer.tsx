/**
 * Novara Financial — Immutable Forensic Audit Log Viewer
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  FileSearch,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  RefreshCw,
  Clock,
  Shield,
  Layers,
  FileText,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const AuditLogViewer: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [actorFilter, setActorFilter] = useState('');

  const fetchLogs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminAuditLogs({
        source: sourceFilter !== 'ALL' ? sourceFilter : undefined,
        action: search || undefined,
        actor: actorFilter || undefined,
        limit: 100,
      });

      if (res.success && res.data) {
        setLogs(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list forensic audit records');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with forensic audit log service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [sourceFilter, user]);

  const getSourceBadge = (source: string) => {
    switch (source) {
      case 'ACCOUNT':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'TRANSFER':
        return 'bg-purple-950 text-purple-400 border-purple-800';
      case 'SECURITY':
        return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'LEDGER':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Forensic Audit Log Trail</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center space-x-1">
              <Lock className="w-2.5 h-2.5" />
              <span>APPEND-ONLY • IMMUTABLE</span>
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tamper-evident audit telemetry aggregated across account mutations, transfer workflows, authentication events, and ledger postings.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Audit Feed</span>
        </button>
      </div>

      {/* Immutability Notice Banner */}
      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center space-x-3 text-xs text-slate-400 font-mono">
        <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
        <div>
          <span className="font-bold text-slate-300">Statutory Compliance Invariant: </span>
          <span>
            Forensic audit logs are strictly append-only. No administrative role (including SUPER_ADMIN) possesses modification or deletion authority over audit history.
          </span>
        </div>
      </div>

      {/* Toolbar / Search Filters */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search action keyword (e.g. RESTRICT, TRANSFER, LOGIN)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchLogs()}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-600 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-3">
          {/* Source Domain Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Domain:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="ALL">All Domains</option>
              <option value="ACCOUNT">ACCOUNT</option>
              <option value="TRANSFER">TRANSFER</option>
              <option value="SECURITY">SECURITY</option>
              <option value="LEDGER">LEDGER</option>
            </select>
          </div>

          <button
            onClick={fetchLogs}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-colors"
          >
            Apply Query
          </button>
        </div>
      </div>

      {/* Logs Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mb-2" />
          <span className="text-xs">Querying multi-source audit records...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : logs.length === 0 ? (
        <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400">
          <FileSearch className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No Audit Events Found</div>
          <div className="text-xs text-slate-500 mt-1">No log entries matched your filter parameters.</div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Log ID</th>
                  <th className="py-3.5 px-4">Domain</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Actor</th>
                  <th className="py-3.5 px-4">Target Resource / Details</th>
                  <th className="py-3.5 px-4 text-right">Timestamp (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4 text-slate-500 text-[10px]">{log.id}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${getSourceBadge(
                          log.source,
                        )}`}
                      >
                        {log.source}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-200">{log.action}</td>

                    <td className="py-3.5 px-4 text-slate-300">{log.actorId}</td>

                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">
                      <div>{log.resource}</div>
                      {log.reason && (
                        <div className="text-[10px] text-amber-400/90 italic">Reason: {log.reason}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right text-slate-400 text-[11px]">
                      {new Date(log.timestamp).toISOString()}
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
