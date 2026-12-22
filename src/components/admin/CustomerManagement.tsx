/**
 * Novara Financial — Customer Directory & Profile Management
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  RefreshCw,
  Wallet,
  ShieldCheck,
  Calendar,
  Building,
  User,
  ExternalLink,
  X,
  ArrowRightLeft,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const CustomerManagement: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [marketFilter, setMarketFilter] = useState('ALL');

  // Selected customer for modal inspection
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<any | null>(null);

  const fetchCustomers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminCustomers({
        search: search || undefined,
        role: roleFilter !== 'ALL' ? roleFilter : undefined,
        market: marketFilter !== 'ALL' ? marketFilter : undefined,
      });

      if (res.success && res.data) {
        setCustomers(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list customers');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with customer management service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [roleFilter, marketFilter, user]);

  const handleInspectCustomer = async (c: any) => {
    setSelectedCustomer(c);
    setIsDetailLoading(true);
    setDetailData(null);
    try {
      const res = await apiClient.getAdminCustomerById(c.id);
      if (res.success && res.data) {
        setDetailData(res.data);
      }
    } catch (err) {
      // Handled in UI
    } finally {
      setIsDetailLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'RESTRICTED':
        return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'SUSPENDED':
        return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'PENDING_ACTIVATION':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  const getKycBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'SUBMITTED':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      case 'REJECTED':
        return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'DRAFT':
        return 'bg-amber-950 text-amber-400 border-amber-800';
      default:
        return 'bg-slate-900 text-slate-500 border-slate-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Customer Directory & Governance</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {customers.length} REGISTERED
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse verified customer identities, inspect linked double-entry accounts, and review compliance states.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by customer ID or email address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchCustomers()}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-600 transition-colors"
          />
        </div>

        <div className="flex items-center space-x-3">
          {/* Customer Type Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Type:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="ALL">All Types</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="BUSINESS">Business</option>
            </select>
          </div>

          {/* Market Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Market:</span>
            <select
              value={marketFilter}
              onChange={(e) => setMarketFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="ALL">All Markets</option>
              <option value="US">United States (US)</option>
              <option value="BR">Brazil (BR)</option>
              <option value="CM">Cameroon (CM)</option>
            </select>
          </div>

          <button
            onClick={fetchCustomers}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition-colors"
          >
            Filter
          </button>
        </div>
      </div>

      {/* Customers Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mb-2" />
          <span className="text-xs">Loading customer directory...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : customers.length === 0 ? (
        <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400">
          <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No Customers Found</div>
          <div className="text-xs text-slate-500 mt-1">Try modifying your search or filter options.</div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Market</th>
                  <th className="py-3.5 px-4">Account Status</th>
                  <th className="py-3.5 px-4">KYC State</th>
                  <th className="py-3.5 px-4">Accounts</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">{c.email}</div>
                      <div className="text-[10px] text-slate-500">{c.id}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center space-x-1 text-slate-300">
                        {c.role === 'BUSINESS' ? (
                          <Building className="w-3 h-3 text-purple-400" />
                        ) : (
                          <User className="w-3 h-3 text-blue-400" />
                        )}
                        <span>{c.role}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
                        {c.market}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          c.status,
                        )}`}
                      >
                        {c.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getKycBadge(
                          c.kycStatus,
                        )}`}
                      >
                        {c.kycStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-slate-300">{c.accountsCount} linked</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(c.registeredAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleInspectCustomer(c)}
                        className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded border border-slate-700 text-xs font-sans inline-flex items-center space-x-1 transition-colors"
                      >
                        <Eye className="w-3 h-3 text-emerald-400" />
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

      {/* Customer Detail Inspection Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <span>Customer Dossier & Portfolio</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                    {selectedCustomer.id}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedCustomer.email}</p>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isDetailLoading ? (
              <div className="py-16 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mx-auto mb-2" />
                <span className="text-xs">Fetching real-time ledger balances and status history...</span>
              </div>
            ) : detailData ? (
              <div className="space-y-6">
                {/* Profile Meta Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-slate-500 text-[10px] uppercase font-mono">Customer Type</div>
                    <div className="font-semibold text-slate-200 mt-1">{detailData.user.role}</div>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-slate-500 text-[10px] uppercase font-mono">Market Jurisdiction</div>
                    <div className="font-semibold text-slate-200 mt-1">{detailData.user.market}</div>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-slate-500 text-[10px] uppercase font-mono">Email Verified</div>
                    <div className="font-semibold text-emerald-400 mt-1">
                      {detailData.user.isEmailVerified ? 'VERIFIED' : 'PENDING'}
                    </div>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                    <div className="text-slate-500 text-[10px] uppercase font-mono">KYC State</div>
                    <div className="font-semibold text-slate-200 mt-1">
                      {detailData.onboarding?.status || 'NOT_STARTED'}
                    </div>
                  </div>
                </div>

                {/* Linked Double-Entry Accounts */}
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono mb-3 flex items-center space-x-2">
                    <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Governed Customer Accounts ({detailData.accounts.length})</span>
                  </h4>

                  {detailData.accounts.length === 0 ? (
                    <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-lg text-xs text-slate-500">
                      No accounts provisioned for this customer yet.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {detailData.accounts.map((acc: any) => (
                        <div
                          key={acc.id}
                          className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-mono font-medium text-slate-200 flex items-center space-x-2">
                              <span>{acc.accountNumber}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                                {acc.currency}
                              </span>
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded-full border ${getStatusBadge(
                                  acc.status,
                                )}`}
                              >
                                {acc.status}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                              ID: {acc.id} • Ledger: {acc.ledgerAccountId}
                            </div>
                          </div>

                          <div className="text-right font-mono">
                            <div className="text-xs text-slate-400">Derived Net Balance:</div>
                            <div className="text-sm font-bold text-emerald-400">
                              {acc.currency === 'USD' ? '$' : acc.currency === 'BRL' ? 'R$ ' : 'FCFA '}
                              {acc.balance.netBalance}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Transfers */}
                <div>
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono mb-3 flex items-center space-x-2">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />
                    <span>Recent Customer Transfers ({detailData.recentTransfers.length})</span>
                  </h4>

                  {detailData.recentTransfers.length === 0 ? (
                    <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-lg text-xs text-slate-500">
                      No transfers recorded for this customer identity.
                    </div>
                  ) : (
                    <div className="space-y-1.5 font-mono text-xs">
                      {detailData.recentTransfers.map((t: any) => (
                        <div
                          key={t.id}
                          className="p-2.5 bg-slate-900/80 border border-slate-800/80 rounded-lg flex items-center justify-between"
                        >
                          <div>
                            <span className="text-slate-300 font-medium">{t.reference}</span>
                            <span className="text-slate-500 text-[10px] ml-2">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="font-bold text-slate-200">
                              {t.amount} {t.currency}
                            </span>
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded border ${
                                t.status === 'COMPLETED'
                                  ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                                  : 'bg-slate-900 text-slate-400 border-slate-800'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
