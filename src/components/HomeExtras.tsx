import React, { useState, useMemo } from 'react';
import {
  Search,
  Clock,
  Phone,
  Copy,
  Check,
  ShieldAlert,
  Flame,
  Ambulance,
  Building2,
  ArrowRight,
  FileCheck2,
  HandHeart,
  Home,
  Store,
  Award,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { BARANGAY_SERVICES, type PageRoute } from '../types.ts';

interface QuickTrackerStripProps {
  onTrack: (code: string) => void;
  onNavigate: (page: PageRoute) => void;
}

function getManilaOfficeStatus(): { isOpen: boolean; label: string; sublabel: string } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const hour = hourRaw === 24 ? 0 : hourRaw;
    const isWeekday = !['Sat', 'Sun'].includes(weekday);
    const isOpen = isWeekday && hour >= 8 && hour < 17;

    if (isOpen) {
      return {
        isOpen: true,
        label: 'Barangay Hall Open Now',
        sublabel: 'Closes today at 5:00 PM (Philippine Time)',
      };
    }
    return {
      isOpen: false,
      label: 'Office Closed Right Now',
      sublabel: 'Regular hours: Mon – Fri, 8:00 AM – 5:00 PM (PHT)',
    };
  } catch {
    return {
      isOpen: true,
      label: 'Mon – Fri Office Hours',
      sublabel: '8:00 AM – 5:00 PM (Philippine Time)',
    };
  }
}

