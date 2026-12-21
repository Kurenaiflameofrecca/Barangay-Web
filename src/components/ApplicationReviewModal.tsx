import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Eye,
  PackageCheck,
  XCircle,
  Printer,
  Save,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Calendar,
} from 'lucide-react';
import type { ApplicationItem } from '../types.ts';

interface ApplicationReviewModalProps {
  application: ApplicationItem | null;
  saving: boolean;
  onClose: () => void;
  onUpdate: (id: number, status: string, adminRemarks: string) => Promise<void>;
  onPrint: (app: ApplicationItem) => void;
}

const STATUS_STYLE: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-[#E8BD35] dark:border-amber-700/50',
  'Under Review': 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-700/50',
  Approved: 'bg-emerald-50 text-[#003D2B] border-[#005B3B]/30 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700/50',
  'Ready for Pickup': 'bg-emerald-50 text-[#003D2B] border-[#005B3B]/30 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700/50',
  Completed: 'bg-[#003D2B] text-white border-[#003D2B]',
  Rejected: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50',
};

export const ApplicationReviewModal: React.FC<ApplicationReviewModalProps> = ({
  application,
  saving,
  onClose,
  onUpdate,
  onPrint,
}) => {
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (application) {
      setRemarks(application.adminRemarks || '');
    }
  }, [application]);

  useEffect(() => {
    if (!application) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [application, onClose]);

  if (!application) return null;

  const submittedDate = application.createdAt
    ? new Date(application.createdAt).toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '—';

  const badgeStyle =
    STATUS_STYLE[application.status] ||
    'bg-gray-100 text-gray-800 border-gray-200 dark:bg-white/10 dark:text-gray-200';

  const handleAction = async (nextStatus: string, defaultRemark: string) => {
    const cleaned = remarks.trim();
    const useCustom = cleaned && cleaned !== (application.adminRemarks || '').trim();
    await onUpdate(application.id, nextStatus, useCustom ? cleaned : defaultRemark);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#005B3B]/20 bg-white shadow-2xl dark:border-white/15 dark:bg-[#11221C]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-[#003D2B] to-[#005B3B] px-6 py-4 text-white">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-bold text-[#E8BD35]">
                {application.trackingCode}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                {application.status}
              </span>
            </div>
            <h2 id="review-modal-title" className="mt-1 truncate font-display text-lg font-extrabold">
              Review Application — {application.serviceType}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Details Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm">
          {/* Applicant Info Grid */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#005B3B]/15 bg-[#F5F7F4] p-4 sm:grid-cols-2 dark:border-white/10 dark:bg-[#0B1612]">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Applicant Full Name
                </div>
                <div className="font-bold text-[#202020] dark:text-white">
                  {application.applicantName}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Submitted On
                </div>
                <div className="font-medium text-[#202020] dark:text-white">{submittedDate}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Email Address
                </div>
                <div className="truncate font-medium text-[#202020] dark:text-white">
                  {application.applicantEmail}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Mobile Number
                </div>
                <div className="font-medium text-[#202020] dark:text-white">
                  {application.applicantPhone}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Address & Purok
                </div>
                <div className="font-medium text-[#202020] dark:text-white">
                  {application.purok} — {application.address}
                </div>
              </div>
            </div>
          </div>

          {/* Request Details */}
          <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-white/10">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#003D2B] dark:text-[#E8BD35]">
                <FileText className="h-4 w-4" /> Document Request Details
              </span>
              <span className="font-semibold text-gray-500 dark:text-gray-400">
                Fee: <strong className="text-[#003D2B] dark:text-white">{application.feeLabel}</strong>
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 text-xs sm:grid-cols-2 dark:border-white/10">
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Purpose
                </div>
                <div className="mt-0.5 font-bold text-[#202020] dark:text-white">
                  {application.purpose}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  Additional Notes
                </div>
                <div className="mt-0.5 text-gray-700 dark:text-gray-300">
                  {application.details || 'No additional notes provided.'}
                </div>
              </div>
            </div>
          </div>

          {/* Editable Remarks */}
          <div>
            <label
              htmlFor="admin-remarks-box"
              className="mb-1.5 block text-xs font-bold text-[#003D2B] dark:text-[#E8BD35]"
            >
              Barangay Admin Remarks (visible on Track Application page)
            </label>
            <textarea
              id="admin-remarks-box"
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Write verification notes, pickup instructions, or reason for rejection..."
              className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                disabled={saving}
                onClick={() => onUpdate(application.id, application.status, remarks.trim())}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#005B3B]/25 bg-white px-3 py-1.5 text-[11px] font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-[#E8BD35]"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Remarks Only'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Decision Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-gray-200 bg-[#F5F7F4] px-6 py-4 dark:border-white/10 dark:bg-[#0B1612]">
          <div className="flex flex-wrap items-center gap-2">
            {application.status === 'Pending' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleAction(
                    'Under Review',
                    'Application is currently being verified by the Barangay Secretary.',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 transition hover:bg-sky-100 disabled:opacity-50 dark:border-sky-700/60 dark:bg-sky-950/40 dark:text-sky-200"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Mark Under Review</span>
              </button>
            )}

            {application.status !== 'Approved' && application.status !== 'Completed' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleAction(
                    'Approved',
                    'Application approved by Barangay Admin. Printable certificate is now unlocked.',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#005B3B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#003D2B] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5 text-[#E8BD35]" />
                <span>Approve</span>
              </button>
            )}

            {application.status !== 'Ready for Pickup' && application.status !== 'Completed' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleAction(
                    'Ready for Pickup',
                    'Document is ready for pickup. Bring one valid ID to the Barangay Hall.',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#005B3B]/30 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-[#003D2B] transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-700/50 dark:bg-emerald-950/40 dark:text-emerald-200"
              >
                <PackageCheck className="h-3.5 w-3.5" />
                <span>Ready for Pickup</span>
              </button>
            )}

            {application.status !== 'Completed' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleAction('Completed', 'Document claimed and released to applicant.')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#003D2B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#005B3B] disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5 text-[#E8BD35]" />
                <span>Complete</span>
              </button>
            )}

            {application.status !== 'Rejected' && application.status !== 'Completed' && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleAction(
                    'Rejected',
                    'Request could not be approved. Please visit the Barangay Hall with valid ID.',
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Reject</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onPrint(application);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold text-[#002B1E] transition hover:brightness-105"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Open Print Center</span>
          </button>
        </div>
      </div>
    </div>
  );
};
