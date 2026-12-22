/**
 * Novara Financial — Staff Directory & RBAC Governance
 * Stage 2, Prompt 10
 */

import React, { useState, useEffect } from 'react';
import {
  UserCog,
  Shield,
  Search,
  CheckCircle2,
  Lock,
  RefreshCw,
  Key,
  Users,
} from 'lucide-react';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const StaffManagement: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [staff, setStaff] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStaff = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.getAdminStaff();
      if (res.success && res.data) {
        setStaff(res.data);
      } else {
        setError((res as any).error?.message || 'Failed to list administrative staff');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with staff directory service');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [user]);

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-purple-950 text-purple-400 border-purple-800';
      case 'COMPLIANCE_OFFICER':
        return 'bg-blue-950 text-blue-400 border-blue-800';
      case 'FINANCE_OPERATOR':
        return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'READ_ONLY_AUDITOR':
        return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'SUPPORT':
        return 'bg-teal-950 text-teal-400 border-teal-800';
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
            <span>Staff Directory & Access Governance</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {staff.length} STAFF IDENTITIES
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Role-Based Access Control (RBAC) governance, staff authorization matrix, and least-privilege enforcement.
          </p>
        </div>

        <button
          onClick={fetchStaff}
          className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Staff Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-slate-950 border border-slate-800 rounded-xl">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-500 mb-2" />
          <span className="text-xs">Querying authorized staff credentials...</span>
        </div>
      ) : error ? (
        <div className="p-6 bg-rose-950/40 border border-rose-800 rounded-xl text-rose-300 text-xs">
          {error}
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Staff Member</th>
                  <th className="py-3.5 px-4">Role Designation</th>
                  <th className="py-3.5 px-4">Jurisdiction</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Granted Permissions</th>
                  <th className="py-3.5 px-4 text-right">Provisioned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {staff.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-200">{s.email}</div>
                      <div className="text-[10px] text-slate-500">{s.id}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getRoleBadge(
                          s.role,
                        )}`}
                      >
                        {s.role}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">{s.market}</td>

                    <td className="py-3.5 px-4">
                      <span className="text-emerald-400 font-semibold">{s.status}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-md">
                        {s.permissions?.map((p: string) => (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-[9px] text-slate-400"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right text-slate-500 text-[11px]">
                      {new Date(s.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RBAC Authority Matrix Reference */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3 flex items-center space-x-2">
          <Shield className="w-4 h-4 text-purple-400" />
          <span>Role Authority & Least Privilege Matrix</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Strict operational separation enforced by backend middleware. Role assignments dictate write privileges and audit obligations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
            <div className="font-bold text-purple-400 mb-1">SUPER_ADMIN</div>
            <p className="text-slate-400 text-[11px]">
              Full administrative authority across all domains, account governance, compliance adjudication, and staff provisioning.
            </p>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
            <div className="font-bold text-blue-400 mb-1">COMPLIANCE_OFFICER</div>
            <p className="text-slate-400 text-[11px]">
              KYC tier approvals, onboarding document adjudication, account restriction freezes, and forensic audit querying.
            </p>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
            <div className="font-bold text-emerald-400 mb-1">FINANCE_OPERATOR</div>
            <p className="text-slate-400 text-[11px]">
              General ledger posting, balancing, manual journal reversal execution, account activations, and trial balance reports.
            </p>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
            <div className="font-bold text-teal-400 mb-1">SUPPORT</div>
            <p className="text-slate-400 text-[11px]">
              Customer profile lookup, transfer status resolution, account inquiries. Zero write privileges over balances or journals.
            </p>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg col-span-1 md:col-span-2">
            <div className="font-bold text-amber-400 mb-1">READ_ONLY_AUDITOR</div>
            <p className="text-slate-400 text-[11px]">
              Comprehensive read access across all platform ledgers, transactions, accounts, and audit events. All mutation endpoints (POST/PUT/PATCH/DELETE) strictly blocked with HTTP 403 Forbidden.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
