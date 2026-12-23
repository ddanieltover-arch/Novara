/**
 * Novara Financial — Provision New Account Modal
 * Harmonized light editorial design with EN / PT / FR translations.
 */

import React, { useState } from 'react';
import { X, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { useTranslation } from '../../i18n/translations.ts';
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
  const { t } = useTranslation();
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
      setError(
        err?.message || 'Failed to provision account. An account in this currency may already exist.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currencyOptions = [
    { code: 'USD', name: t.common.usdName, symbol: '$', region: 'United States' },
    { code: 'BRL', name: t.common.brlName, symbol: 'R$', region: 'Brazil' },
    { code: 'XAF', name: t.common.xafName, symbol: 'FCFA', region: 'CEMAC / Cameroon' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden">
        {/* Light Editorial Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-900">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-medium text-slate-950">
                {t.cards.accountModalOpenTitle}
              </h3>
              <p className="text-xs text-slate-500">{t.cards.accountModalOpenSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Currency */}
          <div>
            <label className="text-xs font-semibold text-slate-900 block mb-2">
              {t.cards.accountModalCurrencyLabel}
            </label>
            <div className="grid grid-cols-1 gap-2">
              {currencyOptions.map((opt) => (
                <label
                  key={opt.code}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                    currency === opt.code
                      ? 'border-emerald-800 bg-emerald-50/70 text-slate-950'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold w-10 text-emerald-900">
                      {opt.code}
                    </span>
                    <div>
                      <span className="text-xs font-semibold block">{opt.name}</span>
                      <span className="text-[11px] text-slate-500">{opt.region}</span>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="currency"
                    value={opt.code}
                    checked={currency === opt.code}
                    onChange={() => setCurrency(opt.code as any)}
                    className="accent-emerald-900 w-4 h-4"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Select Account Type */}
          <div>
            <label className="text-xs font-semibold text-slate-900 block mb-2">
              {t.cards.accountModalTypeLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['WALLET', 'CHECKING', 'SAVINGS'] as const).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setAccountType(type)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    accountType === type
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Info note */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-[11px] text-slate-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
            <span>{t.cards.accountModalNote}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              {t.cards.cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-emerald-900 hover:bg-emerald-950 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              {isSubmitting ? t.cards.accountModalSubmitting : t.cards.accountModalSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
