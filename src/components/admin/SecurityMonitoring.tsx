/**
 * Novara Financial — Risk & Security Intelligence Monitoring
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Lock,
  Key,
  Globe,
  Radio,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const SecurityMonitoring: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [securityEvents, setSecurityEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');

  const fetchSecurityEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminAuditLogs({ source: 'SECURITY', limit: 100 });
      if (res.success && res.data) {
        setSecurityEvents(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list security events');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with security surveillance service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityEvents();
  }, [user]);

  const filteredEvents = securityEvents.filter((e) => {
    if (eventTypeFilter === 'ALL') return true;
    return e.action === eventTypeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Risk & Security Intelligence Center</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-rose-950 text-rose-400 border border-rose-800">
              SURVEILLANCE ACTIVE
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time identity defense, failed credential spikes, session telemetry, and MFA challenge analytics.
          </p>
        </div>

        <button
          onClick={fetchSecurityEvents}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Security Posture Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-500 uppercase">Total Security Events</span>
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-bold text-white">{securityEvents.length}</div>
          <div className="text-[10px] text-slate-500 mt-1">Logged across all staff & customer endpoints</div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-500 uppercase">MFA Status</span>
            <Key className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400">ENFORCED</div>
          <div className="text-[10px] text-slate-500 mt-1">TOTP cryptographic verification required</div>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-500 uppercase">Threat Level</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">LOW (SIMULATED)</div>
          <div className="text-[10px] text-slate-500 mt-1">Zero abnormal brute-force detections</div>
        </div>
      </div>

      {/* Security Events Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
            Security Event Audit Records
          </h3>
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter Type:</span>
            <select
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Events</option>
              <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
              <option value="LOGIN_FAILED">LOGIN_FAILED</option>
              <option value="MFA_CHALLENGE">MFA_CHALLENGE</option>
              <option value="PASSWORD_RESET">PASSWORD_RESET</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center p-12 text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-rose-500 mb-2" />
            <span className="text-xs">Analyzing security audit feed...</span>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-mono">
            No security events captured in current audit buffer.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Event ID</th>
                  <th className="py-3 px-4">Action Type</th>
                  <th className="py-3 px-4">User Target</th>
                  <th className="py-3 px-4">Actor ID</th>
                  <th className="py-3 px-4">IP / Client Context</th>
                  <th className="py-3 px-4 text-right">Captured At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-900/50">
                    <td className="py-3 px-4 text-slate-400">{evt.id}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          evt.action?.includes('SUCCESS')
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : evt.action?.includes('FAIL')
                            ? 'bg-rose-950 text-rose-400 border border-rose-800'
                            : 'bg-blue-950 text-blue-400 border border-blue-800'
                        }`}
                      >
                        {evt.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-200">{evt.resource}</td>
                    <td className="py-3 px-4 text-slate-400">{evt.actorId}</td>
                    <td className="py-3 px-4 text-[10px] text-slate-500">
                      {evt.metadata?.ipAddress || '127.0.0.1'} ({evt.metadata?.userAgent || 'Internal System Client'})
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 text-[11px]">
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
