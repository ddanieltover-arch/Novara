/**
 * Novara Financial — Support Operations Workspace
 * Stage 2, Prompt 11 (Persistent Support Ticketing Integration)
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  LifeBuoy,
  Search,
  Users,
  Wallet,
  ArrowRightLeft,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  MessageSquare,
  Clock,
  Shield,
  UserCheck,
  Send,
  Loader2,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react';
import { SupportTicketRecord, SupportTicketStatus } from '@novara/shared';
import { useCustomerAuth } from '../../context/CustomerAuthContext.tsx';

export const SupportOperations: React.FC = () => {
  const { apiClient, user } = useCustomerAuth();
  const [workspaceTab, setWorkspaceTab] = useState<'TICKETS' | 'DOSSIER'>('TICKETS');

  // Tickets state
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketRecord | null>(null);
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [ticketSearch, setTicketSearch] = useState<string>('');

  // Ticket mutation state
  const [staffList, setStaffList] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [statusReason, setStatusReason] = useState<string>('');
  const [staffReply, setStaffReply] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Customer dossier lookup state
  const [lookupQuery, setLookupQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [customerResult, setCustomerResult] = useState<any | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const isReadOnly = user?.role === 'READ_ONLY_AUDITOR';

  // Load tickets
  const fetchTickets = useCallback(async () => {
    setIsLoadingTickets(true);
    setActionError(null);
    try {
      const res = await apiClient.getAdminSupportTickets({
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        search: ticketSearch.trim() || undefined,
      });
      if (res.success && res.data) {
        setTickets(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load admin support tickets', err);
    } finally {
      setIsLoadingTickets(false);
    }
  }, [apiClient, statusFilter, categoryFilter, ticketSearch]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Load staff list for assignment
  useEffect(() => {
    async function loadStaff() {
      try {
        const res = await apiClient.getAdminStaff();
        if (res.success && res.data) {
          setStaffList(res.data);
        }
      } catch (err) {
        // Safe ignore
      }
    }
    loadStaff();
  }, [apiClient]);

  const loadTicketDetail = async (id: string) => {
    setIsLoadingTickets(true);
    setActionError(null);
    try {
      const res = await apiClient.getAdminSupportTicketById(id);
      if (res.success && res.data) {
        setSelectedTicket(res.data);
      }
    } catch (err: any) {
      alert(err?.message || 'Failed to load ticket detail.');
    } finally {
      setIsLoadingTickets(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedTicket || !selectedStaffId || isReadOnly) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      const res = await apiClient.assignAdminSupportTicket(selectedTicket.id, selectedStaffId);
      if (res.success) {
        await loadTicketDetail(selectedTicket.id);
        fetchTickets();
      }
    } catch (err: any) {
      setActionError(err?.message || 'Failed to assign ticket.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedTicket || isReadOnly) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      const res = await apiClient.updateAdminSupportTicketStatus(
        selectedTicket.id,
        newStatus,
        statusReason.trim() || undefined,
      );
      if (res.success) {
        setStatusReason('');
        await loadTicketDetail(selectedTicket.id);
        fetchTickets();
      }
    } catch (err: any) {
      setActionError(err?.message || 'Failed to update ticket status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendStaffReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !staffReply.trim() || isReadOnly) return;
    setIsUpdating(true);
    setActionError(null);
    try {
      const res = await apiClient.addAdminSupportMessage(selectedTicket.id, staffReply.trim());
      if (res.success) {
        setStaffReply('');
        await loadTicketDetail(selectedTicket.id);
      }
    } catch (err: any) {
      setActionError(err?.message || 'Failed to send staff response.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setCustomerResult(null);

    try {
      const res = await apiClient.getAdminCustomers({ search: lookupQuery.trim() });
      if (res.success && res.data && res.data.length > 0) {
        const found = res.data[0];
        const detailRes = await apiClient.getAdminCustomerById(found.id);
        if (detailRes.success && detailRes.data) {
          setCustomerResult(detailRes.data);
        } else {
          setCustomerResult({ user: found, accounts: found.accounts || [], recentTransfers: [] });
        }
      } else {
        setSearchError(`No customer found matching '${lookupQuery}'. Verify customer ID or email address.`);
      }
    } catch (err: any) {
      setSearchError(err?.message || 'Error executing support lookup');
    } finally {
      setIsSearching(false);
    }
  };

  const getStatusBadge = (status: SupportTicketStatus) => {
    switch (status) {
      case 'OPEN':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-950 text-blue-400 border border-blue-800">OPEN</span>;
      case 'IN_PROGRESS':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-800">IN PROGRESS</span>;
      case 'WAITING_FOR_CUSTOMER':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-400 border border-purple-800">WAITING FOR CUSTOMER</span>;
      case 'RESOLVED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">RESOLVED</span>;
      case 'CLOSED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-slate-400 border border-slate-700">CLOSED</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Support Operations & Customer Resolution</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-teal-950 text-teal-400 border border-teal-800">
              OPERATIONAL WORKSPACE
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage inquiry tickets, respond to customer issues, assign staff agents, and inspect dossier histories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedTicket(null);
              setWorkspaceTab('TICKETS');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors cursor-pointer ${
              workspaceTab === 'TICKETS'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Support Tickets ({tickets.length})
          </button>
          <button
            onClick={() => {
              setSelectedTicket(null);
              setWorkspaceTab('DOSSIER');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors cursor-pointer ${
              workspaceTab === 'DOSSIER'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Dossier Lookup
          </button>
        </div>
      </div>

      {isReadOnly && (
        <div className="p-3 bg-amber-950/40 border border-amber-800/80 rounded-xl text-xs text-amber-300 font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>READ_ONLY_AUDITOR role active. Mutative actions (assignment, status changes, replies) are disabled.</span>
        </div>
      )}

      {/* TAB 1: SUPPORT TICKETS QUEUE */}
      {workspaceTab === 'TICKETS' && (
        <div className="space-y-4">
          {selectedTicket ? (
            /* Ticket Detail & Resolution Panel */
            <div className="space-y-4">
              <button
                onClick={() => setSelectedTicket(null)}
                className="flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 font-mono cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Support Queue</span>
              </button>

              {actionError && (
                <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-300 font-mono">
                  {actionError}
                </div>
              )}

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-6">
                {/* Header Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-teal-400">{selectedTicket.ticketReference}</span>
                      {getStatusBadge(selectedTicket.status)}
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {selectedTicket.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        Priority: {selectedTicket.priority}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-white mt-1">{selectedTicket.subject}</h2>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Customer: {selectedTicket.customerEmail || selectedTicket.customerId} • Created: {new Date(selectedTicket.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => loadTicketDetail(selectedTicket.id)}
                    className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 cursor-pointer self-start sm:self-auto"
                    title="Refresh"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Staff Assignment & Status Transition Bar */}
                {!isReadOnly && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-900/60 border border-slate-800 rounded-xl font-mono text-xs">
                    {/* Assignment */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Assign Staff Agent</label>
                      <div className="flex gap-2">
                        <select
                          value={selectedStaffId || selectedTicket.assignedStaffId || ''}
                          onChange={(e) => setSelectedStaffId(e.target.value)}
                          className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-teal-600"
                        >
                          <option value="">Select Staff...</option>
                          {staffList.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.email} ({st.role})
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={handleAssign}
                          disabled={isUpdating || !selectedStaffId}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg font-bold text-xs cursor-pointer disabled:opacity-40"
                        >
                          Assign
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Current: {selectedTicket.assignedStaffEmail || 'Unassigned'}
                      </p>
                    </div>

                    {/* Status Transitions */}
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase text-slate-400 font-bold">Update Status</label>
                      <input
                        type="text"
                        placeholder="Optional status transition reason..."
                        value={statusReason}
                        onChange={(e) => setStatusReason(e.target.value)}
                        className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-teal-600 mb-2"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTicket.status === 'OPEN' && (
                          <>
                            <button
                              onClick={() => handleStatusChange('IN_PROGRESS')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-amber-900/60 hover:bg-amber-800 text-amber-200 rounded border border-amber-700 text-[10px] font-bold cursor-pointer"
                            >
                              Move to IN PROGRESS
                            </button>
                            <button
                              onClick={() => handleStatusChange('CLOSED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 text-[10px] font-bold cursor-pointer"
                            >
                              Close
                            </button>
                          </>
                        )}
                        {selectedTicket.status === 'IN_PROGRESS' && (
                          <>
                            <button
                              onClick={() => handleStatusChange('WAITING_FOR_CUSTOMER')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-purple-900/60 hover:bg-purple-800 text-purple-200 rounded border border-purple-700 text-[10px] font-bold cursor-pointer"
                            >
                              Wait for Customer
                            </button>
                            <button
                              onClick={() => handleStatusChange('RESOLVED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded border border-emerald-700 text-[10px] font-bold cursor-pointer"
                            >
                              Mark RESOLVED
                            </button>
                            <button
                              onClick={() => handleStatusChange('CLOSED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 text-[10px] font-bold cursor-pointer"
                            >
                              Close
                            </button>
                          </>
                        )}
                        {selectedTicket.status === 'WAITING_FOR_CUSTOMER' && (
                          <>
                            <button
                              onClick={() => handleStatusChange('IN_PROGRESS')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-amber-900/60 hover:bg-amber-800 text-amber-200 rounded border border-amber-700 text-[10px] font-bold cursor-pointer"
                            >
                              Resume IN PROGRESS
                            </button>
                            <button
                              onClick={() => handleStatusChange('RESOLVED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 rounded border border-emerald-700 text-[10px] font-bold cursor-pointer"
                            >
                              Mark RESOLVED
                            </button>
                            <button
                              onClick={() => handleStatusChange('CLOSED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 text-[10px] font-bold cursor-pointer"
                            >
                              Close
                            </button>
                          </>
                        )}
                        {selectedTicket.status === 'RESOLVED' && (
                          <>
                            <button
                              onClick={() => handleStatusChange('CLOSED')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 text-[10px] font-bold cursor-pointer"
                            >
                              Close Permanently
                            </button>
                            <button
                              onClick={() => handleStatusChange('OPEN')}
                              disabled={isUpdating}
                              className="px-2.5 py-1 bg-blue-900/60 hover:bg-blue-800 text-blue-200 rounded border border-blue-700 text-[10px] font-bold cursor-pointer"
                            >
                              Reopen
                            </button>
                          </>
                        )}
                        {selectedTicket.status === 'CLOSED' && (
                          <span className="text-[10px] text-slate-500 italic">Ticket is permanently closed.</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Description Dossier */}
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-500 font-mono">Customer Inquiry:</span>
                  <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{selectedTicket.description}</p>
                </div>

                {/* Messages Feed */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase font-mono text-slate-400">
                    Message Thread ({selectedTicket.messages?.length || 0})
                  </h3>

                  <div className="space-y-2.5">
                    {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
                      selectedTicket.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3.5 rounded-xl border text-xs font-mono ${
                            m.isStaff
                              ? 'bg-teal-950/40 border-teal-800 text-teal-100 ml-6 sm:ml-12'
                              : 'bg-slate-900 border-slate-800 text-slate-300 mr-6 sm:mr-12'
                          }`}
                        >
                          <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800/60 text-[10px]">
                            <span className="font-bold text-slate-300">
                              {m.isStaff ? `Staff (${m.senderEmail || m.senderRole})` : `Customer (${m.senderEmail || 'Customer'})`}
                            </span>
                            <span className="text-slate-500">
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="font-sans whitespace-pre-wrap leading-relaxed">{m.message}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500 italic font-mono">No messages in thread.</p>
                    )}
                  </div>
                </div>

                {/* Staff Response Composer */}
                {!isReadOnly && selectedTicket.status !== 'CLOSED' && (
                  <form onSubmit={handleSendStaffReply} className="pt-4 border-t border-slate-800 flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Type official staff response to customer..."
                      value={staffReply}
                      onChange={(e) => setStaffReply(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-600 font-mono"
                    />
                    <button
                      type="submit"
                      disabled={isUpdating || !staffReply.trim()}
                      className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer disabled:opacity-40"
                    >
                      {isUpdating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      <span>Respond</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* Tickets Queue Table */
            <div className="space-y-4">
              {/* Filter controls */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between font-mono text-xs">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by ref or subject..."
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-600"
                  />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Status:</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-600"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="WAITING_FOR_CUSTOMER">Waiting</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-500">Category:</span>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-600"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="TRANSFERS_PAYMENTS">Transfers</option>
                      <option value="ACCOUNT_ACCESS">Account Access</option>
                      <option value="COMPLIANCE_KYC">Compliance</option>
                      <option value="TECHNICAL_SUPPORT">Technical</option>
                      <option value="GENERAL_INQUIRY">General</option>
                    </select>
                  </div>

                  <button
                    onClick={fetchTickets}
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-slate-800 cursor-pointer"
                    title="Refresh"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTickets ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Tickets Table */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden font-mono text-xs">
                {isLoadingTickets ? (
                  <div className="p-8 text-center text-slate-500">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-teal-400" />
                    <span>Loading support ticket queue...</span>
                  </div>
                ) : tickets.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 italic">
                    No tickets found matching current filters.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase bg-slate-900/40">
                          <th className="py-2.5 px-4">Ref</th>
                          <th className="py-2.5 px-4">Subject</th>
                          <th className="py-2.5 px-4">Category</th>
                          <th className="py-2.5 px-4">Priority</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4">Assigned To</th>
                          <th className="py-2.5 px-4">Created</th>
                          <th className="py-2.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {tickets.map((t) => (
                          <tr
                            key={t.id}
                            onClick={() => loadTicketDetail(t.id)}
                            className="hover:bg-slate-900/50 transition-colors cursor-pointer"
                          >
                            <td className="py-3 px-4 font-bold text-teal-400 whitespace-nowrap">{t.ticketReference}</td>
                            <td className="py-3 px-4 text-slate-200 font-sans max-w-xs truncate">{t.subject}</td>
                            <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{t.category}</td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span
                                className={`text-[10px] font-bold ${
                                  t.priority === 'URGENT'
                                    ? 'text-rose-400'
                                    : t.priority === 'HIGH'
                                    ? 'text-amber-400'
                                    : 'text-slate-400'
                                }`}
                              >
                                {t.priority}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">{getStatusBadge(t.status)}</td>
                            <td className="py-3 px-4 text-slate-400 whitespace-nowrap truncate max-w-[120px]">
                              {t.assignedStaffEmail || 'Unassigned'}
                            </td>
                            <td className="py-3 px-4 text-slate-500 whitespace-nowrap text-[10px]">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4 text-right text-teal-400 hover:text-teal-300 font-semibold whitespace-nowrap">
                              Inspect →
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMER RAPID LOOKUP BAR & DOSSIER */}
      {workspaceTab === 'DOSSIER' && (
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2">
              Customer Account & Ledger Dossier Lookup
            </h3>
            <p className="text-xs text-slate-400 mb-4 font-mono">
              Enter customer ID (e.g. <span className="font-mono text-emerald-400">usr-ind-001</span>) or registered email address:
            </p>

            <form onSubmit={handleLookup} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="individual@novara.dev or usr-ind-001..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-600 font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 cursor-pointer disabled:opacity-40"
              >
                {isSearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <span>Search Customer</span>}
              </button>
            </form>

            {searchError && (
              <div className="mt-3 p-3 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-300 font-mono">
                {searchError}
              </div>
            )}
          </div>

          {/* Lookup Result Dossier */}
          {customerResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 space-y-6 animate-in fade-in zoom-in-95 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="text-sm font-bold text-white">{customerResult.user.email}</div>
                  <div className="text-slate-500 text-[10px]">Customer ID: {customerResult.user.id}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400 font-semibold text-[10px]">
                  {customerResult.user.status}
                </span>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <div className="text-[10px] text-slate-500 uppercase">Role Type</div>
                  <div className="text-slate-200 font-bold mt-1">{customerResult.user.role}</div>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <div className="text-[10px] text-slate-500 uppercase">Jurisdiction</div>
                  <div className="text-slate-200 font-bold mt-1">{customerResult.user.market}</div>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <div className="text-[10px] text-slate-500 uppercase">KYC State</div>
                  <div className="text-emerald-400 font-bold mt-1">
                    {customerResult.onboarding?.status || 'NOT_STARTED'}
                  </div>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                  <div className="text-[10px] text-slate-500 uppercase">Governed Accounts</div>
                  <div className="text-slate-200 font-bold mt-1">{customerResult.accounts.length} linked</div>
                </div>
              </div>

              {/* Accounts List */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
                  <Wallet className="w-3.5 h-3.5 text-teal-400" />
                  <span>Customer Accounts & Balances</span>
                </h4>
                <div className="space-y-2">
                  {customerResult.accounts.map((acc: any) => (
                    <div
                      key={acc.id}
                      className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-200">{acc.accountNumber}</span>
                        <span className="text-slate-500 text-[10px] ml-2">({acc.currency})</span>
                        <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          {acc.status}
                        </span>
                      </div>
                      <div className="font-bold text-emerald-400">
                        {acc.currency} {acc.balance?.netBalance || acc.balance}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
