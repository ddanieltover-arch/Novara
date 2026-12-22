/**
 * Novara Financial — Provision New Account Modal
 * Stage 2, Prompt 09
 */

import React, { useState } from 'react';
import { X, Plus, Wallet, ShieldCheck, AlertCircle } from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { CustomerAccountWithBalance } from '@novara/shared';

interface ProvisionAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccountCreated: (account: CustomerAccountWithBalance) => void;
}

export const ProvisionAccountModal: React.FC<ProvisionAccountModalProps> = ({
  isOpen,
  onClose,
  onAccountCreated,
}) => {
  const { apiClient } = useCustomerAuth();
  const [currency, setCurrency] = useState<'USD' | 'BRL' | 'XAF'>('USD');
  const [accountType, setAccountType] = useState<'WALLET' | 'CHECKING' | 'SAVINGS'>('WALLET');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.provisionAccount({
        currency,
        accountType,
      });

      if (res.data) {
        onAccountCreated(res.data);
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to provision account. An account in this currency may already exist.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currencyOptions = [
    {
      code: 'USD',
      name: 'United States Dollar',
      symbol: '$',
      region: 'United States (Primary Launch)',
      flag: '🇺🇸',
    },
    {
      code: 'BRL',
      name: 'Brazilian Real',
      symbol: 'R$',
      region: 'Brazil (Primary Launch)',
      flag: '🇧🇷',
    },
    {
      code: 'XAF',
      name: 'Central African CFA Franc',
      symbol: 'FCFA',
      region: 'Cameroon / CEMAC (Primary Launch)',
      flag: '🇨🇲',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-800/80 border border-emerald-600/50 flex items-center justify-center text-white">
              <Plus className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">Open Currency Account</h3>
              <p className="text-xs text-slate-400">Provision a new digital wallet holding</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Currency */}
          <div>
            <label className="text-xs font-bold text-slate-900 block mb-2">
              Select Account Currency
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {currencyOptions.map((opt) => (
                <label
                  key={opt.code}
                  className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                    currency === opt.code
                      ? 'border-emerald-700 bg-emerald-50/70 text-slate-950 shadow-xs ring-1 ring-emerald-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{opt.flag}</span>
                    <div>
                      <span className="text-xs font-bold block">{opt.code} — {opt.name}</span>
                      <span className="text-[11px] text-slate-500">{opt.region}</span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="currency"
                    value={opt.code}
                    checked={currency === opt.code}
                    onChange={() => setCurrency(opt.code as any)}
                    className="accent-emerald-700 w-4 h-4"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Select Account Type */}
          <div>
            <label className="text-xs font-bold text-slate-900 block mb-2">
              Account Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['WALLET', 'CHECKING', 'SAVINGS'] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setAccountType(t)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    accountType === t
                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Info pill */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              Your new account will be backed by a corresponding customer liability account in the General Ledger. Initial balance is 0.0000.
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              {isSubmitting ? 'Provisioning...' : 'Open Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

