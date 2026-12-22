/**
 * Novara Financial — Customer Profile & Security Settings View
 * Stage 2, Prompt 09
 */

import React, { useState, useEffect } from 'react';
import {
  User,
  Shield,
  Lock,
  Globe,
  Coins,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Smartphone,
  Laptop,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useCustomerAuth, SupportedLanguage } from '../../context/CustomerAuthContext.tsx';
import { SessionInfo } from '@novara/shared';

export const SettingsView: React.FC = () => {
  const { user, language, setLanguage, logout, sessions, fetchSessions, revokeSession, apiClient } = useCustomerAuth();
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [mfaEnrolled, setMfaEnrolled] = useState(false);
  const [mfaSecret, setMfaSecret] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSuccess, setMfaSuccess] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);

  // Password reset form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleEnrollMfa = async () => {
    setMfaError(null);
    try {
      const res = await apiClient.enrollMfa();
      if (res.data?.secret) {
        setMfaSecret(res.data.secret);
      }
    } catch (err: any) {
      setMfaError(err?.message || 'Failed to start MFA enrollment');
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaError(null);
    try {
      const res = await apiClient.verifyMfa({
        code: mfaCode,
        isRecoveryCode: false,
        userId: user?.id,
      });

      if (res.data?.verified) {
        setMfaSuccess(true);
        setMfaEnrolled(true);
        setMfaSecret(null);
        setMfaCode('');
      } else {
        setMfaError('Invalid verification code. Please check your authenticator.');
      }
    } catch (err: any) {
      setMfaError(err?.message || 'MFA verification failed');
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    // Mock password update feedback
    setPasswordSuccess(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordSuccess(false), 4000);
  };

  const displayName = user?.email ? user.email.split('@')[0] : 'Customer';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
            Profile & Security
          </span>
          <span className="text-xs text-slate-400">• Role-Based Access Control</span>
        </div>
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
          Customer Account Settings
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage your personal preferences, international language settings, and multi-factor authentication.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 6 Cols: Profile & Preferences */}
        <div className="lg:col-span-6 space-y-6">
          {/* Identity Information */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <User className="w-4 h-4 text-emerald-700" />
              <span>Personal Identity Profile</span>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-700 to-teal-500 text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 capitalize">{displayName}</h3>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {user?.role || 'INDIVIDUAL'}
                  </span>
                  <span className="text-[10px] text-slate-400">Market: {user?.market || 'US'}</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
              Verified customer KYC profile information is locked to maintain banking audit integrity. To update your legal name or address, initiate a verified change request with compliance.
            </div>
          </div>

          {/* Regional & Language Preferences */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Globe className="w-4 h-4 text-emerald-700" />
              <span>Regional & Language Preferences</span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">Display Language</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { code: 'en', label: 'English (US)', flag: '🇺🇸' },
                  { code: 'pt', label: 'Português', flag: '🇧🇷' },
                  { code: 'fr', label: 'Français', flag: '🇨🇲' },
                ].map((l) => (
                  <button
                    key={l.code}
                    onClick={() => setLanguage(l.code as SupportedLanguage)}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                      language === l.code
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg block mb-1">{l.flag}</span>
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-900 block mb-2">Default Currency</label>
              <select
                value={preferredCurrency}
                onChange={(e) => setPreferredCurrency(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-medium rounded-xl p-2.5 outline-hidden cursor-pointer"
              >
                <option value="USD">USD — United States Dollar ($)</option>
                <option value="BRL">BRL — Brazilian Real (R$)</option>
                <option value="XAF">XAF — Central African CFA Franc (FCFA)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right 6 Cols: Security, Password & Sessions */}
        <div className="lg:col-span-6 space-y-6">
          {/* Multi-Factor Authentication (MFA) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Shield className="w-4 h-4 text-emerald-700" />
                <span>Multi-Factor Authentication (MFA)</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mfaEnrolled ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
                {mfaEnrolled ? 'Active' : 'Not Configured'}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Protect your customer account with Time-based One-Time Passwords (TOTP) from Google Authenticator or 1Password.
            </p>

            {mfaError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{mfaError}</span>
              </div>
            )}

            {mfaSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>MFA successfully enrolled and verified!</span>
              </div>
            )}

            {!mfaSecret && !mfaEnrolled && (
              <button
                onClick={handleEnrollMfa}
                className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                Enroll Authenticator App
              </button>
            )}

            {mfaSecret && (
              <form onSubmit={handleVerifyMfa} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <span className="text-[11px] font-bold text-slate-800 block">
                  1. Add secret key to your authenticator:
                </span>
                <div className="p-2 bg-white rounded-lg border border-slate-200 font-mono text-xs text-center text-slate-800 font-bold select-all">
                  {mfaSecret}
                </div>

                <span className="text-[11px] font-bold text-slate-800 block">
                  2. Enter 6-digit code generated:
                </span>
                <input
                  type="text"
                  placeholder="000000"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full bg-white border border-slate-200 text-center font-mono text-base font-bold rounded-xl p-2 outline-hidden focus:border-emerald-700"
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setMfaSecret(null)}
                    className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
                  >
                    Verify & Activate
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Active Sessions */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Laptop className="w-4 h-4 text-emerald-700" />
                <span>Active Login Sessions</span>
              </div>
              <button
                onClick={fetchSessions}
                className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                Refresh
              </button>
            </div>

            {sessions.length === 0 ? (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 flex items-center justify-between">
                <span>Current Browser Session (Windows / Chrome)</span>
                <span className="text-emerald-700 font-bold text-[10px]">Active</span>
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.map((ses) => (
                  <div
                    key={ses.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 block truncate max-w-xs">
                        {ses.deviceInfo || 'Desktop Browser Session'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        IP: {ses.ipAddress || '127.0.0.1'} • {new Date(ses.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <button
                      onClick={() => revokeSession(ses.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Revoke session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sign Out CTA */}
          <div className="bg-red-50/50 rounded-3xl p-5 border border-red-200/80 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-red-900">Sign Out of Session</h4>
              <p className="text-[11px] text-red-700 mt-0.5">Clears stored authentication tokens on this device.</p>
            </div>
            <button
              onClick={() => logout()}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

