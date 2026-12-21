import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Sun,
  Moon,
  Home,
  ChevronDown,
  Search,
  User,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Facebook,
  Youtube,
  Instagram,
} from 'lucide-react';
import { BarangaySeal } from './BarangaySeal.tsx';
import type { PageRoute, UserProfile } from '../types.ts';

interface PortalHeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute, context?: { service?: string }) => void;
  settings: Record<string, string>;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSearch: () => void;
  user: UserProfile | null;
  onSignOut: () => void;
  unreadNotifications: number;
}

interface NavDropdownItem {
  label: string;
  page: PageRoute;
  service?: string;
}

interface NavGroup {
  label: string;
  page: PageRoute;
  items?: NavDropdownItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'About Barangay',
    page: 'about',
    items: [
      { label: 'Profile & History', page: 'about' },
      { label: 'Vision & Mission', page: 'about' },
      { label: 'FAQs', page: 'faqs' },
    ],
  },
  {
    label: 'Barangay Officials',
    page: 'officials',
    items: [
      { label: 'All Officials Directory', page: 'officials' },
      { label: 'Executive & Council', page: 'officials' },
      { label: 'Sangguniang Kabataan', page: 'officials' },
    ],
  },
  {
    label: 'Barangay Services',
    page: 'services',
    items: [
      { label: 'View All Services', page: 'services' },
      { label: 'Barangay Clearance', page: 'apply', service: 'Barangay Clearance' },
      { label: 'Certificate of Indigency', page: 'apply', service: 'Certificate of Indigency' },
      { label: 'Certificate of Residency', page: 'apply', service: 'Certificate of Residency' },
      { label: 'Business Clearance', page: 'apply', service: 'Business Clearance' },
      { label: 'Barangay Certification', page: 'apply', service: 'Barangay Certification' },
    ],
  },
  {
    label: 'Online Applications',
    page: 'apply',
    items: [
      { label: 'Apply for Document', page: 'apply' },
      { label: 'Track Application', page: 'track' },
      { label: 'Print Center & Forms', page: 'print' },
    ],
  },
  {
    label: 'Announcements',
    page: 'announcements',
    items: [
      { label: 'Latest Announcements', page: 'announcements' },
      { label: 'Community Advisories', page: 'announcements' },
    ],
  },
  {
    label: 'Events & Activities',
    page: 'events',
    items: [
      { label: 'Upcoming Events', page: 'events' },
      { label: 'Community Activities', page: 'events' },
    ],
  },
  {
    label: 'Projects',
    page: 'projects',
    items: [
      { label: 'All Projects', page: 'projects' },
      { label: 'Road Improvement Project', page: 'projects' },
      { label: 'Health Center Program', page: 'projects' },
      { label: 'Clean & Green Program', page: 'projects' },
    ],
  },
  {
    label: 'Transparency',
    page: 'transparency',
    items: [
      { label: 'Full Disclosure Board', page: 'transparency' },
      { label: 'Downloadable Forms', page: 'downloads' },
      { label: 'Printable Info & Certificates', page: 'print' },
    ],
  },
  { label: 'Contact Us', page: 'contact' },
];

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  currentPage,
  onNavigate,
  settings,
  darkMode,
  onToggleDarkMode,
  onOpenSearch,
  user,
  onSignOut,
  unreadNotifications,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (page: PageRoute, service?: string) => {
    setOpenDropdown(null);
    setUserMenuOpen(false);
    setMobileOpen(false);
    onNavigate(page, service ? { service } : undefined);
  };

  const phoneDisplay = settings['phone_display'] || '+63 912 345 6789';
  const emailDisplay = settings['email_display'] || 'casibaragnorte@barangay.gov.ph';
  const officeHours = settings['office_hours'] || 'Mon – Fri: 8:00 AM – 5:00 PM';
  const fbUrl = settings['facebook_url'] || 'https://facebook.com';
  const ytUrl = settings['youtube_url'] || 'https://youtube.com';
  const igUrl = settings['instagram_url'] || 'https://instagram.com';

  return (
    <div ref={headerRef} className="no-print sticky top-0 z-40 shadow-sm">
      {/* TOP INFORMATION BAR */}
      <div className="bg-[#003D2B] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 text-[11px] sm:px-6 lg:text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="flex items-center gap-1.5 whitespace-nowrap font-medium">
              <MapPin className="h-3.5 w-3.5 text-[#E8BD35]" />
              <span>Casibarag Norte, Cabagan, Isabela</span>
            </span>
            <span className="hidden items-center gap-1.5 whitespace-nowrap font-medium sm:flex">
              <Phone className="h-3.5 w-3.5 text-[#E8BD35]" />
              <span>{phoneDisplay.replace(' (Placeholder)', '')}</span>
            </span>
            <span className="hidden items-center gap-1.5 whitespace-nowrap font-medium md:flex">
              <Mail className="h-3.5 w-3.5 text-[#E8BD35]" />
              <span>{emailDisplay.replace(' (Placeholder)', '')}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden items-center gap-1.5 whitespace-nowrap font-medium lg:flex">
              <Clock className="h-3.5 w-3.5 text-[#E8BD35]" />
              <span>{officeHours}</span>
            </span>

            <div className="hidden items-center gap-1.5 sm:flex">
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Barangay Casibarag Norte on Facebook"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1877F2] text-white transition hover:scale-110"
              >
                <Facebook className="h-3 w-3" />
              </a>
              <a
                href={ytUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Barangay Casibarag Norte on YouTube"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF0000] text-white transition hover:scale-110"
              >
                <Youtube className="h-3 w-3" />
              </a>
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Barangay Casibarag Norte on Instagram"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white transition hover:scale-110"
              >
                <Instagram className="h-3 w-3" />
              </a>
            </div>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex items-center gap-1.5 rounded-full bg-black/25 px-1.5 py-0.5 transition hover:bg-black/35"
            >
              <Sun className={`h-3.5 w-3.5 ${darkMode ? 'text-white/50' : 'text-[#E8BD35]'}`} />
              <span className="relative inline-block h-4 w-7 rounded-full bg-white/20">
                <span
                  className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${
                    darkMode ? 'translate-x-3.5 bg-[#E8BD35]' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <Moon className={`h-3.5 w-3.5 ${darkMode ? 'text-[#E8BD35]' : 'text-white/60'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* MAIN WHITE HEADER & NAVIGATION */}
      <header className="relative border-b border-[#005B3B]/15 bg-white dark:border-white/10 dark:bg-[#0F1F19]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:gap-3 lg:py-2.5">
          {/* LEFT BRAND LOCKUP WITH PROUD OVERLAPPING SEAL */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="relative flex shrink-0 items-center gap-2.5 text-left transition hover:opacity-95 sm:gap-3"
          >
            <div className="relative z-30 -my-1 flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-md ring-2 ring-[#003D2B]/15 sm:h-16 sm:w-16 xl:h-[78px] xl:w-[78px] xl:-mb-5 dark:bg-[#0F1F19] dark:ring-[#E8BD35]/40">
              <BarangaySeal size={74} className="h-full w-full" />
            </div>
            <div className="leading-[1.06]">
              <div className="font-display text-[11px] font-extrabold tracking-[0.04em] text-[#003D2B] uppercase dark:text-[#E8BD35] sm:text-xs xl:text-[15px]">
                Barangay
              </div>
              <div className="font-display text-[15px] font-extrabold tracking-tight text-[#003D2B] uppercase dark:text-white sm:text-lg xl:text-[21px]">
                Casibarag Norte
              </div>
              <div className="hidden text-[10.5px] font-semibold italic text-[#005B3B]/90 dark:text-emerald-200/85 sm:block xl:text-[11px]">
                Serving Our Community, Building Our Future.
              </div>
            </div>
          </button>

          {/* RIGHT NAVIGATION BAR + LOGIN CTA (Matches Screenshot Layout) */}
          <div className="flex min-w-0 items-center gap-1.5 xl:gap-2">
            <nav
              className="hidden items-center gap-0.5 rounded-lg bg-[#F5F7F4] px-1 py-1 xl:flex dark:bg-[#162922]"
              aria-label="Primary navigation"
            >
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`flex shrink-0 items-center gap-1 rounded-md px-2.5 py-2 text-[11px] font-bold whitespace-nowrap transition ${
                  currentPage === 'home'
                    ? 'bg-[#003D2B] text-white shadow-xs'
                    : 'text-[#202020] hover:bg-white hover:text-[#005B3B] dark:text-gray-100 dark:hover:bg-white/10'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                <span>Home</span>
              </button>

              {NAV_GROUPS.map((group) => {
                const isActive =
                  currentPage === group.page ||
                  (group.items?.some((item) => item.page === currentPage) ?? false);
                const isOpen = openDropdown === group.label;

                return (
                  <div
                    key={group.label}
                    className="relative"
                    onMouseEnter={() => group.items && setOpenDropdown(group.label)}
                    onMouseLeave={() => group.items && setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (group.items) {
                          setOpenDropdown(isOpen ? null : group.label);
                        } else {
                          handleNavClick(group.page);
                        }
                      }}
                      className={`flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-2 text-[10.5px] font-bold tracking-[-0.01em] whitespace-nowrap transition 2xl:px-2 2xl:text-[11px] ${
                        isActive
                          ? 'bg-[#003D2B] text-white'
                          : 'text-[#202020] hover:bg-white hover:text-[#005B3B] dark:text-gray-100 dark:hover:bg-white/10'
                      }`}
                    >
                      <span>{group.label}</span>
                      {group.items && <ChevronDown className="h-2.5 w-2.5 opacity-75" />}
                    </button>

                    {group.items && isOpen && (
                      <div className="animate-slide-down absolute top-full left-0 z-50 w-56 pt-1.5">
                        <div className="overflow-hidden rounded-xl border border-[#005B3B]/15 bg-white py-1.5 shadow-xl dark:border-white/10 dark:bg-[#13251E]">
                          {group.items.map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => handleNavClick(item.page, item.service)}
                              className="block w-full px-4 py-2 text-left text-xs font-medium text-[#202020] transition hover:bg-[#F5F7F4] hover:text-[#005B3B] dark:text-gray-100 dark:hover:bg-white/10 dark:hover:text-[#E8BD35]"
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* COMPACT SEARCH ICON */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search portal"
              title="Search portal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-[#F5F7F4] text-[#003D2B] transition hover:border-[#005B3B] hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-[#E8BD35] dark:hover:bg-white/10"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            {/* GOLD LOGIN / REGISTER BUTTON */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C69B19]/40 bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-3 py-2 text-xs font-bold whitespace-nowrap text-[#002B1E] shadow-sm transition hover:brightness-105"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden max-w-[100px] truncate sm:inline">
                    {user.fullName || user.email.split('@')[0]}
                  </span>
                  {unreadNotifications > 0 && (
                    <span className="rounded-full bg-[#003D2B] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      {unreadNotifications}
                    </span>
                  )}
                  <ChevronDown className="h-3 w-3" />
                </button>

                {userMenuOpen && (
                  <div className="animate-slide-down absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-[#005B3B]/15 bg-white shadow-xl dark:border-white/10 dark:bg-[#13251E]">
                    <div className="border-b border-gray-100 px-4 py-3 dark:border-white/10">
                      <div className="truncate text-xs font-bold text-[#003D2B] dark:text-white">
                        {user.fullName}
                      </div>
                      <div className="truncate text-[11px] text-gray-500 dark:text-gray-400">
                        {user.email}
                      </div>
                      <div className="mt-1 text-[11px] font-semibold text-[#005B3B] capitalize dark:text-[#E8BD35]">
                        {user.role} Account
                      </div>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => handleNavClick('resident')}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#202020] hover:bg-[#F5F7F4] dark:text-gray-100 dark:hover:bg-white/10"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#005B3B] dark:text-[#E8BD35]" />
                        <span>Resident Dashboard</span>
                      </button>
                      {user.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleNavClick('admin')}
                          className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#202020] hover:bg-[#F5F7F4] dark:text-gray-100 dark:hover:bg-white/10"
                        >
                          <ShieldCheck className="h-4 w-4 text-[#005B3B] dark:text-[#E8BD35]" />
                          <span>Admin Dashboard</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onSignOut();
                        }}
                        className="flex w-full items-center gap-2.5 border-t border-gray-100 px-4 py-2 text-left text-xs font-medium text-red-700 hover:bg-red-50 dark:border-white/10 dark:text-red-300 dark:hover:bg-red-950/30"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('login')}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C69B19]/40 bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-3 py-2 text-[11px] font-bold whitespace-nowrap text-[#002B1E] shadow-sm transition hover:brightness-105"
              >
                <User className="h-3.5 w-3.5" />
                <span>Login / Register</span>
              </button>
            )}

            {/* MOBILE MENU TOGGLE */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-[#F5F7F4] text-[#003D2B] xl:hidden dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER */}
        {mobileOpen && (
          <div className="animate-slide-down max-h-[75vh] overflow-y-auto border-t border-gray-200 bg-white px-4 py-3 xl:hidden dark:border-white/10 dark:bg-[#0F1F19]">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  currentPage === 'home'
                    ? 'bg-[#003D2B] text-white'
                    : 'text-[#202020] hover:bg-[#F5F7F4] dark:text-white dark:hover:bg-white/10'
                }`}
              >
                <Home className="h-4 w-4" /> Home
              </button>

              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => handleNavClick(group.page)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold ${
                      currentPage === group.page
                        ? 'bg-[#003D2B] text-white'
                        : 'text-[#202020] hover:bg-[#F5F7F4] dark:text-white dark:hover:bg-white/10'
                    }`}
                  >
                    <span>{group.label}</span>
                  </button>
                  {group.items && (
                    <div className="ml-4 space-y-0.5 border-l border-[#005B3B]/20 pl-3 dark:border-white/15">
                      {group.items.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => handleNavClick(item.page, item.service)}
                          className="block w-full rounded-md px-2 py-1.5 text-left text-xs font-medium text-gray-600 hover:bg-[#F5F7F4] hover:text-[#005B3B] dark:text-gray-300 dark:hover:bg-white/10"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
