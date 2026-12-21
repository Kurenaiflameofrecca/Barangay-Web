import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle2,
  Search,
  Copy,
  ArrowRight,
  Clock,
  ShieldCheck,
  AlertCircle,
  Printer,
  Download,
  Lock,
} from 'lucide-react';
import { PageBanner } from './PublicPages.tsx';
import { authFetch } from '../lib/firebase.ts';
import { downloadTrackingSlipPdf } from '../lib/pdfGenerator.ts';
import {
  BARANGAY_SERVICES,
  PUROK_LIST,
  type ApplicationItem,
  type PageRoute,
  type UserProfile,
} from '../types.ts';

interface ApplyPageProps {
  initialService?: string;
  user: UserProfile | null;
  onNavigate: (
    page: PageRoute,
    context?: { trackingCode?: string; printApplication?: Partial<ApplicationItem> },
  ) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onApplicationSubmitted: () => void;
}

export const ApplyPage: React.FC<ApplyPageProps> = ({
  initialService,
  user,
  onNavigate,
  onNotify,
  onApplicationSubmitted,
}) => {
  const [form, setForm] = useState({
    serviceType: initialService || BARANGAY_SERVICES[0].key,
    applicantName: user?.fullName || '',
    applicantEmail: user?.email || '',
    applicantPhone: user?.phone || '',
    purok: user?.purok || 'Purok 1',
    address: user?.address || 'Casibarag Norte, Cabagan, Isabela',
    purpose: '',
    details: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<ApplicationItem | null>(null);

  useEffect(() => {
    if (initialService) {
      setForm((prev) => ({ ...prev, serviceType: initialService }));
    }
  }, [initialService]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        applicantName: prev.applicantName || user.fullName,
        applicantEmail: prev.applicantEmail || user.email,
        applicantPhone: prev.applicantPhone || user.phone,
        purok: user.purok || prev.purok,
        address: user.address || prev.address,
      }));
    }
  }, [user]);

  const selectedMeta =
    BARANGAY_SERVICES.find((s) => s.key === form.serviceType) || BARANGAY_SERVICES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = user
        ? await authFetch('/api/applications', {
            method: 'POST',
            body: JSON.stringify(form),
          })
        : await fetch('/api/applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
          });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data.error || 'Could not submit application.');
      } else {
        setCreated(data.application);
        onApplicationSubmitted();
        onNotify('success', `Application submitted! Tracking code: ${data.application.trackingCode}`);
      }
    } catch {
      onNotify('error', 'Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    onNotify('info', `Copied tracking code: ${code}`);
  };

  if (created) {
    return (
      <div>
        <PageBanner
          title="Application Submitted"
          subtitle="Save your tracking code to monitor review and release updates anytime."
        />
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
          <div className="rounded-2xl border border-[#005B3B]/20 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#005B3B] dark:text-[#E8BD35]" />
            <h2 className="mt-4 font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
              Request Received Successfully
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              {created.serviceType} · Submitted by {created.applicantName}
            </p>

            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[#E8BD35] bg-[#F5F7F4] p-4 dark:bg-[#162922]">
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Your Official Tracking Code
              </div>
              <div className="mt-1 flex items-center justify-center gap-2 font-mono text-2xl font-bold text-[#003D2B] tabular-nums dark:text-[#E8BD35]">
                <span>{created.trackingCode}</span>
                <button
                  type="button"
                  onClick={() => copyCode(created.trackingCode)}
                  className="rounded-md p-1.5 hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Copy tracking code"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('track', { trackingCode: created.trackingCode })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#005B3B]"
              >
                <Search className="h-4 w-4 text-[#E8BD35]" />
                <span>Track Status Now</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('print', { printApplication: created })}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-bold text-[#002B1E] transition hover:bg-[#D4A925]"
              >
                <Printer className="h-4 w-4" />
                <span>Print Draft Certificate</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreated(null);
                  setForm((prev) => ({ ...prev, purpose: '', details: '' }));
                }}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-xs font-bold text-[#202020] transition hover:bg-gray-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        title="Online Document Applications"
        subtitle="Request Barangay Clearance, Indigency, Residency, Business Clearance, or Certifications directly online."
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8 dark:border-white/10 dark:bg-[#11221C]"
          >
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
                Applicant & Document Form
              </h2>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {user
                  ? 'Linked to your signed-in resident account for tracking and notifications.'
                  : 'Submitting as a guest — you will still receive a tracking code. Sign in to save history.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Document / Service Type *
                </label>
                <select
                  value={form.serviceType}
                  onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                >
                  {BARANGAY_SERVICES.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.name} — {s.fee}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.applicantName}
                  onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="Juan Dela Cruz"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.applicantEmail}
                  onChange={(e) => setForm({ ...form, applicantEmail: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.applicantPhone}
                  onChange={(e) => setForm({ ...form, applicantPhone: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="0917-000-0000"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Purok *
                </label>
                <select
                  value={form.purok}
                  onChange={(e) => setForm({ ...form, purok: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                >
                  {PUROK_LIST.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Complete Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="House/Lot No., Street, Purok, Casibarag Norte, Cabagan, Isabela"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Purpose of Document *
                </label>
                <input
                  type="text"
                  required
                  value={form.purpose}
                  onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="e.g., Local Employment, Scholarship Application, Medical Assistance"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Additional Details (Optional)
                </label>
                <textarea
                  rows={3}
                  value={form.details}
                  onChange={(e) => setForm({ ...form, details: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="Business name, school name, or special request notes..."
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#005B3B] disabled:opacity-60"
            >
              <FileText className="h-4 w-4 text-[#E8BD35]" />
              <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
              <h3 className="font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                {selectedMeta.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                {selectedMeta.description}
              </p>
              <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs dark:border-white/10">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Reference Fee</span>
                  <span className="font-bold text-[#005B3B] dark:text-[#E8BD35]">
                    {selectedMeta.fee}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Est. Processing</span>
                  <span className="font-semibold text-[#202020] dark:text-white">
                    {selectedMeta.processingTime}
                  </span>
                </div>
              </div>
              <h4 className="mt-4 text-xs font-bold text-[#003D2B] dark:text-white">
                Bring Upon Pickup:
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                {selectedMeta.requirements.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#003D2B] p-6 text-white">
              <div className="flex items-center gap-2 text-[#E8BD35]">
                <Clock className="h-5 w-5" />
                <h4 className="font-display text-sm font-bold">Need to Track an Existing Code?</h4>
              </div>
              <p className="mt-2 text-xs text-emerald-100/90">
                Check approval and pickup readiness immediately using your BCN tracking code.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="mt-4 w-full rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold text-[#002B1E] hover:bg-[#D4A925]"
              >
                Go to Application Tracker
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

interface TrackPageProps {
  initialCode?: string;
  onPrintCertificate?: (app: Partial<ApplicationItem>) => void;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

const TRACK_STEPS = ['Pending', 'Under Review', 'Ready for Pickup', 'Completed'];

export const TrackPage: React.FC<TrackPageProps> = ({
  initialCode,
  onPrintCertificate,
  onNotify,
}) => {
  const [code, setCode] = useState(initialCode || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Partial<ApplicationItem> | null>(null);

  const performLookup = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`/api/public/track?code=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Tracking code not found.');
      } else {
        setResult(data.application);
      }
    } catch {
      setError('Unable to reach the tracking server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      performLookup(initialCode);
    }
  }, [initialCode]);

  const currentStepIdx = result?.status
    ? result.status === 'Approved'
      ? 2
      : result.status === 'Rejected'
        ? -1
        : TRACK_STEPS.indexOf(result.status)
    : 0;

  return (
    <div>
      <PageBanner
        title="Track Your Application"
        subtitle="Enter your Barangay Casibarag Norte tracking code to check live review and pickup updates."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLookup(code);
          }}
          className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
        >
          <label
            htmlFor="track-code"
            className="mb-2 block font-display text-sm font-bold text-[#003D2B] dark:text-white"
          >
            Application Tracking Code
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="track-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g., BCN-2026-1042"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 font-mono text-sm font-semibold uppercase focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#003D2B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#005B3B] disabled:opacity-60"
            >
              <Search className="h-4 w-4 text-[#E8BD35]" />
              <span>{loading ? 'Checking...' : 'Check Status'}</span>
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span>Demo codes:</span>
            {['BCN-2026-1041', 'BCN-2026-1042', 'BCN-2026-1043', 'BCN-2026-1044'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCode(c);
                  performLookup(c);
                }}
                className="font-mono font-semibold text-[#005B3B] underline decoration-[#E8BD35] underline-offset-2 dark:text-[#E8BD35]"
              >
                {c}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="rounded-2xl border border-[#005B3B]/20 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#11221C]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4 dark:border-white/10">
              <div>
                <div className="font-mono text-xs font-semibold text-gray-500 dark:text-gray-400">
                  {result.trackingCode}
                </div>
                <h3 className="mt-0.5 font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
                  {result.serviceType}
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                  Applicant: <strong>{result.applicantName}</strong> · {result.purok}
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-gray-500 dark:text-gray-400">Current Status</div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-[#005B3B] dark:text-[#E8BD35]">
                  {result.status}
                </div>
              </div>
            </div>

            {currentStepIdx >= 0 && (
              <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TRACK_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIdx;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                          done
                            ? 'bg-[#003D2B] text-[#E8BD35]'
                            : 'bg-gray-200 text-gray-500 dark:bg-white/10 dark:text-gray-400'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          done ? 'text-[#003D2B] dark:text-white' : 'text-gray-400'
                        }`}
                      >
                        {step}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {result.status === 'Rejected' && (
              <div className="my-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-800 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  This application was not approved. Please check the Barangay Remarks below or
                  visit the Barangay Hall with a valid ID for assistance.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F5F7F4] p-4 text-xs sm:grid-cols-2 dark:bg-[#162922]">
              <div>
                <span className="text-gray-500 dark:text-gray-400">Purpose:</span>{' '}
                <strong className="text-[#202020] dark:text-white">{result.purpose}</strong>
              </div>
              <div>
                <span className="text-gray-500 dark:text-gray-400">Reference Fee:</span>{' '}
                <strong className="text-[#202020] dark:text-white">{result.feeLabel}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-gray-500 dark:text-gray-400">Barangay Remarks:</span>{' '}
                <strong className="text-[#202020] dark:text-white">
                  {result.adminRemarks || 'In queue for processing.'}
                </strong>
              </div>
            </div>

            {(() => {
              const isPrintable =
                result.status === 'Approved' ||
                result.status === 'Ready for Pickup' ||
                result.status === 'Completed';
              return (
                <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-white/10">
                  {!isPrintable ? (
                    <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      <span>
                        {result.status === 'Rejected'
                          ? 'Certificate printing is unavailable for rejected requests.'
                          : 'Printable certificate unlocks once approved by the Barangay Admin.'}
                      </span>
                    </p>
                  ) : (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-[#005B3B] dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Approved — printable certificate is now available.</span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const file = await downloadTrackingSlipPdf(result);
                          onNotify?.('success', `Downloaded ${file}! Open it to print.`);
                        } catch {
                          onNotify?.('error', 'Failed to generate tracking slip PDF.');
                        }
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#003D2B]/30 px-4 py-2 text-xs font-bold whitespace-nowrap text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/20 dark:text-white dark:hover:bg-white/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download Tracking Slip PDF</span>
                    </button>
                    {isPrintable && onPrintCertificate && (
                      <button
                        type="button"
                        onClick={() => onPrintCertificate(result)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold whitespace-nowrap text-[#002B1E] transition hover:bg-[#D4A925]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Open Printable Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
