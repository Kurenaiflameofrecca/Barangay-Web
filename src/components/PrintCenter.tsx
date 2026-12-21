import React, { useState, useEffect } from 'react';
import {
  Printer,
  FileCheck2,
  HandHeart,
  Home,
  Store,
  Info,
  Award,
  Phone,
  MapPin,
  Clock,
  Mail,
  ShieldCheck,
  RotateCcw,
  Download,
  UserPlus,
} from 'lucide-react';
import { BarangaySeal } from './BarangaySeal.tsx';
import { PageBanner } from './PublicPages.tsx';
import { BackButton } from './NavBack.tsx';
import { downloadCertificatePdf } from '../lib/pdfGenerator.ts';
import { PUROK_LIST, type OfficialItem, type ApplicationItem } from '../types.ts';

export type PrintTemplateId =
  | 'clearance'
  | 'indigency'
  | 'residency'
  | 'business'
  | 'certification'
  | 'info-sheet';

interface PrintCenterProps {
  settings: Record<string, string>;
  officials: OfficialItem[];
  initialTemplate?: PrintTemplateId;
  initialApplication?: Partial<ApplicationItem> | null;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

const TEMPLATES: Array<{
  id: PrintTemplateId;
  label: string;
  desc: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'clearance', label: 'Barangay Clearance', desc: 'Employment, IDs, or general use', title: 'BARANGAY CLEARANCE', icon: FileCheck2 },
  { id: 'indigency', label: 'Certificate of Indigency', desc: 'Medical, burial, or scholarship aid', title: 'CERTIFICATE OF INDIGENCY', icon: HandHeart },
  { id: 'residency', label: 'Certificate of Residency', desc: 'Proof of stay in Casibarag Norte', title: 'CERTIFICATE OF RESIDENCY', icon: Home },
  { id: 'business', label: 'Business Clearance', desc: 'New or renewal business permit', title: 'BARANGAY BUSINESS CLEARANCE', icon: Store },
  { id: 'certification', label: 'Barangay Certification', desc: 'Special endorsement or verification', title: 'BARANGAY CERTIFICATION', icon: Award },
  { id: 'info-sheet', label: 'Info & Hotlines Poster', desc: 'Directory for halls and households', title: 'OFFICIAL INFORMATION DIRECTORY', icon: Info },
];

