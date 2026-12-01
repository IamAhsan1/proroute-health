import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Mail,
  Shield,
  Copy,
  Check,
  AlertCircle,
  Activity,
  Trash2,
  Clock,
  CheckCircle2,
  Users,
  Ban,
  RotateCcw,
} from 'lucide-react';
import { api, AdminInvitationItem, AdminStaffItem, UserProfile } from '../../../api/client';

export interface AdminTeamManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: UserProfile | null;
}

export const AdminTeamManagementModal: React.FC<AdminTeamManagementModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'invite' | 'staff' | 'history'>('staff');

  // Form State
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successLink, setSuccessLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Staff State
  const [staffList, setStaffList] = useState<AdminStaffItem[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);
  const [staffError, setStaffError] = useState<string | null>(null);
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);

  // History State
  const [invitations, setInvitations] = useState<AdminInvitationItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const fetchStaff = async () => {
    setIsLoadingStaff(true);
    setStaffError(null);
    try {
      const res = await api.listAdminStaff();
      setStaffList(res.data || []);
    } catch (err: any) {
      setStaffError(err?.message || 'Failed to load staff list.');
    } finally {
      setIsLoadingStaff(false);
    }
  };

  const fetchInvitations = async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const res = await api.listAdminInvitations();
      setInvitations(res.data || []);
    } catch (err: any) {
      setHistoryError(err?.message || 'Failed to load invitations.');
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStaff();
      fetchInvitations();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleStaffStatus = async (staffMember: AdminStaffItem) => {
    const newStatus = staffMember.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const confirmText =
      newStatus === 'SUSPENDED'
        ? `Are you sure you want to suspend administrator "${staffMember.email}"? They will be immediately blocked from logging into the administrative console.`
        : `Reactivate administrator account for "${staffMember.email}"?`;

    if (!window.confirm(confirmText)) return;

    setActionInProgressId(staffMember.id);
    try {
      await api.updateAdminStaffStatus(staffMember.id, newStatus);
      await fetchStaff();
    } catch (err: any) {
      alert(err?.message || 'Failed to update administrator status.');
    } finally {
      setActionInProgressId(null);
    }
  };

  const handleDeleteStaff = async (staffMember: AdminStaffItem) => {
    const confirmText = `Are you sure you want to PERMANENTLY REMOVE admin account for "${staffMember.email}"? This action revokes all administrative access immediately.`;
    if (!window.confirm(confirmText)) return;

    setActionInProgressId(staffMember.id);
    try {
      await api.deleteAdminStaff(staffMember.id);
      await fetchStaff();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete administrator.');
    } finally {
      setActionInProgressId(null);
    }
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessLink(null);

    try {
      const res = await api.inviteAdmin({ email: email.trim(), role });
      setEmail('');
      setSuccessLink(
        `${window.location.origin}/admin/accept-invite?token=${(res.data as any).token || ''}`
      );
      fetchInvitations();
      fetchStaff();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to send invitation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await api.revokeAdminInvitation(id);
      fetchInvitations();
    } catch (err: any) {
      alert(err?.message || 'Failed to revoke invitation.');
    }
  };

  const handleCopyLink = () => {
    if (successLink) {
      navigator.clipboard.writeText(successLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl bg-surface-container border border-outline-variant/30 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-outline-variant/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-headline font-bold text-on-surface">
                Operations Staff &amp; Team Access
              </h2>
              <p className="text-xs text-on-surface-variant">
                Invite administrative officers and manage platform governance access.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-outline hover:text-on-surface hover:bg-surface-container-highest active:scale-95 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-outline-variant/20 px-6 bg-surface-container-low/50">
          <button
            onClick={() => {
              setActiveTab('staff');
              fetchStaff();
            }}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'staff'
                ? 'border-primary text-primary'
                : 'border-transparent text-outline hover:text-on-surface'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Active Staff ({staffList.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('invite')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'invite'
                ? 'border-primary text-primary'
                : 'border-transparent text-outline hover:text-on-surface'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite Administrator</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('history');
              fetchInvitations();
            }}
            className={`py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'history'
                ? 'border-primary text-primary'
                : 'border-transparent text-outline hover:text-on-surface'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Past Invitations ({invitations.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'staff' ? (
            <div className="flex flex-col gap-3">
              {isLoadingStaff ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-outline">
                  <Activity className="w-5 h-5 animate-spin text-primary" />
                  <span className="text-xs">Loading operational staff...</span>
                </div>
              ) : staffError ? (
                <div className="p-3 rounded-lg bg-error/10 text-error text-xs">{staffError}</div>
              ) : staffList.length === 0 ? (
                <div className="py-12 text-center text-outline text-xs">
                  No administrators registered yet.
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/20">
                  {staffList.map((staff) => {
                    const isSelf = currentUser?.id === staff.id;
                    const isSuper = staff.role === 'SUPER_ADMIN';
                    const isSuspended = staff.status === 'SUSPENDED';

                    return (
                      <div key={staff.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-on-surface truncate">
                              {staff.patient?.name || staff.email}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                                isSuper
                                  ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                                  : 'bg-primary/10 text-primary border border-primary/20'
                              }`}
                            >
                              {staff.role}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                                isSuspended
                                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                              }`}
                            >
                              {staff.status}
                            </span>
                            {isSelf && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-sans font-medium bg-surface-container-highest text-on-surface-variant">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-outline truncate">{staff.email}</span>
                          <span className="text-[10px] text-outline/80">
                            Member since {new Date(staff.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {!isSelf && !isSuper && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleToggleStaffStatus(staff)}
                              disabled={actionInProgressId === staff.id}
                              title={isSuspended ? 'Reactivate administrator' : 'Suspend administrator'}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
                                isSuspended
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                                  : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
                              }`}
                            >
                              {isSuspended ? (
                                <>
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Reactivate</span>
                                </>
                              ) : (
                                <>
                                  <Ban className="w-3.5 h-3.5" />
                                  <span>Suspend</span>
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handleDeleteStaff(staff)}
                              disabled={actionInProgressId === staff.id}
                              title="Delete administrator account"
                              className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error/10 transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'invite' ? (
            <div className="flex flex-col gap-5">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error flex items-start gap-2.5 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="flex-1 leading-relaxed">{errorMessage}</span>
                </div>
              )}

              {successLink && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex flex-col gap-2.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Invitation successfully dispatched!</span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    An activation email was sent. You can also share the direct invite link with the recipient:
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="text"
                      readOnly
                      value={successLink}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-surface-container-highest/60 border border-emerald-500/30 text-on-surface font-mono text-[11px] truncate outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs flex items-center gap-1.5 shrink-0 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSendInvite} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="staff-email" className="text-xs font-medium text-on-surface">
                    Recipient Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="staff-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. sarah.khan@curalink.health"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all placeholder:text-outline/60 outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-outline">
                    The recipient will receive a one-time cryptographic invitation token valid for 48 hours.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="staff-role" className="text-xs font-medium text-on-surface">
                    Administrative Scope &amp; Role
                  </label>
                  <div className="relative">
                    <Shield className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="staff-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-highest/50 border border-outline-variant/40 focus:border-primary focus:ring-1 focus:ring-primary text-on-surface text-sm transition-all outline-none"
                    >
                      <option value="ADMIN">ADMIN — Doctor Verification &amp; Clinical Operations</option>
                      <option value="SUPER_ADMIN">SUPER_ADMIN — Full Platform Governance &amp; Access Controls</option>
                    </select>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-surface-container-highest/60 border border-outline-variant/20 text-[11px] text-outline leading-relaxed">
                  <span className="font-semibold text-on-surface">HIPAA Audit Compliance:</span> Invitations are recorded in the system audit logs. The recipient will be required to configure a unique password and verify email ownership prior to gateway access.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-1 py-3 px-4 rounded-xl bg-primary hover:bg-primary/90 text-on-primary text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Activity className="w-4 h-4 animate-spin" />
                      <span>Dispatching Invitation...</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Send Administrative Invitation</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {isLoadingHistory ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-outline">
                  <Activity className="w-5 h-5 animate-spin text-primary" />
                  <span className="text-xs">Loading invitation logs...</span>
                </div>
              ) : historyError ? (
                <div className="p-3 rounded-lg bg-error/10 text-error text-xs">{historyError}</div>
              ) : invitations.length === 0 ? (
                <div className="py-12 text-center text-outline text-xs">
                  No administrative invitations sent yet.
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/20">
                  {invitations.map((inv) => (
                    <div key={inv.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-on-surface truncate">
                            {inv.email}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-surface-container-highest text-primary">
                            {inv.role}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                              inv.status === 'ACCEPTED'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : inv.status === 'PENDING'
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'bg-slate-500/10 text-slate-500'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-outline">
                          Invited by {inv.invitedBy.name || inv.invitedBy.email} on{' '}
                          {new Date(inv.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {inv.status === 'PENDING' && (
                        <button
                          onClick={() => handleRevoke(inv.id)}
                          title="Revoke pending invitation"
                          className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
