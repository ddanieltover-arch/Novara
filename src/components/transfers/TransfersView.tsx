/**
 * Novara Financial — Customer Transfers View
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  CustomerAccountWithBalance,
  TransferRecord,
  TransferPreviewResult,
  TransferExecutionResult,
} from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';
import { CurrencyDisplay } from '../common/CurrencyDisplay.tsx';
import { TransferPreviewModal } from './TransferPreviewModal.tsx';
import { TransferReceiptModal } from './TransferReceiptModal.tsx';
import Decimal from 'decimal.js';

interface TransfersViewProps {
  initialSourceAccount?: CustomerAccountWithBalance | null;
}

export const TransfersView: React.FC<TransfersViewProps> = ({ initialSourceAccount }) => {
  const { user, apiClient } = useCustomerAuth();
  const [accounts, setAccounts] = useState<CustomerAccountWithBalance[]>([]);
  const [transfersHistory, setTransfersHistory] = useState<TransferRecord[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState<string>('');
  const [destinationAccountNumber, setDestinationAccountNumber] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Pre-flight preview & receipt state
  const [previewData, setPreviewData] = useState<TransferPreviewResult | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [receiptData, setReceiptData] = useState<TransferExecutionResult | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Load accounts and transfers
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [accRes, trfRes] = await Promise.allSettled([
        apiClient.getAccounts(),
        apiClient.listTransfers({ limit: 20 }),
      ]);

      if (accRes.status === 'fulfilled' && accRes.value.data) {
        setAccounts(accRes.value.data);
        if (initialSourceAccount) {
          setSelectedSourceId(initialSourceAccount.id);
        } else if (accRes.value.data.length > 0 && !selectedSourceId) {
          setSelectedSourceId(accRes.value.data[0].id);
        }
      }

      if (trfRes.status === 'fulfilled' && trfRes.value.data) {
        setTransfersHistory(trfRes.value.data);
      }
    } catch (err) {
      console.warn('Failed to load transfer dependencies:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const sourceAccount = accounts.find((a) => a.id === selectedSourceId);
  const sourceBalance = new Decimal(sourceAccount?.balance?.netBalance || '0');

  // Request Pre-Flight Preview
  const handlePreFlightPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!sourceAccount) {
      setError('Please select a valid source account.');
      return;
    }

    if (!destinationAccountNumber.trim()) {
      setError('Please enter a destination account number.');
      return;
    }

    if (sourceAccount.accountNumber === destinationAccountNumber.trim()) {
      setError('Self-transfers to the same account are prohibited. Destination must be distinct.');
      return;
    }

    let decAmount: Decimal;
    try {
      decAmount = new Decimal(amount);
      if (decAmount.isZero() || decAmount.isNegative() || decAmount.isNaN()) {
        setError('Transfer amount must be strictly greater than 0.0000.');
        return;
      }
      if (decAmount.greaterThan(sourceBalance)) {
        setError(
          `Insufficient available balance. You have ${sourceBalance.toFixed(4)} ${sourceAccount.currency}, but requested ${decAmount.toFixed(4)}. Overdrafts are strictly prohibited.`
        );
        return;
      }
    } catch (err) {
      setError('Please enter a valid numeric amount.');
      return;
    }

    setIsPreviewLoading(true);
    try {
      const res = await apiClient.previewTransfer({
        sourceAccountId: sourceAccount.id,
        destinationAccountNumber: destinationAccountNumber.trim(),
        amount: decAmount.toFixed(4),
        currency: sourceAccount.currency,
      });

      if (res.data) {
        setPreviewData(res.data);
        setIsPreviewOpen(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Pre-flight preview failed.');
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // Authorize & Post Transfer
  const handleAuthorizeTransfer = async () => {
    if (!sourceAccount || !previewData) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const idempotencyKey = `idemp-${crypto.randomUUID()}`;
      const res = await apiClient.initiateTransfer(
        {
          sourceAccountId: sourceAccount.id,
          destinationAccountNumber: destinationAccountNumber.trim(),
          amount: previewData.transferAmount,
          currency: sourceAccount.currency,
          description: description.trim() || 'Internal simulated transfer',
          idempotencyKey,
        },
        idempotencyKey
      );

      if (res.data) {
        setIsPreviewOpen(false);
        setReceiptData(res.data);
        setIsReceiptOpen(true);

        // Clear form
        setAmount('');
        setDescription('');
        setDestinationAccountNumber('');

        // Refresh accounts and transfers
        await loadData();
      }
    } catch (err: any) {
      setError(err?.message || 'Transfer authorization failed.');
      setIsPreviewOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fast fill recipient helper
  const handleSelectQuickRecipient = (accountNum: string) => {
    setDestinationAccountNumber(accountNum);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            Atomic Double-Entry Posting
          </span>
          <span className="text-xs text-slate-400">• Anti-Overdraft Guard Active</span>
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Internal Customer Transfers
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Send funds instantaneously between verified Novara accounts in the same currency. Zero fees, backed by immutable posted journal entries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Transfer Form (Left 7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs">
          <form onSubmit={handlePreFlightPreview} className="space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {/* Source Account Selector */}
            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">
                1. Select Source Account
              </label>
              {accounts.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  No accounts found. Please open a currency account first.
                </div>
              ) : (
                <div className="space-y-2">
                  <select
                    value={selectedSourceId}
                    onChange={(e) => setSelectedSourceId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs font-medium rounded-xl p-3 focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 outline-hidden cursor-pointer"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.currency} Wallet ({acc.accountNumber}) — Available:{' '}
                        {acc.balance?.netBalance || '0.0000'} {acc.currency}
                      </option>
                    ))}
                  </select>

                  {sourceAccount && (
                    <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-emerald-900 font-semibold">
                        Available Balance ({sourceAccount.currency}):
                      </span>
                      <CurrencyDisplay
                        amount={sourceAccount.balance?.netBalance || '0.0000'}
                        currency={sourceAccount.currency}
                        size="md"
                        className="text-emerald-950 font-bold"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Destination Account */}
            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">
                2. Destination Account Number
              </label>
              <input
                type="text"
                placeholder="e.g. SIM-NOVARA-1010-USD-653496"
                value={destinationAccountNumber}
                onChange={(e) => setDestinationAccountNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-mono text-xs rounded-xl p-3 focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 outline-hidden"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Destination account must hold the exact same currency ({sourceAccount?.currency || 'USD'}).
              </span>

              {/* Quick Persona account shortcuts for testing */}
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Quick Recipients:</span>
                {[
                  { label: 'Mateo Silva (BRL)', num: 'SIM-NOVARA-1010-BRL-849201' },
                  { label: 'Sophia Martinez (USD)', num: 'SIM-NOVARA-1010-USD-592810' },
                  { label: 'Alex Rivera (USD 2)', num: 'SIM-NOVARA-1010-USD-381042' },
                ].map((qr, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuickRecipient(qr.num)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-600 transition-colors cursor-pointer"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">
                3. Transfer Amount
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">
                  {sourceAccount?.currency === 'BRL' ? 'R$' : sourceAccount?.currency === 'XAF' ? 'FCFA' : '$'}
                </span>
                <input
                  type="text"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-10 pr-16 py-3 bg-slate-50 border border-slate-200 text-slate-900 font-mono text-sm font-bold rounded-xl focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 outline-hidden"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-xs">
                  {sourceAccount?.currency || 'USD'}
                </span>
              </div>

              {/* Quick Amount Buttons */}
              <div className="mt-2 flex items-center gap-2">
                {['25.00', '50.00', '100.00', '250.00'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmount(amt)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer transition-colors"
                  >
                    +{amt}
                  </button>
                ))}
                {sourceBalance.greaterThan(0) && (
                  <button
                    type="button"
                    onClick={() => setAmount(sourceBalance.toFixed(sourceAccount?.currency === 'XAF' ? 0 : 2))}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold cursor-pointer"
                  >
                    Max Available
                  </button>
                )}
              </div>
            </div>

            {/* Description / Memo */}
            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">
                4. Reference Description (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Invoice payment, shared expense, savings"
                value={description}
                maxLength={100}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl p-3 focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 outline-hidden"
              />
            </div>

            {/* Submit Action */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isPreviewLoading || accounts.length === 0}
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold tracking-wide uppercase transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPreviewLoading ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Calculating Pre-Flight Projections...</span>
                  </>
                ) : (
                  <>
                    <ArrowRightLeft className="w-4 h-4 text-emerald-300" />
                    <span>Preview & Authorize Transfer</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Transfer Rules & Information (Right 5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-sm font-extrabold text-white">Transfer Rules & Invariants</h3>
            </div>

            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                <span>
                  <strong>Same-Currency Rule:</strong> Cross-currency transfers (FX) are disabled in this stage to guarantee strict double-entry balancing.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                <span>
                  <strong>Anti-Overdraft Protection:</strong> Balances are derived directly from posted journal entries. Transfers exceeding available funds are blocked.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                <span>
                  <strong>Idempotent Safety:</strong> Each submission uses a cryptographic idempotency key preventing duplicate executions.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                <span>
                  <strong>Simulation Boundary:</strong> Transfers are internal ledger records; no ACH, SWIFT, or PIX rails are invoked.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Transfer Fee Policy
            </h4>
            <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
              <span className="text-slate-500">Internal Customer Transfer</span>
              <span className="font-bold text-emerald-700">$0.00 (Zero Fee)</span>
            </div>
            <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100">
              <span className="text-slate-500">Settlement Speed</span>
              <span className="font-bold text-slate-800">Instant (Atomic)</span>
            </div>
            <div className="flex items-center justify-between text-xs py-2">
              <span className="text-slate-500">Double-Entry Posting</span>
              <span className="font-bold text-slate-800">Guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Transfer History Table */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Transfer History</h3>
            <p className="text-xs text-slate-400">Authenticated customer transfer records</p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {transfersHistory.length} Total Records
          </span>
        </div>

        {transfersHistory.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400">
            No transfer records found for this account.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="pb-3">Reference</th>
                  <th className="pb-3">Routing (From / To)</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transfersHistory.map((trf) => (
                  <tr key={trf.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-2">
                      <span className="font-bold text-slate-900 block">{trf.reference}</span>
                      <span className="text-[10px] text-slate-400 truncate max-w-xs block">
                        {trf.description || 'Internal Transfer'}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-[11px] text-slate-600">
                      <div>From: {trf.sourceAccountNumber.slice(-6)}</div>
                      <div>To: {trf.destinationAccountNumber.slice(-6)}</div>
                    </td>
                    <td className="py-3 text-slate-500 whitespace-nowrap">
                      {new Date(trf.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <CurrencyDisplay
                        amount={trf.amount}
                        currency={trf.currency}
                        size="sm"
                        className="text-slate-900 font-bold"
                        showCode
                      />
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {trf.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pre-Flight Preview Modal */}
      <TransferPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        previewData={previewData}
        description={description}
        onConfirm={handleAuthorizeTransfer}
        isSubmitting={isSubmitting}
      />

      {/* Post-Execution Receipt Modal */}
      <TransferReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        result={receiptData}
      />
    </div>
  );
};

