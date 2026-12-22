/**
 * Novara Financial — KYC & Compliance Workspace
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCheck,
  Eye,
  RefreshCw,
  X,
  FileText,
  Clock,
  Lock,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const ComplianceWorkspace: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review modal state
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'APPROVE' | 'REJECT' | 'REQUEST_ADDITIONAL_INFO'>('APPROVE');
  const [approvedTier, setApprovedTier] = useState<'TIER_1_BASIC' | 'TIER_2_ENHANCED' | 'TIER_3_FULL'>('TIER_1_BASIC');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ success?: string; error?: string } | null>(null);

  const canReview = user?.role === 'SUPER_ADMIN' || user?.role === 'COMPLIANCE_OFFICER';

  const fetchApplications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminComplianceApplications();
      if (res.success && res.data) {
        setApplications(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list compliance applications');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with compliance engine');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const handleOpenReview = (app: any) => {
    setSelectedApp(app);
    setReviewDecision('APPROVE');
    setApprovedTier(app.targetTier || 'TIER_1_BASIC');
    setReviewNotes('');
    setRejectionReason('');
    setFeedback(null);
  };

  const handleCommitReview = async () => {
    if (!selectedApp) return;
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await apiClient.reviewComplianceApplication(selectedApp.id, {
        decision: reviewDecision,
        reviewNotes: reviewNotes || `Compliance review executed by ${user?.email}`,
        rejectionReason: reviewDecision === 'REJECT' ? rejectionReason || 'Failed simulated document verification' : undefined,
        approvedTier: reviewDecision === 'APPROVE' ? approvedTier : undefined,
      });

      if (res.success) {
        setFeedback({ success: `Application decision '${reviewDecision}' recorded successfully` });
        setTimeout(() => {
          setSelectedApp(null);
          fetchApplications();
        }, 1200);
      } else {
        setFeedback({ error: (res as any).error?.message || 'Failed to submit compliance review' });
      }
    } catch (err: any) {
      setFeedback({ error: err?.message || 'Error communicating with compliance endpoint' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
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
        return 'bg-slate-900 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>KYC & Compliance Operations Workspace</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800">
              AUDITED
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review simulated identity disclosures, verify jurisdictional compliance, and issue tier clearances.
          </p>
        </div>

        {!canReview && (
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-950/60 border border-amber-800 text-amber-300 text-xs">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Review actions require COMPLIANCE_OFFICER or SUPER_ADMIN</span>
          </div>
        )}
      </div>

      {/* Applications Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-500 mb-2" />
          <span className="text-xs">Querying compliance intake applications...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : applications.length === 0 ? (
        <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-xl text-slate-400">
          <ShieldCheck className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-300">No Applications Pending Review</div>
          <div className="text-xs text-slate-500 mt-1">All onboarding dossiers have been evaluated.</div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Application ID</th>
                  <th className="py-3.5 px-4">User Email</th>
                  <th className="py-3.5 px-4">Market</th>
                  <th className="py-3.5 px-4">Target Tier</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-200">{app.id}</div>
                      <div className="text-[10px] text-slate-500">{app.currentStep}</div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">{app.userEmail}</td>

                    <td className="py-3.5 px-4">
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
                        {app.market}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 font-semibold">{app.targetTier}</td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          app.status,
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'In Draft'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-sans">
                      <button
                        onClick={() => handleOpenReview(app)}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                          app.status === 'SUBMITTED' && canReview
                            ? 'bg-blue-600 hover:bg-blue-500 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {app.status === 'SUBMITTED' && canReview ? 'Review Application' : 'Inspect Dossier'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Compliance Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Compliance Assessment • {selectedApp.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500">Applicant Identity:</span>
                <span className="text-slate-200">{selectedApp.userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Jurisdiction:</span>
                <span className="text-slate-200">{selectedApp.market} ({selectedApp.customerType})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Target Clearance Tier:</span>
                <span className="text-blue-400 font-bold">{selectedApp.targetTier}</span>
              </div>
            </div>

            {canReview && selectedApp.status === 'SUBMITTED' ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-medium text-slate-300 block mb-1">Compliance Adjudication Decision:</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['APPROVE', 'REJECT', 'REQUEST_ADDITIONAL_INFO'] as const).map((dec) => (
                      <button
                        key={dec}
                        type="button"
                        onClick={() => setReviewDecision(dec)}
                        className={`py-2 px-2 rounded-lg font-mono text-[11px] font-semibold transition-colors border ${
                          reviewDecision === dec
                            ? dec === 'APPROVE'
                              ? 'bg-emerald-950 border-emerald-600 text-emerald-300'
                              : dec === 'REJECT'
                              ? 'bg-rose-950 border-rose-600 text-rose-300'
                              : 'bg-amber-950 border-amber-600 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {dec.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {reviewDecision === 'APPROVE' && (
                  <div>
                    <label className="font-medium text-slate-300 block mb-1">Granted Compliance Tier:</label>
                    <select
                      value={approvedTier}
                      onChange={(e) => setApprovedTier(e.target.value as any)}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 font-mono text-xs focus:outline-none focus:border-emerald-600"
                    >
                      <option value="TIER_1_BASIC">TIER_1_BASIC (Standard limits)</option>
                      <option value="TIER_2_ENHANCED">TIER_2_ENHANCED (Higher volumes)</option>
                      <option value="TIER_3_FULL">TIER_3_FULL (Institutional & VIP)</option>
                    </select>
                  </div>
                )}

                {reviewDecision === 'REJECT' && (
                  <div>
                    <label className="font-medium text-slate-300 block mb-1">Rejection Grounds (Mandatory):</label>
                    <input
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="e.g. Sanctions match, unverifiable corporate registration..."
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-rose-600"
                    />
                  </div>
                )}

                <div>
                  <label className="font-medium text-slate-300 block mb-1">Compliance Officer Notes:</label>
                  <textarea
                    rows={2}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Enter inspection remarks for the permanent audit trail..."
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>
            ) : (
              <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-xs text-slate-400 font-mono">
                <div>Current Review Status: <span className="font-bold text-white">{selectedApp.status}</span></div>
                {selectedApp.reviewNotes && <div className="mt-1">Review Notes: {selectedApp.reviewNotes}</div>}
              </div>
            )}

            {feedback?.error && (
              <div className="p-2.5 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-300">
                {feedback.error}
              </div>
            )}

            {feedback?.success && (
              <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 rounded-lg text-xs text-emerald-300 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback.success}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-2">
              <button
                disabled={isSubmitting}
                onClick={() => setSelectedApp(null)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg text-xs border border-slate-700 transition-colors"
              >
                Close
              </button>

              {canReview && selectedApp.status === 'SUBMITTED' && (
                <button
                  disabled={isSubmitting}
                  onClick={handleCommitReview}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Recording Clearance...</span>
                    </>
                  ) : (
                    <span>Commit Adjudication</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
