/**
 * Novara Financial — Customer Account Details & Audit History Modal
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Wallet,
  ShieldCheck,
  ShieldAlert,
  ArrowRightLeft,
  Calendar,
  Layers,
  Lock,
  CheckCircle,
  Clock,
  Info,
} from 'lucide-react';
import { CustomerAccountWithBalance, AccountStatusHistoryRecord, AccountAuditEvent } from '@novara/shared';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

interface AccountDetailsModalProps {
  account: CustomerAccountWithBalance | null;
  onClose: () => void;
  onInitiateTransfer?: (account: CustomerAccountWithBalance) => void;
}

export const AccountDetailsModal: React.FC<AccountDetailsModalProps> = ({
  account,
  onClose,
  onInitiateTransfer,
}) => {
  const { apiClient } = useCustomerAuth();
  const [history, setHistory] = useState<{ statusHistory: AccountStatusHistoryRecord[]; auditEvents: AccountAuditEvent[] }>({
    statusHistory: [],
    auditEvents: [],
  });
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (account?.id) {
      setLoadingHistory(true);
      apiClient
        .getAccountHistory(account.id)
        .then((res) => {
          if (res.data) {
            setHistory(res.data);
          }
        })
        .catch((err) => {
          console.warn('Failed to load account history:', err);
        })
        .finally(() => {
          setLoadingHistory(false);
        });
    }
  }, [account?.id]);

  if (!account) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-800/80 border border-emerald-600/50 flex items-center justify-center text-white shadow-inner">
              <Wallet className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-white">
                  {account.accountType || 'Wallet'} Account
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {account.currency}
                </span>
              </div>
              <p className="text-xs font-mono text-emerald-300/80 mt-0.5">
                {account.accountNumber}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Balance card */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Derived Available Balance
              </span>
              <CurrencyDisplay
                amount={account.balance?.netBalance || '0.0000'}
                currency={account.currency}
                size="3xl"
                className="text-slate-950"
                showCode
              />
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Anti-Overdraft Protected: Mathematically verified against double-entry journal lines.</span>
              </p>
            </div>

            {account.status === 'ACTIVE' && onInitiateTransfer && (
              <button
                onClick={() => {
                  onClose();
                  onInitiateTransfer(account);
                }}
                className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer self-start sm:self-center shrink-0"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Transfer from this Account</span>
              </button>
            )}
          </div>

          {/* Account Details Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                Status
              </span>
              <span className="text-xs font-bold text-slate-900 capitalize">{account.status}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                Market & Region
              </span>
              <span className="text-xs font-bold text-slate-900">{account.market} Market</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                Created Date
              </span>
              <span className="text-xs font-bold text-slate-900">
                {new Date(account.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Restriction Notice if Restricted */}
          {account.isRestricted && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-900">Administrative Restriction Active</h4>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                  {account.restrictionReason || 'This account has an active compliance review or security restriction. Outbound transfers are blocked until administrative clearance.'}
                </p>
                <p className="text-[11px] text-amber-700/80 mt-1 italic">
                  Note: In compliance with banking safety controls, customer accounts cannot override administrative holds.
                </p>
              </div>
            </div>
          )}

          {/* Account Lifecycle & Audit History */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Immutable Account Status History</span>
            </h4>

            {loadingHistory ? (
              <div className="py-6 text-center text-xs text-slate-400">Loading audit history...</div>
            ) : history.statusHistory.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 text-center">
                Initial provisioning state: Account provisioned as <strong>{account.status}</strong>.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
                {history.statusHistory.map((h, i) => (
                  <div key={h.id || i} className="p-3 flex items-center justify-between hover:bg-slate-50/60">
                    <div>
                      <span className="font-bold text-slate-800">
                        {h.fromStatus} → {h.toStatus}
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">{h.reason}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(h.changedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>Simulated internal account for testing and demonstration.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