export const QuickTrackerStrip: React.FC<QuickTrackerStripProps> = ({
  onTrack,
  onNavigate,
}) => {
  const [code, setCode] = useState('');
  const officeStatus = useMemo(() => getManilaOfficeStatus(), []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) {
      onNavigate('track');
      return;
    }
    onTrack(clean);
  };

  return (
    <section className="border-b border-[#005B3B]/10 bg-white dark:border-white/10 dark:bg-[#0F1F19]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Live Philippine Time Office Hours Indicator */}
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              officeStatus.isOpen
                ? 'bg-[#005B3B]/10 text-[#005B3B] dark:bg-emerald-950/60 dark:text-[#E8BD35]'
                : 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300'
            }`}
          >
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold text-[#003D2B] dark:text-white">
              {officeStatus.label}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{officeStatus.sublabel}</div>
          </div>
        </div>

        {/* Inline Tracking Code Search */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto"
        >
          <div className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#005B3B] dark:text-[#E8BD35]" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter tracking code (BCN-2026-...)"
              aria-label="Application tracking code"
              className="w-full rounded-lg border border-[#005B3B]/25 bg-[#F5F7F4] py-2.5 pr-3 pl-10 font-mono text-xs font-semibold text-[#202020] placeholder:font-sans placeholder:font-normal placeholder:text-gray-500 focus:border-[#005B3B] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#162922] dark:text-white dark:placeholder:text-gray-400"
            />
          </div>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold whitespace-nowrap text-white transition hover:bg-[#005B3B]"
          >
            <span>Track Status</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#E8BD35]" />
          </button>
        </form>
      </div>
    </section>
  );
};

interface ServiceRequirementsPreviewProps {
  onNavigate: (page: PageRoute, context?: { service?: string }) => void;
}

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Barangay Clearance': FileCheck2,
  'Certificate of Indigency': HandHeart,
  'Certificate of Residency': Home,
  'Business Clearance': Store,
  'Barangay Certification': Award,
  'Other Requests': Info,
};

export const ServiceRequirementsPreview: React.FC<ServiceRequirementsPreviewProps> = ({
  onNavigate,
}) => {
  const services = BARANGAY_SERVICES.slice(0, 5);
  const [activeKey, setActiveKey] = useState(services[0].key);
  const activeService = services.find((s) => s.key === activeKey) ?? services[0];
  const ActiveIcon = SERVICE_ICONS[activeService.key] ?? FileCheck2;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-xs dark:border-white/10 dark:bg-[#11221C]">
      {/* Segmented Interactive Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-gray-200/80 bg-[#F5F7F4] p-2 dark:border-white/10 dark:bg-[#0D1A15]">
        {services.map((svc) => {
          const isActive = svc.key === activeKey;
          const Icon = SERVICE_ICONS[svc.key] ?? FileCheck2;
          return (
            <button
              key={svc.key}
              type="button"
              onClick={() => setActiveKey(svc.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap transition duration-150 ${
                isActive
                  ? 'bg-[#003D2B] text-white shadow-xs'
                  : 'text-gray-600 hover:bg-white hover:text-[#003D2B] dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isActive ? 'text-[#E8BD35]' : 'text-[#005B3B] dark:text-[#E8BD35]'
                }`}
              />
              <span>{svc.name.replace('Certificate of ', '').replace('Barangay ', '')}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Service Details */}
      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#003D2B] text-[#E8BD35]">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                {activeService.name}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {activeService.processingTime} · {activeService.fee}
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {activeService.description}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('apply', { service: activeService.key })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-extrabold text-[#002B1E] transition hover:brightness-105"
            >
              <span>Apply Online</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="rounded-lg border border-[#005B3B]/25 px-4 py-2 text-xs font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/15 dark:text-[#E8BD35] dark:hover:bg-white/5"
            >
              All Services
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4 lg:col-span-7 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 dark:border-white/10">
          <div className="mb-3 text-xs font-bold text-[#003D2B] dark:text-[#E8BD35]">
            Checklist of Requirements to Bring Upon Pickup
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeService.requirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-2 rounded-xl bg-[#F5F7F4] p-3 text-xs text-gray-700 dark:bg-[#162922] dark:text-gray-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

interface EmergencyQuickBarProps {
  settings: Record<string, string>;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const EmergencyQuickBar: React.FC<EmergencyQuickBarProps> = ({
  settings,
  onNotify,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const hotlines = [
    {
      key: 'brgy',
      label: 'Barangay Desk',
      number: (settings['emergency_barangay'] || '0912-345-6789').replace(' (Placeholder)', ''),
      icon: Building2,
    },
    {
      key: 'pnp',
      label: 'Police (PNP)',
      number: (settings['emergency_police'] || '911').replace(' (Placeholder)', ''),
      icon: ShieldAlert,
    },
    {
      key: 'bfp',
      label: 'Fire (BFP)',
      number: (settings['emergency_fire'] || '160').replace(' (Placeholder)', ''),
      icon: Flame,
    },
    {
      key: 'rescue',
      label: 'Rescue (MDRRMO)',
      number: (settings['emergency_rescue'] || '117').replace(' (Placeholder)', ''),
      icon: Ambulance,
    },
  ];

  const handleCopy = (key: string, label: string, num: string) => {
    navigator.clipboard?.writeText(num).catch(() => {});
    setCopiedKey(key);
    onNotify?.('info', `Copied ${label} hotline: ${num}`);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-10 sm:px-6">
      <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-xs sm:p-6 dark:border-white/10 dark:bg-[#11221C]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
              Emergency Hotlines — Tap to Copy
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Quick reference numbers for Casibarag Norte and Cabagan, Isabela (placeholder numbers until verified).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005B3B] dark:text-[#E8BD35]">
            <Phone className="h-3.5 w-3.5" />
            <span>Save to your phone</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {hotlines.map((item) => {
            const Icon = item.icon;
            const copied = copiedKey === item.key;
            const dialNumber = item.number.replace(/[^0-9+]/g, '');
            return (
              <div
                key={item.key}
                className="group flex items-center justify-between gap-2 rounded-xl border border-gray-200/90 bg-[#F5F7F4] p-3.5 text-left transition duration-150 hover:border-[#005B3B] hover:bg-white dark:border-white/10 dark:bg-[#162922] dark:hover:border-[#E8BD35]/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#003D2B] text-[#E8BD35]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      {item.label}
                    </div>
                    <div className="truncate font-mono text-sm font-bold text-[#003D2B] tabular-nums dark:text-white">
                      {item.number}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {dialNumber && (
                    <a
                      href={`tel:${dialNumber}`}
                      aria-label={`Call ${item.label} (${item.number})`}
                      title={`Call ${item.label}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#005B3B] transition hover:border-[#005B3B]/20 hover:bg-[#005B3B]/10 dark:text-[#E8BD35] dark:hover:bg-white/10"
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(item.key, item.label, item.number)}
                    aria-label={`Copy ${item.label} hotline`}
                    title="Copy number"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#005B3B]/70 transition hover:border-[#005B3B]/20 hover:bg-[#005B3B]/10 hover:text-[#003D2B] dark:text-[#E8BD35]/80 dark:hover:bg-white/10"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
