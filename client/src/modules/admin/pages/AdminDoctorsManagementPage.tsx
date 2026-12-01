import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { doctorService, PendingDoctor } from '../../../services/doctor.service';
import { UserProfile } from '../../../api/client';
import { UserAvatar } from '../../../components/UserAvatar';
import { DoctorApplicationDetailsModal } from '../components/DoctorApplicationDetailsModal';
import {
  Stethoscope,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Eye,
  Ban,
  RotateCcw,
} from 'lucide-react';
import { Button, Badge } from '../../../components/ui';

interface AdminDoctorsManagementPageProps {
  currentUser: UserProfile | null;
}

export const AdminDoctorsManagementPage: React.FC<AdminDoctorsManagementPageProps> = ({ currentUser }) => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [inspectingDoctor, setInspectingDoctor] = useState<PendingDoctor | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1. Fetch all doctors with filter & search
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['adminAllDoctors', statusFilter, searchTerm],
    queryFn: () =>
      doctorService.getAllDoctors({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        search: searchTerm.trim() || undefined,
        page: 1,
        limit: 50,
      }),
    enabled: !!currentUser && (currentUser.role === 'ADMIN' || currentUser.role === 'SUPER_ADMIN'),
    staleTime: 5000,
  });

  const doctors = data?.doctors || [];

  // 2. Suspend Mutation
  const suspendMutation = useMutation({
    mutationFn: (id: string) => doctorService.suspendDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAllDoctors'] });
      queryClient.invalidateQueries({ queryKey: ['approvedDoctors'] });
      setActionFeedback({
        type: 'success',
        text: 'Doctor has been suspended and removed from the public directory.',
      });
    },
    onError: (err: any) => {
      setActionFeedback({
        type: 'error',
        text: err.response?.data?.message || err.response?.data?.error || 'Failed to suspend doctor',
      });
    },
  });

  // 3. Reactivate Mutation
  const reactivateMutation = useMutation({
    mutationFn: (id: string) => doctorService.reactivateDoctor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAllDoctors'] });
      queryClient.invalidateQueries({ queryKey: ['approvedDoctors'] });
      setActionFeedback({
        type: 'success',
        text: 'Doctor has been reactivated and restored to the public directory.',
      });
    },
    onError: (err: any) => {
      setActionFeedback({
        type: 'error',
        text: err.response?.data?.message || err.response?.data?.error || 'Failed to reactivate doctor',
      });
    },
  });

  if (!currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
    return (
      <div className="w-full min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-error/10 border border-error/20 flex items-center justify-center text-error mb-4">
          <Ban className="w-8 h-8" />
        </div>
        <h2 className="font-headline font-bold text-xl text-on-surface">Restricted Privilege Area</h2>
        <p className="text-on-surface-variant text-sm mt-1 max-w-sm">
          You do not have administrative privileges to manage doctor rosters.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide w-fit mb-2">
            <Stethoscope className="w-3.5 h-3.5" />
            CLINICAL ROSTER GOVERNANCE
          </div>
          <h1 className="font-headline font-bold text-2xl sm:text-3xl text-on-surface">
            Doctor Accounts &amp; Suspension Management
          </h1>
          <p className="text-on-surface-variant text-xs sm:text-sm mt-1 max-w-3xl">
            Monitor all registered practitioners across the platform. Suspend accounts to revoke login access and delist from public directory, or reactivate compliant doctors.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-1.5 text-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-primary' : ''}`} />
          {isFetching ? 'Refreshing...' : 'Refresh List'}
        </Button>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm font-medium border flex items-center justify-between animate-in fade-in duration-200 ${
            actionFeedback.type === 'success'
              ? 'bg-primary/10 border-primary/40 text-primary'
              : 'bg-error/10 border-error/40 text-error'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionFeedback.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-primary" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 text-error" />
            )}
            <span>{actionFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-outline hover:text-on-surface text-xs focus-visible:outline-none"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-surface-container border border-surface-container-highest flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by doctor name, license or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/30 text-xs text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <span className="text-xs text-outline font-medium flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            Status:
          </span>
          {['ALL', 'APPROVED', 'SUSPENDED', 'PENDING', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                statusFilter === st
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-surface-container border border-surface-container-highest rounded-2xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 bg-surface-container-high/60 border-b border-surface-container-highest flex items-center justify-between">
          <h3 className="font-headline font-bold text-sm text-on-surface flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-primary" />
            Registered Doctors Directory ({doctors.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-outline animate-pulse text-xs font-mono">
            Loading doctors directory...
          </div>
        ) : isError ? (
          <div className="p-12 text-center text-error text-xs">
            Failed to load doctors: {(error as any)?.message || 'Unknown error'}
          </div>
        ) : doctors.length === 0 ? (
          <div className="p-12 text-center text-outline text-xs">
            No doctors found matching the current filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-semibold text-[12px] border-b border-surface-container-highest">
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">License &amp; Board</th>
                  <th className="py-3 px-4">Specialty</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Account Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-highest/50">
                {doctors.map((doc) => {
                  const doctorName = doc.user?.name || (doc as any).name || 'Dr. Practitioner';
                  const doctorEmail = doc.user?.email || (doc as any).email || 'No email';
                  const isSuspended = (doc.user?.status || doc.status) === 'SUSPENDED';
                  const isApproved = doc.verificationStatus === 'APPROVED';

                  return (
                    <tr key={doc.id} className="hover:bg-surface-container-high/40 transition-colors">
                      {/* Identity */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            userId={doc.user?.id || doc.userId}
                            avatarKey={doc.user?.avatarUrl || doc.avatarUrl}
                            name={doctorName}
                            className="w-10 h-10 rounded-xl border border-primary/20 shrink-0 shadow-sm"
                            fallbackClassName="text-xs font-bold bg-primary/10 text-primary"
                          />
                          <div className="flex flex-col min-w-0 max-w-xs">
                            <span className="font-semibold text-on-surface text-sm truncate">{doctorName}</span>
                            <span className="text-[11px] text-outline font-mono truncate">{doctorEmail}</span>
                          </div>
                        </div>
                      </td>

                      {/* License */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span className="font-mono font-bold text-on-surface">
                            {doc.licenseNumber || <span className="text-error italic">Not Provided</span>}
                          </span>
                          <span className="text-[11px] text-outline truncate">{doc.medicalBoard || 'Unspecified'}</span>
                        </div>
                      </td>

                      {/* Specialty */}
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 rounded bg-secondary/10 text-secondary font-medium text-xs">
                          {doc.specialty?.name || 'General'}
                        </span>
                      </td>

                      {/* Verification Status */}
                      <td className="py-4 px-4">
                        <Badge
                          variant={
                            doc.verificationStatus === 'APPROVED'
                              ? 'default'
                              : doc.verificationStatus === 'REJECTED'
                              ? 'destructive'
                              : 'secondary'
                          }
                          className="text-[10px]"
                        >
                          {doc.verificationStatus}
                        </Badge>
                      </td>

                      {/* Account Operational Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            isSuspended
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                          }`}
                        >
                          {isSuspended ? (
                            <>
                              <Ban className="w-3 h-3" />
                              SUSPENDED
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              ACTIVE
                            </>
                          )}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setInspectingDoctor(doc)}
                            className="gap-1 text-xs text-primary hover:bg-primary/10 h-8"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Details
                          </Button>

                          {isApproved && !isSuspended && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Are you sure you want to SUSPEND Dr. ${doctorName}? Their login will be blocked and they will be removed from public search.`
                                  )
                                ) {
                                  suspendMutation.mutate(doc.id);
                                }
                              }}
                              disabled={suspendMutation.isPending}
                              className="gap-1 text-xs text-amber-600 border-amber-500/30 hover:bg-amber-500/10 h-8"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              Suspend
                            </Button>
                          )}

                          {isApproved && isSuspended && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Reactivate Dr. ${doctorName}'s account? They will be restored to public directory.`
                                  )
                                ) {
                                  reactivateMutation.mutate(doc.id);
                                }
                              }}
                              disabled={reactivateMutation.isPending}
                              className="gap-1 text-xs text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10 h-8"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reactivate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect Application Details Modal */}
      {inspectingDoctor && (
        <DoctorApplicationDetailsModal
          doctor={inspectingDoctor}
          onClose={() => setInspectingDoctor(null)}
          onApprove={() => {}}
          isApproving={false}
          onStartReject={() => {}}
          onSuspend={(id) => suspendMutation.mutate(id)}
          onReactivate={(id) => reactivateMutation.mutate(id)}
        />
      )}
    </div>
  );
};

export default AdminDoctorsManagementPage;
