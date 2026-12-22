/**
 * Novara Financial — Customer Account Card
 * Stage 2, Prompt 09
 */

import React from 'react';
import { Wallet, ArrowRightLeft, ShieldAlert, CheckCircle, ExternalLink, Lock } from 'lucide-react';
import { CustomerAccountWithBalance, CustomerAccountStatus } from '@novara/shared';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';

interface AccountCardProps {
  account: CustomerAccountWithBalance;
  onSelect: (account: CustomerAccountWithBalance) => void;
  onTransfer?: (account: CustomerAccountWithBalance) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({ account, onSelect, onTransfer }) => {
  // Mask account number safely (e.g. SIM-NOVARA-1010-USD-976755 -> SIM-NOVARA-••••-6755)
  const formatMaskedAccount = (num: string): string => {
    if (!num) return 'SIM-••••-0000';
    const parts = num.split('-');
    if (parts.length >= 4) {
      const lastPart = parts[parts.length - 1];
      const maskedLast = lastPart.length > 4 ? `••••-${lastPart.slice(-4)}` : `••••-${lastPart}`;
      return `${parts[0]}-${parts[1]}-${maskedLast}`;
    }
    return `SIM-••••-${num.slice(-4)}`;
  };

  const getStatusBadge = (status: CustomerAccountStatus) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        );
      case 'RESTRICTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <ShieldAlert className="w-3 h-3 text-amber-600" />
            Restricted
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200">
            <Lock className="w-3 h-3 text-red-600" />
            Suspended
          </span>
        );
      case 'CLOSED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-300">
            Closed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            Pending
          </span>
        );
    }
  };

  const isOperable = account.status === 'ACTIVE';

  return (
    <div
      onClick={() => onSelect(account)}
      className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-emerald-700/50 transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
    >
      {/* Top row */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-800 group-hover:bg-emerald-800 group-hover:text-white transition-colors shadow-xs">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-900 uppercase">
                {account.accountType || 'Wallet'} Account
              </span>
              <p className="text-[11px] font-mono text-slate-400 tracking-tight">
                {formatMaskedAccount(account.accountNumber)}
              </p>
            </div>
          </div>
          {getStatusBadge(account.status)}
        </div>

        {/* Balance Display */}
        <div className="my-3">
          <div className="text-[11px] font-medium text-slate-400 mb-0.5">Available Balance</div>
          <CurrencyDisplay
            amount={account.balance?.netBalance || '0.0000'}
            currency={account.currency}
            size="2xl"
            className="text-slate-950"
            showCode
          />
        </div>

        {/* Anti-Overdraft Notice */}
        <div className="text-[10px] text-slate-400 flex items-center gap-1">
          <CheckCircle className="w-3 h-3 text-emerald-600" />
          <span>Anti-Overdraft Protected • Zero Credit Lines</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(account);
          }}
          className="text-xs font-semibold text-slate-600 hover:text-emerald-800 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View Details</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </button>

        {isOperable && onTransfer && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTransfer(account);
            }}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-800 text-emerald-800 hover:text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 border border-emerald-200/80 cursor-pointer"
          >
            <ArrowRightLeft className="w-3 h-3" />
            <span>Transfer</span>
          </button>
        )}
      </div>
    </div>
  );
};

