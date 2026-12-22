/**
 * Novara Financial — Account Governance & Lifecycle Management
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Lock,
  Unlock,
  AlertOctagon,
  X,
  ArrowRight,
  Info,
} from 'lucide-react';
import { CustomerAccountWithBalance, CustomerAccountStatus } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

type LifecycleActionType = 'RESTRICT' | 'LIFT_RESTRICTION' | 'SUSPEND' | 'UNSUSPEND' | 'CLOSE' | 'ACTIVATE';

export const AccountManagement: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [accounts, setAccounts] = useState<CustomerAccountWithBalance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');

  // Action modal state
  const [activeActionModal, setActiveActionModal] = useState<{
    account: CustomerAccountWithBalance;
    action: LifecycleActionType;
  } | null>(null);
  const [actionReason, setActionReason] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ success?: string; error?: string } | null>(null);

  const isAuditor = user?.role === 'READ_ONLY_AUDITOR';
  const isSupport = user?.role === 'SUPPORT';
  const isReadOnly = isAuditor || isSupport;

  const fetchAccounts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAccounts({
        status: statusFilter !== 'ALL' ? (statusFilter as CustomerAccountStatus) : undefined,
        currency: currencyFilter !== 'ALL' ? currencyFilter : undefined,
      });

      if (res.success && res.data) {
        setAccounts(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list accounts');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with accounts service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [statusFilter, currencyFilter, user]);

  const handleOpenActionModal = (account: CustomerAccountWithBalance, action: LifecycleActionType) => {
    if (isReadOnly) return;
    setActiveActionModal({ account, action });
    setActionReason('');
    setActionFeedback(null);
  };

  const handleExecuteLifecycleAction = async () => {
    if (!activeActionModal) return;
    const { account, action } = activeActionModal;

    setIsSubmittingAction(true);
    setActionFeedback(null);

    try {
      let res;
      switch (action) {
        case 'ACTIVATE':
          res = await apiClient.activateAccount(account.id);
          break;
        case 'RESTRICT':
          res = await apiClient.restrictAccount(account.id, actionReason || 'Compliance precautionary freeze');
          break;
        case 'LIFT_RESTRICTION':
          res = await apiClient.liftAccountRestriction(account.id, actionReason || 'Compliance review resolved');
          break;
        case 'SUSPEND':
          res = await apiClient.suspendAccount(account.id, actionReason || 'Suspension due to operational investigation');
          break;
        case 'UNSUSPEND':
          res = await apiClient.unsuspendAccount(account.id, actionReason || 'Suspension lifted following clearance');
          break;
        case 'CLOSE':
          res = await apiClient.closeAccount(account.id, actionReason || 'Account closed by administrative order');
          break;
      }

      if (res.success) {
        setActionFeedback({ success: `Account status updated to ${res.data?.status || 'new state'}` });
        setTimeout(() => {
          setActiveActionModal(null);
          fetchAccounts();
        }, 1200);
      } else {
        setActionFeedback({ error: (res as any).error?.message || 'Action failed' });
      }
    } catch (err: any) {
      setActionFeedback({ error: err?.message || 'Network/Server error during state transition' });
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const getStatusBadge = (status: CustomerAccountStatus) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'RESTRICTED':
        return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'SUSPENDED':
        return 'bg-rose-950 text-rose-400 border-rose-800';
      case 'PENDING_ACTIVATION':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      case 'CLOSED':
        return 'bg-slate-900 text-slate-500 border-slate-700';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  const filteredAccounts = accounts.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.accountNumber.toLowerCase().includes(q) ||
      a.customerId.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Account Governance & Lifecycle Control</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {accounts.length} TOTAL ACCOUNTS
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enforce compliance restrictions, temporary suspensions, activations, and permanent closures with full audit logging.
          </p>
        </div>

        {isReadOnly && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-950/60 border border-amber-800 text-amber-300 text-xs">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Read-Only Mode: Account mutations strictly disabled for {user?.role}</span>
          </div>
        )}
      </div>

      {/* Toolbar / Filters */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by account number, customer ID, or account ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-600 transition-colors"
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
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PENDING_ACTIVATION">PENDING_ACTIVATION</option>
              <option value="RESTRICTED">RESTRICTED</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>

          {/* Currency Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-slate-400">
            <span>Currency:</span>
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-600"
            >
              <option value="ALL">All Currencies</option>
              <option value="USD">USD</option>
              <option value="BRL">BRL</option>
              <option value="XAF">XAF</option>
            </select>
          </div>

          <button
            onClick={fetchAccounts}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Accounts Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mb-2" />
          <span className="text-xs">Loading customer account registry...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : filteredAccounts.length === 0 ? (
        <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400">
          <Wallet className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No Governed Accounts Found</div>
          <div className="text-xs text-slate-500 mt-1">Try adjusting the filter criteria.</div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Account Number</th>
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Currency</th>
                  <th className="py-3.5 px-4">Derived Balance</th>
                  <th className="py-3.5 px-4">Lifecycle Status</th>
                  <th className="py-3.5 px-4">Provisioned</th>
                  <th className="py-3.5 px-4 text-right">Lifecycle Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {filteredAccounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">{acc.accountNumber}</div>
                      <div className="text-[10px] text-slate-500">{acc.id}</div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">{acc.customerId}</td>

                    <td className="py-3.5 px-4">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-300">
                        {acc.currency}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-200">
                        {acc.currency === 'USD' ? '$' : acc.currency === 'BRL' ? 'R$ ' : 'FCFA '}
                        {acc.balance.netBalance}
                      </div>
                      <div className="text-[9px] text-slate-500">GL: {acc.ledgerAccountId}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          acc.status,
                        )}`}
                      >
                        {acc.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(acc.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-1 font-sans">
                      {/* Contextual actions based on current status */}
                      {acc.status === 'PENDING_ACTIVATION' && (
                        <button
                          disabled={isReadOnly}
                          onClick={() => handleOpenActionModal(acc, 'ACTIVATE')}
                          className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Activate
                        </button>
                      )}

                      {acc.status === 'ACTIVE' && (
                        <>
                          <button
                            disabled={isReadOnly}
                            onClick={() => handleOpenActionModal(acc, 'RESTRICT')}
                            className="px-2 py-1 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Restrict debits/credits pending verification"
                          >
                            Restrict
                          </button>
                          <button
                            disabled={isReadOnly}
                            onClick={() => handleOpenActionModal(acc, 'SUSPEND')}
                            className="px-2 py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Freeze all operations on this account"
                          >
                            Suspend
                          </button>
                        </>
                      )}

                      {acc.status === 'RESTRICTED' && (
                        <>
                          <button
                            disabled={isReadOnly}
                            onClick={() => handleOpenActionModal(acc, 'LIFT_RESTRICTION')}
                            className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Lift Restriction
                          </button>
                          <button
                            disabled={isReadOnly}
                            onClick={() => handleOpenActionModal(acc, 'SUSPEND')}
                            className="px-2 py-1 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Suspend
                          </button>
                        </>
                      )}

                      {acc.status === 'SUSPENDED' && (
                        <button
                          disabled={isReadOnly}
                          onClick={() => handleOpenActionModal(acc, 'UNSUSPEND')}
                          className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Unsuspend
                        </button>
                      )}

                      {acc.status !== 'CLOSED' && (
                        <button
                          disabled={isReadOnly}
                          onClick={() => handleOpenActionModal(acc, 'CLOSE')}
                          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-800 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          title="Permanently close this account"
                        >
                          Close
                        </button>
                      )}

                      {acc.status === 'CLOSED' && (
                        <span className="text-[10px] text-slate-500 font-mono italic">Terminal</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lifecycle Reason & Confirmation Modal */}
      {activeActionModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <AlertOctagon className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Confirm {activeActionModal.action.replace('_', ' ')}
                </h3>
              </div>
              <button
                onClick={() => setActiveActionModal(null)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-2">
              <p>
                You are transitioning account <span className="font-mono font-bold text-white">{activeActionModal.account.accountNumber}</span> to state{' '}
                <span className="font-mono font-bold text-amber-400">{activeActionModal.action}</span>.
              </p>
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg font-mono text-[11px] text-slate-400">
                <div>Customer: {activeActionModal.account.customerId}</div>
                <div>Current Balance: {activeActionModal.account.currency} {activeActionModal.account.balance.netBalance}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-slate-400">
                Regulatory / Operational Reason (Required for Audit Trail):
              </label>
              <textarea
                rows={3}
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Specify regulatory grounds, suspicious activity review, or customer request..."
                className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-600"
              />
            </div>

            {actionFeedback?.error && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-300">
                {actionFeedback.error}
              </div>
            )}

            {actionFeedback?.success && (
              <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 rounded-lg text-xs text-emerald-300 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{actionFeedback.success}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-2">
              <button
                disabled={isSubmittingAction}
                onClick={() => setActiveActionModal(null)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs border border-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isSubmittingAction}
                onClick={handleExecuteLifecycleAction}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
              >
                {isSubmittingAction ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Committing Audit Log...</span>
                  </>
                ) : (
                  <span>Confirm Transition</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
