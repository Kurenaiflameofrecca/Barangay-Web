import React from 'react';
import { X, Calendar, MapPin, User, Mail, Phone, Building2, Target, ArrowRight, Download } from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { OfficialAvatar } from './OfficialAvatar.tsx';
import { downloadAnnouncementPdf, downloadProjectBriefPdf } from '../lib/pdfGenerator.ts';
import type { AnnouncementItem, OfficialItem, ProjectItem } from '../types.ts';

interface AnnouncementModalProps {
  item: AnnouncementItem | null;
  onClose: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AnnouncementModal: React.FC<AnnouncementModalProps> = ({ item, onClose, onNotify }) => {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#005B3B]/20 bg-white shadow-2xl dark:border-white/10 dark:bg-[#10211B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 w-full">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcement"
            className="absolute top-3 right-3 rounded-full bg-black/55 p-2 text-white transition hover:bg-[#003D2B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-[#005B3B] dark:text-[#E8BD35]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {item.publishedDate}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.authorName}</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
            {item.title}
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {item.content}
          </p>
          <div className="no-print mt-6 flex flex-wrap justify-end gap-2.5 border-t border-gray-100 pt-4 dark:border-white/10">
            <button
              type="button"
              onClick={async () => {
                try {
                  const file = await downloadAnnouncementPdf(item);
                  onNotify?.('success', `Downloaded ${file}! Open it to print.`);
                } catch {
                  onNotify?.('error', 'Could not generate notice PDF.');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#003D2B]/30 px-4 py-2 text-xs font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/20 dark:text-[#E8BD35]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF Notice</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#005B3B]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface OfficialModalProps {
  item: OfficialItem | null;
  onClose: () => void;
}

export const OfficialModal: React.FC<OfficialModalProps> = ({ item, onClose }) => {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#005B3B]/20 bg-white shadow-2xl dark:border-white/10 dark:bg-[#10211B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-[#003D2B] to-[#005B3B] px-5 py-3 text-white">
          <span className="font-display text-sm font-bold">Barangay Official Profile</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close official profile"
            className="rounded-lg p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <OfficialAvatar
              photoUrl={item.photoUrl}
              fullName={item.fullName}
              position={item.position}
              className="h-36 w-28 shrink-0 rounded-xl border border-gray-200 dark:border-white/10"
            />
            <div className="text-center sm:text-left">
              <div className="text-xs font-bold text-[#005B3B] dark:text-[#E8BD35]">
                {item.position}
              </div>
              <h3 className="mt-0.5 font-display text-xl font-extrabold text-[#202020] dark:text-white">
                {item.fullName}
              </h3>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {item.committee} · {item.termLabel}
              </p>
              <div className="mt-3 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                {item.email && (
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <Mail className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
                    <span>{item.email}</span>
                  </div>
                )}
                {item.phone && (
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <Phone className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
                    <span>{item.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {item.bio}
          </p>
          {item.isPlaceholder && (
            <p className="mt-3 rounded-lg bg-[#F5F7F4] px-3 py-2 text-xs text-gray-600 dark:bg-white/5 dark:text-gray-300">
              Placeholder entry — update with verified official details in the Admin Dashboard.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

interface ProjectModalProps {
  item: ProjectItem | null;
  onClose: () => void;
  onApplyOrContact: () => void;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  item,
  onClose,
  onApplyOrContact,
  onNotify,
}) => {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#005B3B]/20 bg-white shadow-2xl dark:border-white/10 dark:bg-[#10211B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-60 w-full">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-3 right-3 rounded-full bg-black/55 p-2 text-white transition hover:bg-[#003D2B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            <span className="font-bold text-[#005B3B] dark:text-[#E8BD35]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.status}</span>
            <span aria-hidden="true">·</span>
            <span>Target: {item.targetDate}</span>
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
            {item.title}
          </h2>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span className="text-gray-600 dark:text-gray-300">Estimated Progress</span>
              <span className="font-mono text-[#005B3B] tabular-nums dark:text-[#E8BD35]">
                {item.progressPercent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#005B3B] to-[#E8BD35] transition-all"
                style={{ width: `${Math.min(100, Math.max(0, item.progressPercent))}%` }}
              />
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-y border-gray-100 py-4 text-xs sm:grid-cols-3 dark:border-white/10">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="font-semibold text-gray-500 dark:text-gray-400">Location</div>
                <div className="font-bold text-[#202020] dark:text-white">{item.location}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="font-semibold text-gray-500 dark:text-gray-400">Budget</div>
                <div className="font-bold text-[#202020] dark:text-white">{item.budgetLabel}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
              <div>
                <div className="font-semibold text-gray-500 dark:text-gray-400">Implementing Unit</div>
                <div className="font-bold text-[#202020] dark:text-white">{item.contractorLabel}</div>
              </div>
            </div>
          </div>

          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {item.description}
          </p>

          <div className="no-print mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={async () => {
                try {
                  const file = await downloadProjectBriefPdf(item);
                  onNotify?.('success', `Downloaded ${file}! Open it to print.`);
                } catch {
                  onNotify?.('error', 'Could not generate project brief PDF.');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#003D2B]/30 px-4 py-2 text-xs font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/20 dark:text-[#E8BD35]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF Brief</span>
            </button>
            <button
              type="button"
              onClick={onApplyOrContact}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold text-[#002B1E] transition hover:bg-[#D4A925]"
            >
              <User className="h-3.5 w-3.5" />
              <span>Send Feedback / Inquiry</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#005B3B]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
