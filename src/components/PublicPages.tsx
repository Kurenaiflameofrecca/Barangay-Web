import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  Calendar,
  FileDown,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Send,
  ShieldCheck,
  Target,
  Eye,
  FileText,
  Download,
  ExternalLink,
} from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { OfficialAvatar } from './OfficialAvatar.tsx';
import { BackButton, BreadcrumbHomeButton } from './NavBack.tsx';
import {
  BARANGAY_SERVICES,
  HERO_IMAGES,
  PUROK_LIST,
  type AnnouncementItem,
  type EventItem,
  type OfficialItem,
  type PageRoute,
  type ProjectItem,
  type TransparencyDoc,
} from '../types.ts';

interface PageBannerProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  title,
  subtitle,
  eyebrow = 'Barangay Casibarag Norte · Cabagan, Isabela',
}) => (
  <div className="relative overflow-hidden bg-gradient-to-br from-[#002D1F] via-[#00442D] to-[#005B3B] text-white">
    <div
      className="pointer-events-none absolute inset-0 opacity-20"
      style={{
        backgroundImage: `url(${HERO_IMAGES.communityAerial})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00281B]/90 via-[#003D2B]/75 to-[#005B3B]/65" />
    <div
      className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
      style={{ background: 'radial-gradient(circle, #E8BD35 0%, transparent 70%)' }}
    />
    <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-11">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <BackButton variant="banner" />
        <BreadcrumbHomeButton currentTitle={title} />
      </div>
      <p className="text-xs font-semibold tracking-wide text-[#E8BD35]">{eyebrow}</p>
      <h1 className="mt-1.5 max-w-3xl text-balance font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
        {subtitle}
      </p>
    </div>
    <div className="h-1 w-full bg-gradient-to-r from-[#002D1F] via-[#E8BD35] to-[#002D1F]" />
  </div>
);

export const AboutPage: React.FC<{ onNavigate: (page: PageRoute) => void }> = ({ onNavigate }) => (
  <div>
    <PageBanner
      title="About Barangay Casibarag Norte"
      subtitle="Our heritage, mission, governance commitment, and community profile in the Municipality of Cabagan, Province of Isabela."
    />
    <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm lg:col-span-6 dark:border-white/10 dark:bg-[#11221C]">
          <SafeImage
            src={HERO_IMAGES.ricefieldChurch}
            alt="Rural landscape of Casibarag Norte, Cabagan, Isabela"
            className="h-full min-h-[280px] w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6 dark:border-white/10 dark:bg-[#11221C]">
          <h2 className="font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
            Serving Our Community, Building Our Future.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            Barangay Casibarag Norte is a welcoming agricultural and residential community in
            Cabagan, Isabela, nestled within the fertile plains of Cagayan Valley with views of the
            Sierra Madre range. This portal brings essential barangay services, public notices,
            community project updates, and transparency disclosures closer to every household.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            Specific historical dates, certified population figures, and official directory entries
            are editable placeholders until verified and published by the Barangay Secretary through
            the Admin Dashboard.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('officials')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#005B3B]"
            >
              <span>Meet Our Officials</span>
              <ArrowRight className="h-4 w-4 text-[#E8BD35]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-bold text-[#002B1E] transition hover:bg-[#D4A925]"
            >
              <span>Request a Document</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#005B3B]/10 text-[#005B3B] dark:bg-white/10 dark:text-[#E8BD35]">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
              Our Vision
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            A peaceful, resilient, and progressive Barangay Casibarag Norte where every resident
            enjoys accessible public services, transparent local leadership, clean surroundings, and
            thriving community livelihoods.
          </p>
        </div>

        <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#005B3B]/10 text-[#005B3B] dark:bg-white/10 dark:text-[#E8BD35]">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
              Our Mission
            </h3>
          </div>
          <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            To deliver prompt, honest, and inclusive governance; strengthen health, education, and
            disaster preparedness programs; invest in vital rural infrastructure; and foster unity
            across Puroks 1 through 7.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#11221C]">
        <h3 className="font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
          Community Coverage (Puroks)
        </h3>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          Administrative zone reference for online document requests and barangay assemblies.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {PUROK_LIST.map((purok) => (
            <div
              key={purok}
              className="rounded-xl border border-gray-200/80 bg-[#F5F7F4] p-4 text-center dark:border-white/10 dark:bg-[#162922]"
            >
              <MapPin className="mx-auto mb-1.5 h-5 w-5 text-[#005B3B] dark:text-[#E8BD35]" />
              <div className="font-display text-sm font-bold text-[#003D2B] dark:text-white">
                {purok}
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">Casibarag Norte</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const OfficialsPage: React.FC<{
  officials: OfficialItem[];
  onSelectOfficial: (o: OfficialItem) => void;
}> = ({ officials, onSelectOfficial }) => (
  <div>
    <PageBanner
      title="Barangay Officials"
      subtitle="Sangguniang Barangay, Sangguniang Kabataan, and key secretariat offices serving Casibarag Norte. Editable placeholders shown until verified."
    />
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {officials.map((official) => (
          <button
            key={official.id}
            type="button"
            onClick={() => onSelectOfficial(official)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#005B3B] hover:shadow-md dark:border-white/10 dark:bg-[#11221C]"
          >
            <OfficialAvatar
              photoUrl={official.photoUrl}
              fullName={official.fullName}
              position={official.position}
              className="h-60 w-full"
            />
            <div className="flex flex-1 flex-col p-5">
              <div className="text-xs font-bold text-[#005B3B] dark:text-[#E8BD35]">
                {official.position}
              </div>
              <h3 className="mt-1 font-display text-lg font-extrabold text-[#202020] dark:text-white">
                {official.isPlaceholder ? `${official.fullName}` : official.fullName}
              </h3>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {official.committee} · {official.termLabel}
              </p>
              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                {official.bio}
              </p>
              <span className="mt-auto pt-4 text-xs font-bold text-[#003D2B] underline decoration-[#E8BD35] underline-offset-4 dark:text-[#E8BD35]">
                View Official Profile
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  </div>
);

export const ServicesPage: React.FC<{
  onNavigate: (page: PageRoute, context?: { service?: string }) => void;
}> = ({ onNavigate }) => (
  <div>
    <PageBanner
      title="Barangay Services"
      subtitle="Browse available certificates, clearances, requirements, and estimated processing times. Apply online and track your request easily."
    />
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {BARANGAY_SERVICES.map((service) => (
          <div
            key={service.key}
            className="flex flex-col rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm transition hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C]"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                {service.name}
              </h3>
              <span className="shrink-0 text-xs font-bold text-[#005B3B] dark:text-[#E8BD35]">
                {service.fee}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              {service.description}
            </p>
            <div className="mt-4 text-xs font-medium text-gray-500 dark:text-gray-400">
              Estimated processing: <strong className="text-[#202020] dark:text-white">{service.processingTime}</strong>
            </div>
            <ul className="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600 dark:border-white/10 dark:text-gray-300">
              {service.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('apply', { service: service.key })}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#003D2B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#005B3B]"
            >
              <span>Apply Online</span>
              <ArrowRight className="h-4 w-4 text-[#E8BD35]" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#003D2B] to-[#005B3B] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h3 className="font-display text-xl font-extrabold">Already submitted a request?</h3>
          <p className="mt-1 text-sm text-emerald-100">
            Enter your tracking code (e.g., BCN-2026-1042) to check real-time review and pickup status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('track')}
          className="shrink-0 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-bold text-[#002B1E] transition hover:bg-[#D4A925]"
        >
          Track Application →
        </button>
      </div>
    </div>
  </div>
);

export const AnnouncementsPage: React.FC<{
  announcements: AnnouncementItem[];
  onSelectAnnouncement: (a: AnnouncementItem) => void;
}> = ({ announcements, onSelectAnnouncement }) => {
  const [category, setCategory] = useState('All');
  const categories = ['All', ...Array.from(new Set(announcements.map((a) => a.category)))];
  const filtered =
    category === 'All' ? announcements : announcements.filter((a) => a.category === category);

  return (
    <div>
      <PageBanner
        title="Announcements & Advisories"
        subtitle="Official notices, schedules, public advisories, and community reminders from Barangay Casibarag Norte."
      />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                category === cat
                  ? 'bg-[#003D2B] text-white'
                  : 'border border-gray-200 bg-white text-[#202020] hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C] dark:text-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectAnnouncement(item)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#005B3B] hover:shadow-md dark:border-white/10 dark:bg-[#11221C]"
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span className="font-bold text-[#005B3B] dark:text-[#E8BD35]">
                    {item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.publishedDate}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                  {item.summary}
                </p>
                <span className="mt-auto pt-4 text-xs font-bold text-[#003D2B] underline decoration-[#E8BD35] underline-offset-4 dark:text-[#E8BD35]">
                  Read Full Notice
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const EventsPage: React.FC<{ events: EventItem[] }> = ({ events }) => (
  <div>
    <PageBanner
      title="Events & Community Activities"
      subtitle="Upcoming assemblies, health missions, livelihood workshops, and bayanihan schedules."
    />
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm sm:flex-row dark:border-white/10 dark:bg-[#11221C]"
          >
            <SafeImage
              src={ev.imageUrl}
              alt={ev.title}
              className="h-44 w-full shrink-0 object-cover sm:h-auto sm:w-48"
            />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#005B3B] dark:text-[#E8BD35]">
                <span>{ev.category}</span>
                <span aria-hidden="true">·</span>
                <span>{ev.eventDate}</span>
              </div>
              <h3 className="mt-1 font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                {ev.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {ev.description}
              </p>
              <div className="mt-auto space-y-1 pt-4 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
                  <span>{ev.eventTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
                  <span>{ev.venue}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ProjectsPage: React.FC<{
  projects: ProjectItem[];
  onSelectProject: (p: ProjectItem) => void;
}> = ({ projects, onSelectProject }) => {
  const [statusFilter, setStatusFilter] = useState('All');
  const filtered =
    statusFilter === 'All' ? projects : projects.filter((p) => p.status === statusFilter);

  return (
    <div>
      <PageBanner
        title="Community Projects"
        subtitle="Infrastructure, health, and environmental programs building a stronger Barangay Casibarag Norte. Progress values shown are demo placeholders until verified."
      />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Planned', 'Ongoing', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                statusFilter === st
                  ? 'bg-[#003D2B] text-white'
                  : 'border border-gray-200 bg-white text-[#202020] hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C] dark:text-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#005B3B] hover:shadow-md dark:border-white/10 dark:bg-[#11221C]"
            >
              <SafeImage
                src={project.imageUrl}
                alt={project.title}
                className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#005B3B] dark:text-[#E8BD35]">
                    {project.category}
                  </span>
                  <span className="font-semibold text-gray-500 dark:text-gray-400">
                    {project.status}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                  {project.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-300">
                  {project.summary}
                </p>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    <span>Progress</span>
                    <span className="font-mono tabular-nums text-[#003D2B] dark:text-[#E8BD35]">
                      {project.progressPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#005B3B] to-[#E8BD35]"
                      style={{ width: `${project.progressPercent}%` }}
                    />
                  </div>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-gray-500 dark:text-gray-400">
                  <span className="truncate">{project.location}</span>
                  <span className="shrink-0 font-bold text-[#003D2B] underline decoration-[#E8BD35] underline-offset-2 dark:text-[#E8BD35]">
                    View Details
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TransparencyPage: React.FC<{ docs: TransparencyDoc[] }> = ({ docs }) => {
  const [cat, setCat] = useState('All');
  const categories = ['All', ...Array.from(new Set(docs.map((d) => d.category)))];
  const filtered = cat === 'All' ? docs : docs.filter((d) => d.category === cat);

  const downloadSummary = (doc: TransparencyDoc) => {
    const body = [
      'BARANGAY CASIBARAG NORTE — CABAGAN, ISABELA',
      'PUBLIC DISCLOSURE RECORD (DEMO PLACEHOLDER)',
      '------------------------------------------------------------',
      `Title: ${doc.title}`,
      `Category: ${doc.category}`,
      `Fiscal Year: ${doc.fiscalYear}`,
      `Reference Code: ${doc.fileReference}`,
      `Published Date: ${doc.publishedDate}`,
      `Amount / Scope: ${doc.amountLabel}`,
      '',
      'Summary:',
      doc.summary,
    ].join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.fileReference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageBanner
        title="Transparency & Full Disclosure"
        subtitle="Annual budgets, development fund utilization reports, procurement notices, and local ordinances."
      />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                cat === c
                  ? 'bg-[#003D2B] text-white'
                  : 'border border-gray-200 bg-white text-[#202020] hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C] dark:text-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#003D2B] text-xs font-bold text-white uppercase">
                <tr>
                  <th className="px-5 py-3.5">Document Title</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">FY</th>
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-5 py-3.5">Amount / Scope</th>
                  <th className="px-5 py-3.5 text-right">Summary File</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {filtered.map((doc) => (
                  <tr
                    key={doc.id}
                    className="transition hover:bg-[#F5F7F4] dark:hover:bg-white/5"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[#003D2B] dark:text-white">
                        {doc.title}
                      </div>
                      <div className="mt-0.5 max-w-md text-xs text-gray-500 dark:text-gray-400">
                        {doc.summary}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-700 dark:text-gray-300">
                      {doc.category}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs tabular-nums">{doc.fiscalYear}</td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                      {doc.fileReference}
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-[#005B3B] dark:text-[#E8BD35]">
                      {doc.amountLabel}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => downloadSummary(doc)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#005B3B]/30 px-3 py-1.5 text-xs font-bold text-[#003D2B] transition hover:bg-[#003D2B] hover:text-white dark:border-white/20 dark:text-[#E8BD35]"
                      >
                        <FileDown className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DownloadsPage: React.FC = () => {
  const forms = [
    {
      code: 'BCN-FORM-01',
      title: 'Barangay Clearance Requirements Checklist',
      description: 'Guide for valid IDs, Cedula, and pickup instructions at Barangay Hall Window 1.',
    },
    {
      code: 'BCN-FORM-02',
      title: 'Certificate of Indigency Request Guide',
      description: 'Eligibility and required endorsements for medical, scholarship, and welfare assistance.',
    },
    {
      code: 'BCN-FORM-03',
      title: 'Barangay Business Clearance Application Checklist',
      description: 'New and renewal documentary requirements for local stores and enterprises.',
    },
    {
      code: 'BCN-FORM-04',
      title: 'Resident Registration & Household Profile Guide',
      description: 'Information needed to verify your Purok residency record on the digital portal.',
    },
  ];

  const handleDownload = (f: typeof forms[0]) => {
    const content = [
      'BARANGAY CASIBARAG NORTE — CABAGAN, ISABELA',
      `${f.code}: ${f.title}`,
      '============================================================',
      f.description,
      '',
      'Office Hours: Monday – Friday, 8:00 AM – 5:00 PM',
      'Note: Bring original government-issued ID for verification.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${f.code}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageBanner
        title="Downloads & Guides"
        subtitle="Printable requirement checklists and resident application guides for faster Barangay Hall transactions."
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {forms.map((f) => (
            <div
              key={f.code}
              className="flex items-start justify-between gap-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#005B3B]/10 text-[#005B3B] dark:bg-white/10 dark:text-[#E8BD35]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    {f.code}
                  </div>
                  <h3 className="mt-0.5 font-display text-base font-bold text-[#003D2B] dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                    {f.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(f)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#003D2B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#005B3B]"
              >
                <Download className="h-3.5 w-3.5 text-[#E8BD35]" />
                <span>Get File</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FaqsPage: React.FC<{ onNavigate: (page: PageRoute) => void }> = ({ onNavigate }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'How do I request a Barangay Clearance online?',
      a: 'Go to Online Applications → Apply for Document, choose Barangay Clearance, fill in your Purok and purpose, and submit. You will immediately receive a tracking code (BCN-2026-XXXX) to monitor approval and pickup status.',
    },
    {
      q: 'Do I need to create an account to track an application?',
      a: 'No. Anyone with a valid tracking code can check the status on the Track Application page. Signing in with Google lets you keep a permanent history of your applications and receive status notifications.',
    },
    {
      q: 'Are the officials’ names and statistics shown on the website final?',
      a: 'No. Placeholder names and fictional demonstration statistics are shown until verified and updated by the authorized Barangay Administrator inside the Admin Dashboard.',
    },
    {
      q: 'Where do I claim approved barangay documents?',
      a: 'Once your status shows “Ready for Pickup”, visit the Barangay Casibarag Norte Hall during office hours (Mon–Fri, 8:00 AM–5:00 PM) with a valid government ID and your tracking code.',
    },
    {
      q: 'How are emergency hotlines updated?',
      a: 'Barangay administrators can update local Cabagan emergency numbers, official email, office hours, and social media links anytime from Admin Dashboard → Website Settings.',
    },
  ];

  return (
    <div>
      <PageBanner
        title="Frequently Asked Questions"
        subtitle="Common questions about document requests, tracking, accounts, and Barangay Hall schedules."
      />
      <div className="mx-auto max-w-4xl space-y-3 px-4 py-10 sm:px-6">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq.q}
              className="overflow-hidden rounded-xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="font-display text-sm font-bold text-[#003D2B] sm:text-base dark:text-white">
                  {faq.q}
                </span>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                )}
              </button>
              {isOpen && (
                <div className="border-t border-gray-100 px-5 py-4 text-sm leading-relaxed text-gray-700 dark:border-white/10 dark:text-gray-200">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-bold text-[#002B1E] transition hover:bg-[#D4A925]"
          >
            <span>Still have a question? Contact Us</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC<{
  settings: Record<string, string>;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ settings, onNotify }) => {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data.error || 'Could not send message.');
      } else {
        setSubmittedId(data.referenceId ?? 1);
        setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
        onNotify('success', 'Message sent to Barangay Casibarag Norte.');
      }
    } catch {
      onNotify('error', 'Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        title="Contact Us"
        subtitle="Reach the Barangay Hall for document inquiries, community feedback, project questions, and public concerns."
      />
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
              <h2 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                Barangay Hall Office
              </h2>
              <div className="mt-4 space-y-3.5 text-sm text-gray-700 dark:text-gray-200">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                  <div>
                    <div className="font-bold">Address</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">
                      Barangay Casibarag Norte, Municipality of Cabagan, Province of Isabela, Philippines
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                  <div>
                    <div className="font-bold">Phone</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">
                      {settings['phone_display'] || '+63 912 345 6789 (Placeholder)'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                  <div>
                    <div className="font-bold">Email</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">
                      {settings['email_display'] || 'casibaragnorte@barangay.gov.ph (Placeholder)'}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                  <div>
                    <div className="font-bold">Office Hours</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300">
                      {settings['office_hours'] || 'Mon – Fri: 8:00 AM – 5:00 PM'}
                    </div>
                  </div>
                </div>
              </div>
              <a
                href="https://maps.google.com/?q=Casibarag+Norte,+Cabagan,+Isabela,+Philippines"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#005B3B] underline decoration-[#E8BD35] underline-offset-4 dark:text-[#E8BD35]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Location in Google Maps</span>
              </a>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]">
              <SafeImage
                src={HERO_IMAGES.barangayHall}
                alt="Barangay Casibarag Norte Hall"
                className="h-52 w-full object-cover"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-[#11221C]">
            <h2 className="font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
              Send a Message or Feedback
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Inquiries are stored securely and reviewed by the Barangay Secretariat.
            </p>

            {submittedId ? (
              <div className="mt-6 rounded-xl border border-[#005B3B]/30 bg-[#F5F7F4] p-6 text-center dark:border-[#E8BD35]/30 dark:bg-[#162922]">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#005B3B] dark:text-[#E8BD35]" />
                <h3 className="mt-3 font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                  Thank you for reaching out!
                </h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  Your message has been logged (Reference #{submittedId}).
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="mt-4 rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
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
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      placeholder="09XX-XXX-XXXX"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                      placeholder="Inquiry on Barangay Clearance"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    minLength={10}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#005B3B] focus:outline-none dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                    placeholder="Write your question, concern, or suggestion..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#005B3B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4 text-[#E8BD35]" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ type: 'privacy' | 'terms' | 'accessibility' }> = ({ type }) => {
  const contentMap = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Commitment to resident data protection and responsible processing of online requests.',
      sections: [
        {
          heading: '1. Data We Collect',
          body: 'When you submit an online document application, contact inquiry, or resident profile, we collect only the information needed to verify residency and process your request (name, email, phone number, Purok, address, and document purpose).',
        },
        {
          heading: '2. Privacy Protections',
          body: 'Public tracking lookups display only masked applicant names and application status. Full personal details are restricted to the applicant and authorized barangay administrators.',
        },
        {
          heading: '3. Data Governance',
          body: 'Barangay Casibarag Norte handles resident records in accordance with the Philippine Data Privacy Act of 2012 (RA 10173). Contact the Barangay Secretary for correction or removal requests.',
        },
      ],
    },
    terms: {
      title: 'Terms of Service',
      subtitle: 'Terms governing the use of the Barangay Casibarag Norte digital portal.',
      sections: [
        {
          heading: '1. Accurate Information',
          body: 'Applicants agree to submit truthful residency details when requesting barangay clearances, certifications, or permits. Final issuance requires in-person ID verification at the Barangay Hall.',
        },
        {
          heading: '2. Placeholder Content Notice',
          body: 'Baseline statistics, fee schedules, and placeholder official profiles shown prior to administrative verification are for demonstration only and should be confirmed with the Barangay Secretary.',
        },
      ],
    },
    accessibility: {
      title: 'Accessibility Statement',
      subtitle: 'Our commitment to making public services usable on desktop, tablet, and mobile devices.',
      sections: [
        {
          heading: 'Readable & Responsive Design',
          body: 'This portal supports keyboard focus indicators, clear high-contrast emerald and gold color pairings, scalable text across mobile and desktop viewports, and a dedicated dark mode toggle.',
        },
        {
          heading: 'Need Assistance?',
          body: 'Residents needing help completing online document requests may visit the Barangay Hall help desk during office hours (Monday–Friday, 8:00 AM–5:00 PM).',
        },
      ],
    },
  };

  const page = contentMap[type];

  return (
    <div>
      <PageBanner title={page.title} subtitle={page.subtitle} />
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        {page.sections.map((s) => (
          <div
            key={s.heading}
            className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
          >
            <div className="flex items-center gap-2 text-[#005B3B] dark:text-[#E8BD35]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="font-display text-lg font-extrabold">{s.heading}</h2>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-700 dark:text-gray-200">
              {s.body}
            </p>
          </div>
        ))}
        <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Calendar className="h-3.5 w-3.5" /> Last updated: December 2026
        </p>
      </div>
    </div>
  );
};
