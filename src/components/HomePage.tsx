import React, { useState, useEffect } from 'react';
import {
  Search,
  FileText,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Settings,
  Users,
  FileCheck2,
  HandHeart,
  Home,
  Store,
  Award,
  MessageSquareMore,
  LayoutGrid,
  FolderOpen,
  CheckCircle2,
  Trophy,
  Calendar,
  Printer,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Building2,
  Trees,
  Stethoscope,
  Route,
} from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import { OfficialAvatar } from './OfficialAvatar.tsx';
import {
  EmergencyQuickBar,
  QuickTrackerStrip,
  ServiceRequirementsPreview,
} from './HomeExtras.tsx';
import {
  HERO_IMAGES,
  PUROK_LIST,
  type AnnouncementItem,
  type EventItem,
  type OfficialItem,
  type PageRoute,
  type ProjectItem,
  type PublicStats,
} from '../types.ts';

interface HomePageProps {
  announcements: AnnouncementItem[];
  officials: OfficialItem[];
  projects: ProjectItem[];
  events: EventItem[];
  settings: Record<string, string>;
  stats: PublicStats;
  onNavigate: (page: PageRoute, context?: { service?: string; trackingCode?: string }) => void;
  onSelectAnnouncement: (item: AnnouncementItem) => void;
  onSelectOfficial: (item: OfficialItem) => void;
  onSelectProject: (item: ProjectItem) => void;
  onNotify?: (type: 'success' | 'error' | 'info', text: string) => void;
}

function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target);
      return;
    }
    let frameId = 0;
    const start = performance.now();
    const from = Math.floor(target * 0.65);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);
  return value;
}

