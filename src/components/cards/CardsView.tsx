/**
 * Novara Financial — Customer Cards Presentation View
 * Stage 2, Prompt 09
 */

import React from 'react';
import { CreditCard, Shield, Sparkles, Clock, Lock, CheckCircle2 } from 'lucide-react';

export const CardsView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            Payment Card Program
          </span>
          <span className="text-xs text-slate-400">• Scheduled for Stage 3</span>
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Novara Virtual & Physical Cards
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          International multi-currency debit cards connected to your segregated wallet balances.
        </p>
      </div>

      {/* Program Availability Notice */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 to-slate-900 text-white flex items-start sm:items-center justify-between gap-4 border border-emerald-800 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-800/80 border border-emerald-600/50 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
              Program Status: Architecture Roadmap (Stage 3)
            </h4>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Card issuance is currently not enabled in the Stage 2 prototype. Real card numbers, CVVs, or payment network integrations (Visa/Mastercard) are not active.
            </p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-mono px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
          Simulation Only
        </span>
      </div>

      {/* Cards Mockup Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Virtual Card Preview */}
        <div className="relative h-60 rounded-3xl bg-gradient-to-tr from-emerald-950 via-emerald-800 to-teal-900 p-6 text-white shadow-xl border border-emerald-700/40 flex flex-col justify-between overflow-hidden group">
          <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-emerald-400/10 blur-2xl" />

          <div className="flex items-center justify-between relative z-10">
            <span className="font-extrabold text-sm tracking-widest text-emerald-200">NOVARA VIRTUAL</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-emerald-300">
              Multi-Currency
            </span>
          </div>

          <div className="relative z-10 space-y-1">
            <div className="w-10 h-7 rounded-md bg-amber-400/80 border border-amber-300/40 mb-3 shadow-inner" />
            <div className="font-mono text-base tracking-widest text-white/90">
              •••• •••• •••• 9024
            </div>
            <div className="flex items-center gap-4 text-[10px] font-mono text-emerald-200/70 pt-1">
              <span>EXP: 11/29</span>
              <span>CVV: •••</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs relative z-10 pt-2 border-t border-emerald-700/50">
            <span className="font-bold tracking-wide uppercase text-xs">ALEX RIVERA</span>
            <span className="font-black text-sm tracking-wider text-emerald-300">NOVARA PAY</span>
          </div>
        </div>

        {/* Physical Metal Card Preview */}
        <div className="relative h-60 rounded-3xl bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-800 p-6 text-white shadow-xl border border-slate-700/60 flex flex-col justify-between overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <span className="font-extrabold text-sm tracking-widest text-slate-200">NOVARA METAL</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
              Black Edition
            </span>
          </div>

          <div className="relative z-10 space-y-1">
            <div className="w-10 h-7 rounded-md bg-gradient-to-r from-amber-300 to-amber-500 mb-3 shadow-sm" />
            <div className="font-mono text-base tracking-widest text-white/90">
              •••• •••• •••• 1842
            </div>
            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400 pt-1">
              <span>EXP: 08/30</span>
              <span>CONTACTLESS</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs relative z-10 pt-2 border-t border-slate-800">
            <span className="font-bold tracking-wide uppercase text-xs">ALEX RIVERA</span>
            <span className="font-black text-sm tracking-wider text-slate-400">EMERALD VIP</span>
          </div>
        </div>
      </div>

      {/* Future Capabilities Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <Shield className="w-5 h-5 text-emerald-700 mb-2" />
          <h4 className="text-xs font-bold text-slate-900">Zero FX Surcharge</h4>
          <p className="text-[11px] text-slate-400 mt-1">Direct debit from local USD, BRL, or XAF wallet without dynamic conversion penalty.</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <Lock className="w-5 h-5 text-emerald-700 mb-2" />
          <h4 className="text-xs font-bold text-slate-900">Instant Freeze & Limits</h4>
          <p className="text-[11px] text-slate-400 mt-1">Freeze or unfreeze cards in 1 tap directly linked to backend restriction states.</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 mb-2" />
          <h4 className="text-xs font-bold text-slate-900">Apple Pay & Google Wallet</h4>
          <p className="text-[11px] text-slate-400 mt-1">Simulated contactless token provisioning for modern smartphone wallets.</p>
        </div>
      </div>
    </div>
  );
};