export const PrintCenter: React.FC<PrintCenterProps> = ({
  settings,
  officials,
  initialTemplate = 'clearance',
  initialApplication = null,
  onNotify,
}) => {
  const [template, setTemplate] = useState<PrintTemplateId>(initialTemplate);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const punongBarangay =
    officials.find((o) => o.position.toLowerCase().includes('punong')) || officials[0];
  const secretary =
    officials.find((o) => o.position.toLowerCase().includes('secretary')) || officials[1];

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const [fields, setFields] = useState({
    fullName: '',
    purok: 'Purok 1',
    address: 'Casibarag Norte, Cabagan, Isabela',
    ageOrYears: '10',
    civilStatus: 'Single',
    purpose: 'Local Employment Requirement',
    businessName: '',
    businessType: 'Sari-Sari Store / General Retail',
    ctcNumber: '',
    orNumber: '',
    trackingCode: 'BCN-2026-PREVIEW',
    dateIssued: todayDisplay,
    punongName: punongBarangay?.isPlaceholder
      ? 'HON. [PUNONG BARANGAY NAME]'
      : punongBarangay?.fullName || 'HON. [PUNONG BARANGAY NAME]',
    secretaryName: secretary?.isPlaceholder
      ? '[BARANGAY SECRETARY NAME]'
      : secretary?.fullName || '[BARANGAY SECRETARY NAME]',
    showDraftWatermark: true,
  });

  useEffect(() => {
    setTemplate(initialTemplate);
  }, [initialTemplate]);

  useEffect(() => {
    if (!initialApplication) return;
    const svc = (initialApplication.serviceType || '').toLowerCase();
    if (svc.includes('indigency')) setTemplate('indigency');
    else if (svc.includes('residency')) setTemplate('residency');
    else if (svc.includes('business')) setTemplate('business');
    else if (svc.includes('certification')) setTemplate('certification');
    else if (svc.includes('clearance')) setTemplate('clearance');

    setFields((prev) => ({
      ...prev,
      fullName: initialApplication.applicantName || prev.fullName,
      purok: initialApplication.purok || prev.purok,
      address: initialApplication.address || prev.address,
      purpose: initialApplication.purpose || prev.purpose,
      trackingCode: initialApplication.trackingCode || prev.trackingCode,
    }));
  }, [initialApplication]);

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    try {
      const filename = await downloadCertificatePdf(
        {
          template,
          title: activeTemplate.title,
          ...fields,
        },
        settings,
        officials,
      );
      onNotify?.(
        'success',
        `Downloaded ${filename}! Open the PDF file on your device to print.`,
      );
    } catch (err) {
      console.error('PDF generation failed:', err);
      onNotify?.('error', 'Could not generate PDF. Please try again.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    try {
      window.print();
      onNotify?.(
        'info',
        'If your browser blocks printing inside the preview, use “Download Printable PDF” above.',
      );
    } catch {
      handleDownloadPdf();
    }
  };

  const handleReset = () => {
    setFields((prev) => ({
      ...prev,
      fullName: '',
      purpose: 'Local Employment Requirement',
      businessName: '',
      ctcNumber: '',
      orNumber: '',
      trackingCode: 'BCN-2026-PREVIEW',
      dateIssued: todayDisplay,
    }));
  };

  const handleFillSample = () => {
    setFields((prev) => ({
      ...prev,
      fullName: 'Juan Dela Cruz',
      purok: 'Purok 2',
      ageOrYears: '15',
      civilStatus: 'Single',
      purpose:
        template === 'business'
          ? 'Business Permit Renewal 2026'
          : template === 'indigency'
            ? 'Medical & Hospitalization Assistance'
            : 'Local Employment Requirement',
      businessName: template === 'business' ? 'Casibarag Norte Mini Mart' : prev.businessName,
      businessType: 'General Retail & Sari-Sari Store',
      ctcNumber: 'CCI2026-001842',
      orNumber: 'OR-2026-0419',
      trackingCode: 'BCN-2026-1042',
    }));
    onNotify?.('info', 'Sample resident details filled for preview.');
  };

  const activeTemplate = TEMPLATES.find((t) => t.id === template) || TEMPLATES[0];
  const displayApplicant = fields.fullName.trim() || '[APPLICANT FULL NAME]';

  return (
    <div>
      <div className="no-print">
        <PageBanner
          title="Official Print Center & Forms"
          subtitle="Generate and print clean A4 Barangay Clearances, Certificates, and the Official Barangay Information & Emergency Directory Poster."
        />
      </div>

      {/* DOCUMENT STUDIO TOOLBAR (Hidden during Print) */}
      <div className="no-print border-b border-[#005B3B]/15 bg-white/95 backdrop-blur-sm dark:border-white/10 dark:bg-[#0F1F19]/95">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BackButton variant="surface" label="Back" />
            <span aria-hidden="true" className="hidden h-5 w-px bg-gray-200 sm:inline-block dark:bg-white/15" />
            <div className="hidden min-w-0 sm:block">
              <div className="truncate font-display text-sm font-extrabold text-[#003D2B] dark:text-white">
                {activeTemplate.label}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">
                A4 Portrait · 210 × 297 mm · Ready for PDF export
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {template !== 'info-sheet' && (
              <button
                type="button"
                onClick={handleFillSample}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#005B3B]/20 bg-[#F5F7F4] px-3.5 py-2 text-xs font-bold whitespace-nowrap text-[#003D2B] transition hover:border-[#005B3B] hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-gray-100"
              >
                <UserPlus className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
                <span>Fill Sample</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              aria-label="Open system print dialog"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#005B3B]/20 bg-white px-3.5 py-2 text-xs font-bold whitespace-nowrap text-[#003D2B] transition hover:border-[#003D2B] hover:bg-[#F5F7F4] dark:border-white/15 dark:bg-[#11221C] dark:text-[#E8BD35]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={generatingPdf}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-4 py-2 text-xs font-extrabold whitespace-nowrap text-[#002B1E] shadow-xs transition hover:brightness-105 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{generatingPdf ? 'Generating...' : 'Download A4 PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          {/* LEFT CONTROL PANEL (Hidden during Print) */}
          <aside className="no-print space-y-5 xl:col-span-4">
            <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
              <h2 className="font-display text-sm font-extrabold text-[#003D2B] dark:text-[#E8BD35]">
                1. Choose Document Template
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                Select a barangay form or official public directory poster.
              </p>
              <div className="mt-3.5 grid grid-cols-1 gap-2">
                {TEMPLATES.map((t) => {
                  const Icon = t.icon;
                  const active = t.id === template;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplate(t.id)}
                      className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition duration-150 ${
                        active
                          ? 'border-[#003D2B] bg-[#003D2B] text-white shadow-xs dark:border-[#E8BD35]/60'
                          : 'border-gray-200/90 bg-[#F5F7F4] text-[#202020] hover:border-[#005B3B]/50 hover:bg-white dark:border-white/10 dark:bg-[#162922] dark:text-gray-100'
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? 'bg-white/12 text-[#E8BD35]'
                            : 'bg-[#005B3B]/10 text-[#005B3B] dark:bg-white/10 dark:text-[#E8BD35]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold">{t.label}</div>
                        <div
                          className={`mt-0.5 truncate text-[11px] ${
                            active ? 'text-emerald-100/80' : 'text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          {t.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {template !== 'info-sheet' && (
              <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-extrabold text-[#003D2B] uppercase tracking-wide dark:text-[#E8BD35]">
                    2. Customize Details
                  </h2>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-[#003D2B] dark:text-gray-400"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-xs">
                  <div>
                    <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                      Applicant / Owner Full Name
                    </label>
                    <input
                      type="text"
                      value={fields.fullName}
                      onChange={(e) => setFields({ ...fields, fullName: e.target.value })}
                      placeholder="e.g., Juan Dela Cruz"
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        Purok
                      </label>
                      <select
                        value={fields.purok}
                        onChange={(e) => setFields({ ...fields, purok: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      >
                        {PUROK_LIST.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        {template === 'residency' ? 'Years of Residency' : 'Civil Status'}
                      </label>
                      {template === 'residency' ? (
                        <input
                          type="text"
                          value={fields.ageOrYears}
                          onChange={(e) => setFields({ ...fields, ageOrYears: e.target.value })}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                        />
                      ) : (
                        <select
                          value={fields.civilStatus}
                          onChange={(e) => setFields({ ...fields, civilStatus: e.target.value })}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                        >
                          <option>Single</option>
                          <option>Married</option>
                          <option>Widowed</option>
                          <option>Separated</option>
                        </select>
                      )}
                    </div>
                  </div>

                  {template === 'business' && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                          Business Name
                        </label>
                        <input
                          type="text"
                          value={fields.businessName}
                          onChange={(e) => setFields({ ...fields, businessName: e.target.value })}
                          placeholder="e.g., Norte Mini Mart"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                          Nature of Business
                        </label>
                        <input
                          type="text"
                          value={fields.businessType}
                          onChange={(e) => setFields({ ...fields, businessType: e.target.value })}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                      Purpose
                    </label>
                    <input
                      type="text"
                      value={fields.purpose}
                      onChange={(e) => setFields({ ...fields, purpose: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        CTC / Cedula No.
                      </label>
                      <input
                        type="text"
                        value={fields.ctcNumber}
                        onChange={(e) => setFields({ ...fields, ctcNumber: e.target.value })}
                        placeholder="Optional"
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        Date Issued
                      </label>
                      <input
                        type="text"
                        value={fields.dateIssued}
                        onChange={(e) => setFields({ ...fields, dateIssued: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        O.R. Number
                      </label>
                      <input
                        type="text"
                        value={fields.orNumber}
                        onChange={(e) => setFields({ ...fields, orNumber: e.target.value })}
                        placeholder="Optional"
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                        Control / Tracking No.
                      </label>
                      <input
                        type="text"
                        value={fields.trackingCode}
                        onChange={(e) => setFields({ ...fields, trackingCode: e.target.value })}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-mono dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-bold text-[#003D2B] dark:text-gray-200">
                      Punong Barangay Signatory
                    </label>
                    <input
                      type="text"
                      value={fields.punongName}
                      onChange={(e) => setFields({ ...fields, punongName: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                    />
                  </div>

                  <label className="flex items-center gap-2 pt-1 text-xs font-medium text-gray-600 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={fields.showDraftWatermark}
                      onChange={(e) =>
                        setFields({ ...fields, showDraftWatermark: e.target.checked })
                      }
                    />
                    <span>Show “DRAFT PREVIEW” watermark</span>
                  </label>
                </div>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={generatingPdf}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-6 py-3.5 text-sm font-extrabold text-[#002B1E] shadow-md transition hover:brightness-105 disabled:opacity-60"
              >
                <Download className="h-5 w-5" />
                <span>
                  {generatingPdf ? 'Generating A4 PDF...' : 'Download Printable A4 PDF'}
                </span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#003D2B]/30 bg-white px-5 py-2.5 text-xs font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/20 dark:bg-[#11221C] dark:text-[#E8BD35]"
              >
                <Printer className="h-4 w-4" />
                <span>Open System Print Dialog (Full Browser Tab)</span>
              </button>
            </div>

            <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-4 text-[11px] leading-relaxed text-gray-600 shadow-sm dark:border-white/10 dark:bg-[#11221C] dark:text-gray-300">
              <div className="mb-2 flex items-center gap-2 font-display text-xs font-extrabold text-[#003D2B] dark:text-[#E8BD35]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>How to Print Cleanly</span>
              </div>
              <p>
                1. Choose a template and fill in the details. · 2. Click{' '}
                <strong className="text-[#003D2B] dark:text-white">Download A4 PDF</strong>. · 3.
                Open the saved PDF and print on A4 paper (valid only after dry seal and wet
                signature at the Barangay Hall).
              </p>
            </div>
          </aside>

          {/* RIGHT A4 LIVE PREVIEW SHEET */}
          <div className="xl:col-span-8">
            <div className="rounded-2xl border border-[#005B3B]/15 bg-[#E7EEE9] p-4 sm:p-8 dark:border-white/10 dark:bg-[#0D1A15]">
              <div className="no-print mx-auto mb-3 flex max-w-[794px] items-center justify-between text-[11px] font-semibold text-[#003D2B]/75 dark:text-emerald-200/70">
                <span>Live Document Preview</span>
                <span className="font-mono tabular-nums">A4 · 210 × 297 mm</span>
              </div>
              <div className="print-sheet relative mx-auto max-w-[794px] overflow-hidden rounded-xl bg-white text-[#1A1A1A] shadow-[0_18px_45px_-12px_rgba(0,61,43,0.28)] ring-1 ring-[#003D2B]/15">
                {/* Official Emerald & Gold Outer Certificate Border */}
                <div className="relative m-3 rounded-lg border-4 border-double border-[#003D2B] p-6 sm:m-5 sm:p-10">
                  {/* Ornate Gold Corner Accents */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-[#E8BD35]" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-[#E8BD35]" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#E8BD35]" />
                  <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-4 w-4 border-r-2 border-b-2 border-[#E8BD35]" />
                  {/* Draft Watermark */}
                  {template !== 'info-sheet' && fields.showDraftWatermark && (
                    <div
                      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                      aria-hidden="true"
                    >
                      <span className="rotate-[-30deg] font-display text-6xl font-extrabold tracking-widest text-[#003D2B]/[0.06] uppercase sm:text-7xl">
                        Draft Preview
                      </span>
                    </div>
                  )}

                {/* OFFICIAL LETTERHEAD */}
                <div className="relative z-10 flex items-center justify-between gap-4 border-b-2 border-[#E8BD35] pb-4">
                  <BarangaySeal size={84} className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
                  <div className="text-center leading-tight">
                    <p className="text-[11px] font-semibold tracking-wider text-gray-700 uppercase">
                      Republic of the Philippines
                    </p>
                    <p className="text-xs font-semibold text-gray-700">
                      Province of Isabela · Municipality of Cabagan
                    </p>
                    <h2 className="mt-1 font-display text-lg font-extrabold tracking-wide text-[#003D2B] uppercase sm:text-2xl">
                      Barangay Casibarag Norte
                    </h2>
                    <p className="mt-0.5 text-[11px] font-bold tracking-[0.14em] text-[#9A740B] uppercase">
                      Office of the Punong Barangay
                    </p>
                  </div>
                  <div className="hidden h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-2 border-[#003D2B]/30 bg-[#F5F7F4] text-center sm:flex">
                    <span className="text-[9px] font-bold tracking-wider text-[#003D2B] uppercase">
                      Control No.
                    </span>
                    <span className="mt-0.5 px-1 font-mono text-[9px] font-bold text-gray-700">
                      {fields.trackingCode.slice(-8)}
                    </span>
                  </div>
                </div>

                {/* GOLD/EMERALD DIVIDER LINE */}
                <div className="mt-1 h-1 w-full bg-[#003D2B]" />

                {/* INFO SHEET POSTER TEMPLATE */}
                {template === 'info-sheet' ? (
                  <div className="relative z-10 mt-6 space-y-6">
                    <div className="text-center">
                      <h3 className="font-display text-2xl font-extrabold tracking-wide text-[#003D2B] uppercase">
                        Official Information & Emergency Directory
                      </h3>
                      <p className="mt-1 text-xs font-semibold italic text-[#005B3B]">
                        “Serving Our Community, Building Our Future.”
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#005B3B]/30 bg-[#F5F7F4] p-4">
                        <h4 className="mb-2.5 font-display text-xs font-extrabold tracking-wide text-[#003D2B] uppercase">
                          Barangay Hall Office
                        </h4>
                        <div className="space-y-2 text-xs text-gray-800">
                          <p className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#005B3B]" />
                            <span>Casibarag Norte, Cabagan, Isabela, Philippines</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-[#005B3B]" />
                            <span>{settings['office_hours'] || 'Mon – Fri: 8:00 AM – 5:00 PM'}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 shrink-0 text-[#005B3B]" />
                            <span>{settings['phone_display'] || '+63 912 345 6789'}</span>
                          </p>
                          <p className="flex items-center gap-2">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-[#005B3B]" />
                            <span>{settings['email_display'] || 'casibaragnorte@barangay.gov.ph'}</span>
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-[#E8BD35] bg-[#FFFDF2] p-4">
                        <h4 className="mb-2.5 font-display text-xs font-extrabold tracking-wide text-[#003D2B] uppercase">
                          Emergency Hotlines
                        </h4>
                        <div className="space-y-1.5 text-xs text-gray-800">
                          <p>
                            <strong>Barangay Hotline:</strong>{' '}
                            {(settings['emergency_barangay'] || '0912-345-6789').replace(' (Placeholder)', '')}
                          </p>
                          <p>
                            <strong>Police (PNP):</strong>{' '}
                            {(settings['emergency_police'] || '911').replace(' (Placeholder)', '')}
                          </p>
                          <p>
                            <strong>Fire (BFP):</strong>{' '}
                            {(settings['emergency_fire'] || '160').replace(' (Placeholder)', '')}
                          </p>
                          <p>
                            <strong>Rescue (MDRRMO):</strong>{' '}
                            {(settings['emergency_rescue'] || '117').replace(' (Placeholder)', '')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#003D2B]/20 p-4">
                      <h4 className="mb-2 font-display text-xs font-extrabold tracking-wide text-[#003D2B] uppercase">
                        Available Online Document Services
                      </h4>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-gray-800 sm:grid-cols-3">
                        <span>• Barangay Clearance</span>
                        <span>• Certificate of Indigency</span>
                        <span>• Certificate of Residency</span>
                        <span>• Business Clearance</span>
                        <span>• Barangay Certification</span>
                        <span>• Other Special Requests</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#003D2B]/20 p-4">
                      <h4 className="mb-2 font-display text-xs font-extrabold tracking-wide text-[#003D2B] uppercase">
                        Barangay Officials Directory
                      </h4>
                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        {officials.slice(0, 6).map((o) => (
                          <div key={o.id} className="border-b border-gray-200 pb-1">
                            <div className="font-bold text-[#003D2B]">{o.position}</div>
                            <div className="text-[11px] text-gray-600">{o.fullName}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-200 pt-3 text-center text-[10px] text-gray-500">
                      Posted for public reference · Barangay Casibarag Norte Digital Governance Portal · {todayDisplay}
                    </div>
                  </div>
                ) : (
                  /* CERTIFICATE / CLEARANCE TEMPLATES */
                  <div className="relative z-10 mt-8 space-y-6">
                    <div className="text-center">
                      <h3 className="font-display text-2xl font-extrabold tracking-[0.08em] text-[#003D2B] uppercase underline decoration-[#E8BD35] decoration-2 underline-offset-8 sm:text-[26px]">
                        {activeTemplate.title}
                      </h3>
                    </div>

                    <div className="space-y-4 pt-3 text-justify text-[14px] leading-7 text-gray-900">
                      <p className="font-bold tracking-wide uppercase">To Whom It May Concern:</p>

                      {template === 'clearance' && (
                        <>
                          <p className="indent-10">
                            This is to certify that{' '}
                            <strong className="uppercase underline decoration-gray-400 underline-offset-4">
                              {displayApplicant}
                            </strong>
                            , of legal age, {fields.civilStatus.toLowerCase()}, Filipino citizen, is a
                            bonafide resident of{' '}
                            <strong>
                              {fields.purok}, {fields.address}
                            </strong>
                            .
                          </p>
                          <p className="indent-10">
                            Based on records available in this office, the above-named person is known
                            to be of good moral character and has no derogatory record or pending
                            administrative/civil case filed before the Lupong Tagapamayapa as of this
                            date.
                          </p>
                          <p className="indent-10">
                            This clearance is issued upon the request of the subject for{' '}
                            <strong>{fields.purpose || 'legal/general purpose'}</strong>.
                          </p>
                        </>
                      )}

                      {template === 'indigency' && (
                        <>
                          <p className="indent-10">
                            This is to certify that{' '}
                            <strong className="uppercase underline decoration-gray-400 underline-offset-4">
                              {displayApplicant}
                            </strong>
                            , of legal age, {fields.civilStatus.toLowerCase()}, and a resident of{' '}
                            <strong>
                              {fields.purok}, {fields.address}
                            </strong>
                            , belongs to an indigent family in this barangay whose household income
                            is barely sufficient to meet basic daily needs.
                          </p>
                          <p className="indent-10">
                            This Certificate of Indigency is issued free of charge to support the
                            applicant’s request for{' '}
                            <strong>{fields.purpose || 'medical / educational assistance'}</strong>.
                          </p>
                        </>
                      )}

                      {template === 'residency' && (
                        <>
                          <p className="indent-10">
                            This is to certify that{' '}
                            <strong className="uppercase underline decoration-gray-400 underline-offset-4">
                              {displayApplicant}
                            </strong>
                            , Filipino citizen, has been a peaceful and law-abiding resident of{' '}
                            <strong>
                              {fields.purok}, {fields.address}
                            </strong>{' '}
                            for the past <strong>{fields.ageOrYears} years</strong>.
                          </p>
                          <p className="indent-10">
                            This certification is issued upon the request of the interested party for{' '}
                            <strong>{fields.purpose || 'official residency verification'}</strong>.
                          </p>
                        </>
                      )}

                      {template === 'business' && (
                        <>
                          <p className="indent-10">
                            Pursuant to the Local Government Code of 1991 (RA 7160), Barangay
                            Business Clearance is hereby granted to{' '}
                            <strong className="uppercase underline decoration-gray-400 underline-offset-4">
                              {fields.businessName.trim() || '[BUSINESS NAME]'}
                            </strong>
                            , engaged in <strong>{fields.businessType}</strong>, owned and operated
                            by <strong>{displayApplicant}</strong>, located at{' '}
                            <strong>
                              {fields.purok}, {fields.address}
                            </strong>
                            .
                          </p>
                          <p className="indent-10">
                            Issued for <strong>{fields.purpose || 'Business Permit Application / Renewal'}</strong>,
                            subject to compliance with existing barangay ordinances, sanitation, and
                            safety regulations.
                          </p>
                        </>
                      )}

                      {template === 'certification' && (
                        <>
                          <p className="indent-10">
                            This is to certify that{' '}
                            <strong className="uppercase underline decoration-gray-400 underline-offset-4">
                              {displayApplicant}
                            </strong>
                            , of legal age, {fields.civilStatus.toLowerCase()}, residing at{' '}
                            <strong>
                              {fields.purok}, {fields.address}
                            </strong>
                            , is duly recognized by this Office as a bonafide resident of Barangay
                            Casibarag Norte, Cabagan, Isabela.
                          </p>
                          <p className="indent-10">
                            This certification is issued upon the request of the above-named
                            resident for{' '}
                            <strong>{fields.purpose || 'special endorsement purposes'}</strong>.
                          </p>
                        </>
                      )}

                      <p className="indent-10 pt-2">
                        Issued this <strong>{fields.dateIssued}</strong> at the Barangay Hall of
                        Casibarag Norte, Municipality of Cabagan, Province of Isabela, Philippines.
                      </p>
                    </div>

                    {/* SIGNATURE BLOCKS */}
                    <div className="print-break-inside-avoid grid grid-cols-1 gap-8 pt-10 sm:grid-cols-2">
                      <div className="flex flex-col items-center text-center">
                        <div className="mb-1 h-10 w-44 border-b border-gray-800" />
                        <p className="text-xs font-bold uppercase">{displayApplicant}</p>
                        <p className="text-[11px] text-gray-600">Applicant’s Signature / Thumbmark</p>
                      </div>

                      <div className="flex flex-col items-center text-center">
                        <div className="mb-1 h-10 w-52" />
                        <p className="border-b border-gray-900 px-4 pb-0.5 text-sm font-extrabold text-[#003D2B] uppercase">
                          {fields.punongName}
                        </p>
                        <p className="mt-1 text-xs font-bold text-gray-700">Punong Barangay</p>
                      </div>
                    </div>

                    {/* REFERENCE FOOTER DETAILS */}
                    <div className="print-break-inside-avoid mt-8 grid grid-cols-2 items-end gap-4 border-t border-gray-300 pt-4 text-[11px] text-gray-700">
                      <div className="space-y-0.5 font-mono">
                        <div>CTC / Cedula No.: {fields.ctcNumber || '__________________'}</div>
                        <div>O.R. No.: {fields.orNumber || '__________________'}</div>
                        <div>Ref / Tracking: {fields.trackingCode}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-[#003D2B]">{fields.secretaryName}</div>
                        <div className="text-[10px] text-gray-500">
                          Attested by: Barangay Secretary
                        </div>
                        <div className="mt-1 text-[10px] italic text-gray-500">
                          Not valid without official Barangay dry seal
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