const HERO_SLIDES = [
  {
    image: HERO_IMAGES.ricefieldChurch,
    alt: 'Panoramic view of Barangay Casibarag Norte green rice fields, Sierra Madre mountains, and rural parish chapel',
    subtitle: '“Serving Our Community, Building Our Future.”',
    badgeLine1: 'Together for a',
    badgeLine2: 'Stronger Casibarag Norte!',
    variant: 'ribbons' as const,
  },
  {
    image: HERO_IMAGES.barangayHall,
    alt: 'Modern Barangay Hall civic building with emerald roof trim and shaded veranda',
    subtitle: '“Serving Our Community, Building Our Future.”',
    badgeLine1: 'Together for a',
    badgeLine2: 'Stronger Casibarag Norte!',
    variant: 'flag' as const,
  },
  {
    image: HERO_IMAGES.communityAerial,
    alt: 'Aerial view of the rural barangay community surrounded by rice paddies and mountains',
    subtitle: 'Transparent, responsive public service across Puroks 1 to 7.',
    badgeLine1: 'Proudly Serving',
    badgeLine2: 'Casibarag Norte!',
    variant: 'ribbons' as const,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  announcements,
  officials,
  projects,
  events,
  settings,
  stats,
  onNavigate,
  onSelectAnnouncement,
  onSelectOfficial,
  onSelectProject,
  onNotify,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [selectedPurok, setSelectedPurok] = useState<string>(PUROK_LIST[0]);

  const animResidents = useCountUp(stats.registeredResidents);
  const animApps = useCountUp(stats.totalApplications);
  const animCompleted = useCountUp(stats.completedRequests);

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  const currentSlide = HERO_SLIDES[slideIndex];
  const featuredAnnouncements = announcements.slice(0, 3);
  const topOfficials = officials.slice(0, 4);
  const featuredProjects = projects.slice(0, 3);

  const serviceTiles = [
    {
      label: 'Barangay Clearance',
      icon: FileCheck2,
      action: () => onNavigate('apply', { service: 'Barangay Clearance' }),
    },
    {
      label: 'Certificate of Indigency',
      icon: HandHeart,
      action: () => onNavigate('apply', { service: 'Certificate of Indigency' }),
    },
    {
      label: 'Certificate of Residency',
      icon: Home,
      action: () => onNavigate('apply', { service: 'Certificate of Residency' }),
    },
    {
      label: 'Business Clearance',
      icon: Store,
      action: () => onNavigate('apply', { service: 'Business Clearance' }),
    },
    {
      label: 'Barangay Certification',
      icon: Award,
      action: () => onNavigate('apply', { service: 'Barangay Certification' }),
    },
    {
      label: 'Other Requests',
      icon: MessageSquareMore,
      action: () => onNavigate('apply', { service: 'Other Requests' }),
    },
    {
      label: 'Track Application',
      icon: Search,
      action: () => onNavigate('track'),
    },
    {
      label: 'View All Services →',
      icon: LayoutGrid,
      action: () => onNavigate('services'),
    },
  ];

  return (
    <div className="space-y-0">
      {/* FULL-WIDTH PANORAMIC HERO CAROUSEL */}
      <section
        className="relative overflow-hidden bg-[#002E1E]"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div className="relative min-h-[340px] sm:min-h-[390px] lg:min-h-[420px]">
          <img
            key={currentSlide.image}
            src={currentSlide.image}
            alt={currentSlide.alt}
            referrerPolicy="no-referrer"
            className="animate-hero-fade absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* Measured emerald overlay for strong readability matching reference */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#002E1E]/88 via-[#003D2B]/55 to-[#002E1E]/22"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#002B1C]/72 via-transparent to-[#002B1C]/15"
            aria-hidden="true"
          />

          {/* Slide Variant Artwork: Curved Emerald & Gold Ribbons OR Stylized Philippine Flag */}
          {currentSlide.variant === 'flag' ? (
            <svg
              viewBox="0 0 210 380"
              className="pointer-events-none absolute top-0 left-0 hidden h-full w-32 drop-shadow-xl sm:block lg:w-44"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Royal Blue Top Wave */}
              <path d="M0,0 L165,0 C95,85 55,145 0,210 Z" fill="#0038A8" opacity="0.92" />
              {/* Crimson Bottom Wave */}
              <path d="M0,190 C65,245 110,305 155,380 L0,380 Z" fill="#CE1126" opacity="0.92" />
              {/* Crisp White Triangle */}
              <path d="M0,10 Q95,120 120,190 Q95,260 0,370 Z" fill="#FFFFFF" opacity="0.96" />
              {/* Golden Sun */}
              <circle cx="42" cy="190" r="18" fill="#FCD116" />
              <g stroke="#FCD116" strokeWidth="3.5" strokeLinecap="round">
                <line x1="42" y1="158" x2="42" y2="222" />
                <line x1="10" y1="190" x2="74" y2="190" />
                <line x1="19" y1="167" x2="65" y2="213" />
                <line x1="65" y1="167" x2="19" y2="213" />
              </g>
              {/* 3 Stars */}
              <circle cx="24" cy="96" r="5" fill="#FCD116" />
              <circle cx="24" cy="284" r="5" fill="#FCD116" />
              <circle cx="96" cy="190" r="5" fill="#FCD116" />
            </svg>
          ) : (
            <>
              {/* Top-left to bottom-left green & gold curved swoosh (matches Reference 1) */}
              <svg
                viewBox="0 0 260 420"
                className="pointer-events-none absolute top-0 left-0 hidden h-full w-32 sm:block lg:w-40"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0,0 L118,0 C40,120 18,220 96,420 L0,420 Z" fill="#005B3B" opacity="0.82" />
                <path
                  d="M0,185 C48,140 92,95 142,60 C82,130 42,210 0,320 Z"
                  fill="#E8BD35"
                  opacity="0.92"
                />
                <path
                  d="M0,245 C60,210 92,165 135,105 C78,200 48,290 6,420 L0,420 Z"
                  fill="#15803D"
                  opacity="0.85"
                />
              </svg>
              {/* Bottom-right green & gold curved corner swoosh */}
              <svg
                viewBox="0 0 360 120"
                className="pointer-events-none absolute right-0 bottom-0 h-20 w-56 sm:h-24 sm:w-80"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M360,0 C280,68 180,98 0,120 L360,120 Z" fill="#003D2B" opacity="0.88" />
                <path
                  d="M360,28 C295,78 215,104 95,120 L165,120 C248,108 312,86 360,52 Z"
                  fill="#E8BD35"
                  opacity="0.9"
                />
                <path d="M360,56 C310,92 250,112 185,120 L360,120 Z" fill="#005B3B" opacity="0.95" />
              </svg>
            </>
          )}

          {/* Hero Bottom Thin Curved Ribbon */}
          <svg
            viewBox="0 0 1440 30"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,18 Q360,0 720,16 T1440,8 L1440,30 L0,30 Z" fill="#004D32" />
            <path d="M0,22 Q360,4 720,20 T1440,12 L1440,25 Q720,24 0,26 Z" fill="#E8BD35" opacity="0.78" />
          </svg>

          {/* Hero Foreground Content */}
          <div className="relative z-10 mx-auto flex min-h-[340px] max-w-[1440px] flex-col justify-center px-6 py-10 sm:min-h-[390px] sm:px-12 lg:min-h-[420px] lg:flex-row lg:items-end lg:justify-between lg:px-20 lg:pb-14">
            <div className="max-w-3xl lg:pl-8">
              <p className="font-display text-lg font-extrabold tracking-[0.04em] text-white uppercase drop-shadow sm:text-2xl lg:text-[26px]">
                Welcome to
              </p>
              <h1 className="mt-0.5 font-display text-3xl font-extrabold tracking-tight uppercase drop-shadow-lg sm:text-5xl lg:text-[50px] lg:leading-[1.06] xl:whitespace-nowrap">
                <span className="bg-gradient-to-b from-[#FCE588] via-[#E8BD35] to-[#D19D1B] bg-clip-text text-transparent">
                  Barangay
                </span>{' '}
                <span className="text-white">Casibarag Norte</span>
              </h1>
              <p className="mt-2.5 text-base font-bold italic text-white drop-shadow sm:text-xl lg:text-[22px]">
                {currentSlide.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C69B19]/60 bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-6 py-2.5 text-sm font-extrabold text-[#0A1F16] shadow-lg transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  <Search className="h-4 w-4" />
                  <span>Explore Barangay</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('apply')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E8BD35]/85 bg-[#004D32]/90 px-6 py-2.5 text-sm font-bold text-white shadow-lg backdrop-blur-xs transition hover:-translate-y-0.5 hover:bg-[#005B3B]"
                >
                  <FileText className="h-4 w-4 text-white" />
                  <span>Online Services</span>
                  <ArrowRight className="h-4 w-4 text-[#E8BD35]" />
                </button>
              </div>
            </div>

            {/* Right Decorative Handwritten-Feel Message with Curved Gold Swoosh */}
            <div className="mt-7 self-start text-left lg:mt-0 lg:self-end lg:pb-1 lg:text-right">
              <p className="font-display text-xl font-extrabold italic leading-tight text-white drop-shadow-md sm:text-2xl lg:text-[26px]">
                {currentSlide.badgeLine1}
                <br />
                {currentSlide.badgeLine2}
              </p>
              <svg
                viewBox="0 0 220 18"
                className="mt-1 h-3.5 w-48 lg:ml-auto lg:w-56"
                aria-hidden="true"
              >
                <path
                  d="M4,14 Q110,2 216,10"
                  fill="none"
                  stroke="#E8BD35"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Subtle Left / Right Carousel Arrows */}
          <button
            type="button"
            onClick={() =>
              setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
            aria-label="Previous hero slide"
            className="absolute top-1/2 left-2.5 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition hover:bg-[#003D2B] sm:left-4"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next hero slide"
            className="absolute top-1/2 right-2.5 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white transition hover:bg-[#003D2B] sm:right-4"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Carousel Indicators */}
          <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-2.5 w-2.5 rounded-full border border-white/60 transition ${
                  idx === slideIndex
                    ? 'scale-110 bg-[#E8BD35] border-[#E8BD35]'
                    : 'bg-white/75 hover:bg-white'
                }`}
              />
            ))}
          </div>

          {/* Subtle Auto-Slide Progress Bar */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0.5 bg-white/15"
            aria-hidden="true"
          >
            <div
              key={slideIndex}
              className="animate-hero-progress h-full w-full bg-[#E8BD35]"
              style={{ animationPlayState: heroPaused ? 'paused' : 'running' }}
            />
          </div>
        </div>
      </section>

      {/* THREE-COLUMN SIGNATURE CONTENT HUB */}
      <section className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:py-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* COLUMN 1: LATEST ANNOUNCEMENTS */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#11221C]">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#003D2B] to-[#005B3B] px-4 py-2.5 text-white">
              <div className="flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-[#E8BD35]" />
                <h2 className="font-display text-base font-extrabold">Latest Announcements</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                className="rounded-full bg-[#E8BD35] px-3 py-1 text-[11px] font-bold text-[#002B1E] shadow-xs transition hover:bg-[#F3CB4B]"
              >
                View All →
              </button>
            </div>

            <div className="flex-1 divide-y divide-gray-200/80 px-4 py-2 dark:divide-white/10">
              {featuredAnnouncements.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAnnouncement(item)}
                  className="group flex w-full items-center gap-3 py-2.5 text-left transition"
                >
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.category}
                    className="h-15 w-24 shrink-0 rounded-md object-cover shadow-xs transition group-hover:scale-[1.03]"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-1 font-display text-[13px] font-extrabold text-[#111827] transition group-hover:text-[#005B3B] dark:text-white dark:group-hover:text-[#E8BD35]">
                      {item.title}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1 text-[10.5px] font-medium text-gray-500 dark:text-gray-400">
                      <Calendar className="h-3 w-3 text-[#005B3B] dark:text-[#E8BD35]" />
                      <span>{item.publishedDate}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-600 dark:text-gray-300">
                      {item.summary}
                    </p>
                  </div>
                </button>
              ))}
              {featuredAnnouncements.length === 0 && (
                <p className="py-8 text-center text-xs text-gray-500 dark:text-gray-400">
                  No announcements published yet.
                </p>
              )}
            </div>
          </div>

          {/* COLUMN 2: OUR SERVICES (4x2 EXACT TILE GRID) */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#11221C]">
            <div className="flex items-center gap-2 bg-gradient-to-r from-[#003D2B] to-[#005B3B] px-4 py-2.5 text-white">
              <Settings className="h-5 w-5 text-white" />
              <h2 className="font-display text-base font-extrabold">Our Services</h2>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2.5 bg-[#F7F9F7] p-3.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 dark:bg-[#0D1A15]">
              {serviceTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.label}
                    type="button"
                    onClick={tile.action}
                    className="group flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-2 py-3 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-[#005B3B] hover:shadow-md dark:border-white/10 dark:bg-[#152820] dark:hover:border-[#E8BD35]/70"
                  >
                    <Icon className="mb-1.5 h-7 w-7 text-[#004D32] transition group-hover:scale-110 group-hover:text-[#005B3B] dark:text-[#E8BD35]" />
                    <span className="text-[10.5px] font-bold leading-tight text-[#202020] group-hover:text-[#003D2B] dark:text-gray-100 dark:group-hover:text-[#E8BD35]">
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* COLUMN 3: BARANGAY OFFICIALS (4 VERTICAL CARDS) */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-sm lg:col-span-4 dark:border-white/10 dark:bg-[#11221C]">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#003D2B] to-[#005B3B] px-4 py-2.5 text-white">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-white" />
                <h2 className="font-display text-base font-extrabold">Barangay Officials</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('officials')}
                className="rounded-full bg-[#E8BD35] px-3 py-1 text-[11px] font-bold text-[#002B1E] shadow-xs transition hover:bg-[#F3CB4B]"
              >
                View All →
              </button>
            </div>

            <div className="grid flex-1 grid-cols-2 gap-2.5 p-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {topOfficials.map((official) => (
                <button
                  key={official.id}
                  type="button"
                  onClick={() => onSelectOfficial(official)}
                  className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white text-center shadow-xs transition hover:-translate-y-0.5 hover:border-[#005B3B] hover:shadow-md dark:border-white/10 dark:bg-[#152820]"
                >
                  <OfficialAvatar
                    photoUrl={official.photoUrl}
                    fullName={official.fullName}
                    position={official.position}
                    className="h-29 w-full"
                  />
                  <div className="flex flex-1 flex-col justify-center bg-white px-1.5 py-2 dark:bg-[#152820]">
                    <div className="text-[11px] font-extrabold leading-tight text-[#111827] dark:text-white">
                      {official.position}
                    </div>
                    <div className="mt-1 truncate text-[9.5px] font-medium text-gray-500 dark:text-gray-300">
                      {official.isPlaceholder ? '(Name Placeholder)' : official.fullName}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY STATISTICS AND PROJECTS FULL-WIDTH DARK GREEN SECTION */}
      <section className="relative overflow-hidden bg-[#003D2B] text-white">
        <img
          src={HERO_IMAGES.communityAerial}
          alt="Aerial landscape of Barangay Casibarag Norte community"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-42"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#002D1E]/90 via-[#003D2B]/78 to-[#002D1E]/88"
          aria-hidden="true"
        />

        {/* Sweeping Emerald & Gold Ribbon Accent (bottom-left matching mockup) */}
        <svg
          viewBox="0 0 420 120"
          className="pointer-events-none absolute bottom-0 left-0 h-20 w-72 sm:w-[420px]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,45 Q150,95 360,120 L0,120 Z" fill="#004D32" opacity="0.92" />
          <path d="M0,62 Q140,104 300,120 L250,120 Q120,102 0,76 Z" fill="#E8BD35" opacity="0.92" />
        </svg>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-7 sm:px-6 lg:py-8">
          <div className="grid grid-cols-1 items-center gap-7 xl:grid-cols-12">
            {/* LEFT SIDE: STATISTICS */}
            <div className="xl:col-span-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/30">
                <div className="flex items-start gap-2.5 sm:pr-4">
                  <Users className="mt-1.5 h-9 w-9 shrink-0 text-[#E8BD35]" />
                  <div>
                    <div className="text-xs font-bold text-white/95">Our Community</div>
                    <div className="font-display text-3xl font-extrabold tracking-tight text-white tabular-nums lg:text-[34px]">
                      {animResidents.toLocaleString()}+
                    </div>
                    <div className="text-[11px] font-medium text-emerald-100/90">
                      Registered Residents
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:px-4">
                  <FolderOpen className="mt-1.5 h-9 w-9 shrink-0 text-[#E8BD35]" />
                  <div>
                    <div className="text-xs font-bold text-white/95">Total Applications</div>
                    <div className="font-display text-3xl font-extrabold tracking-tight text-white tabular-nums lg:text-[34px]">
                      {animApps.toLocaleString()}+
                    </div>
                    <div className="text-[11px] font-medium text-emerald-100/90">Processed</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:pl-4">
                  <CheckCircle2 className="mt-1.5 h-9 w-9 shrink-0 text-[#E8BD35]" />
                  <div>
                    <div className="text-xs font-bold text-white/95">Completed Requests</div>
                    <div className="font-display text-3xl font-extrabold tracking-tight text-white tabular-nums lg:text-[34px]">
                      {animCompleted.toLocaleString()}+
                    </div>
                    <div className="text-[11px] font-medium text-emerald-100/90">This Year</div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[10.5px] text-[#E8BD35]/90">
                Sample demonstration figures (fictional until verified in Barangay Records).
              </p>
            </div>

            {/* RIGHT SIDE: COMMUNITY PROJECTS (EXACT REFERENCE CARD STYLE) */}
            <div className="xl:col-span-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#E8BD35]" />
                  <h2 className="font-display text-base font-extrabold text-white sm:text-lg">
                    Community Projects
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="rounded-full bg-[#E8BD35] px-3.5 py-1 text-[11px] font-bold text-[#002B1E] shadow-xs transition hover:bg-[#F3CB4B]"
                >
                  View All →
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {featuredProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="group flex flex-col overflow-hidden rounded-xl border-2 border-white/85 bg-white text-left text-[#202020] shadow-lg transition hover:-translate-y-1 hover:border-[#E8BD35] dark:bg-[#10211B] dark:text-white"
                  >
                    <div className="h-24 w-full overflow-hidden">
                      <SafeImage
                        src={project.imageUrl}
                        alt={project.title}
                        fallbackTitle={project.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 items-end justify-between gap-1.5 px-2.5 py-2">
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 font-display text-[11px] font-extrabold leading-tight text-[#111827] dark:text-white">
                          {project.title}
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-bold text-white ${
                          project.status === 'Completed'
                            ? 'bg-[#005B3B]'
                            : project.status === 'Planned'
                              ? 'bg-[#64748B]'
                              : 'bg-[#006B3F]'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE OFFICE STATUS & QUICK APPLICATION TRACKER */}
      <QuickTrackerStrip
        onTrack={(code) => onNavigate('track', { trackingCode: code })}
        onNavigate={onNavigate}
      />

      {/* 4-STEP ONLINE SERVICE GUIDE & INTERACTIVE REQUIREMENTS CHECKLIST */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
              Citizen’s Charter · Fast Digital Queue
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#003D2B] sm:text-3xl dark:text-white">
              How to Request Barangay Documents Online
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#005B3B]"
            >
              <FileText className="h-3.5 w-3.5 text-[#E8BD35]" />
              <span>Start Application</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('print')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#003D2B]/30 bg-white px-4 py-2 text-xs font-bold text-[#003D2B] transition hover:border-[#003D2B] hover:bg-[#F5F7F4] dark:border-[#E8BD35]/50 dark:bg-[#11221C] dark:text-[#E8BD35]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Open Print Center</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Choose Document',
              desc: 'Select Clearance, Indigency, Residency, Business Permit, or Special Certification.',
              icon: LayoutGrid,
            },
            {
              step: '02',
              title: 'Submit Details Online',
              desc: 'Enter your Purok, address, contact info, and purpose to receive a tracking code.',
              icon: FileText,
            },
            {
              step: '03',
              title: 'Track Live Progress',
              desc: 'Use your BCN tracking code anytime to verify secretary review and readiness.',
              icon: Search,
            },
            {
              step: '04',
              title: 'Claim or Print Copy',
              desc: 'Bring a valid ID to claim your signed & sealed document at the Barangay Hall.',
              icon: Printer,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C]"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#003D2B] text-[#E8BD35]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#005B3B]/60 dark:text-[#E8BD35]/70">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Requirements & Processing Time Explorer */}
        <ServiceRequirementsPreview onNavigate={onNavigate} />
      </section>

      {/* UPCOMING EVENTS & COMMUNITY ACTIVITIES */}
      <section className="border-y border-[#005B3B]/10 bg-white py-8 dark:border-white/10 dark:bg-[#0E1D17] lg:py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                Calendar of Activities
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
                Upcoming Events & Assemblies
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="rounded-full bg-[#E8BD35] px-4 py-1.5 text-xs font-bold text-[#002B1E] shadow-xs transition hover:bg-[#F3CB4B]"
            >
              View Full Calendar →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {events.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200/90 bg-[#F5F7F4] shadow-xs transition hover:border-[#005B3B] dark:border-white/10 dark:bg-[#142720]"
              >
                <SafeImage
                  src={ev.imageUrl}
                  alt={ev.title}
                  className="h-32 w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#005B3B] dark:text-[#E8BD35]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{ev.eventDate}</span>
                  </div>
                  <h3 className="mt-1 font-display text-sm font-extrabold text-[#003D2B] dark:text-white">
                    {ev.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-600 dark:text-gray-300">
                    {ev.description}
                  </p>
                  <div className="mt-auto space-y-1 pt-3 text-[11px] text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3 text-[#005B3B] dark:text-[#E8BD35]" />
                      <span>{ev.eventTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3 text-[#005B3B] dark:text-[#E8BD35]" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BARANGAY FACILITIES, PUROKS & PRINTABLE INFORMATION CARD */}
      <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Facilities & Puroks */}
          <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-xs lg:col-span-7 dark:border-white/10 dark:bg-[#11221C]">
            <p className="text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
              Community Infrastructure & Coverage
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
              Barangay Facilities & Purok Zones
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Barangay Hall', note: 'Main Office', icon: Building2 },
                { label: 'Health Center', note: 'Outpatient & Care', icon: Stethoscope },
                { label: 'Eco-Park & Plaza', note: 'Community Space', icon: Trees },
                { label: 'Access Roads', note: 'Solar-Lit Routes', icon: Route },
              ].map((fac) => {
                const Icon = fac.icon;
                return (
                  <div
                    key={fac.label}
                    className="rounded-xl border border-gray-200 bg-[#F5F7F4] p-3.5 text-center dark:border-white/10 dark:bg-[#162922]"
                  >
                    <Icon className="mx-auto mb-1.5 h-6 w-6 text-[#005B3B] dark:text-[#E8BD35]" />
                    <div className="font-display text-xs font-extrabold text-[#003D2B] dark:text-white">
                      {fac.label}
                    </div>
                    <div className="text-[10.5px] text-gray-500 dark:text-gray-400">
                      {fac.note}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold text-gray-600 dark:text-gray-300">
                  Interactive Purok Coverage (Select a zone):
                </span>
                <span className="font-semibold text-[#005B3B] dark:text-[#E8BD35]">
                  Casibarag Norte
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PUROK_LIST.map((purok) => {
                  const active = selectedPurok === purok;
                  return (
                    <button
                      key={purok}
                      type="button"
                      onClick={() => setSelectedPurok(purok)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition duration-150 ${
                        active
                          ? 'border-[#003D2B] bg-[#003D2B] text-[#E8BD35] shadow-xs'
                          : 'border-[#005B3B]/20 bg-[#F5F7F4] text-[#003D2B] hover:border-[#005B3B] dark:border-white/10 dark:bg-[#162922] dark:text-gray-200'
                      }`}
                    >
                      {purok}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#005B3B]/15 bg-[#F5F7F4] p-3.5 text-xs dark:border-white/10 dark:bg-[#162922]">
                <div>
                  <div className="font-display font-extrabold text-[#003D2B] dark:text-white">
                    {selectedPurok}, Casibarag Norte
                  </div>
                  <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-300">
                    Served by Barangay Hall Window 1 · Bring 1 valid ID or Purok endorsement when claiming.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('apply', { service: 'Certificate of Residency' })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#003D2B] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#005B3B]"
                >
                  <span>Request Residency</span>
                  <ArrowRight className="h-3 w-3 text-[#E8BD35]" />
                </button>
              </div>
            </div>
          </div>

          {/* Printable Directory & Citizen's Charter Card */}
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-[#003D2B] via-[#004D32] to-[#005B3B] p-6 text-white shadow-sm lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-[#E8BD35]">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold tracking-wide uppercase">
                  Printable Public Information
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight">
                Print Official Barangay Forms & Hotlines Poster
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/90 sm:text-sm">
                Need an A4 Barangay Clearance draft, Certificate of Indigency, Residency, Business
                Clearance, or a posted Emergency Hotlines Directory for your home or purok?
              </p>

              <div className="mt-4 space-y-1.5 rounded-xl bg-white/10 p-3.5 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#E8BD35]" />
                  <span>
                    Hotline:{' '}
                    <strong>
                      {(settings['emergency_barangay'] || '0912-345-6789').replace(' (Placeholder)', '')}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#E8BD35]" />
                  <span>{settings['office_hours'] || 'Mon – Fri: 8:00 AM – 5:00 PM'}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('print')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-extrabold text-[#002B1E] shadow transition hover:bg-[#F3CB4B]"
              >
                <Printer className="h-4 w-4" />
                <span>Print Information & Forms</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('downloads')}
                className="rounded-lg border border-white/30 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
              >
                View Guides
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ONE-TAP EMERGENCY HOTLINES */}
      <EmergencyQuickBar settings={settings} onNotify={onNotify} />
    </div>
  );
};
