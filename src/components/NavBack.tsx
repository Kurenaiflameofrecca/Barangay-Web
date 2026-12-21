import React, { createContext, useContext } from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import type { PageRoute } from '../types.ts';

export const PAGE_LABELS: Record<PageRoute, string> = {
  home: 'Home',
  about: 'About Barangay',
  officials: 'Officials',
  services: 'Services',
  apply: 'Online Applications',
  track: 'Track Application',
  print: 'Print Center',
  announcements: 'Announcements',
  events: 'Events',
  projects: 'Projects',
  transparency: 'Transparency',
  downloads: 'Downloads',
  faqs: 'FAQs',
  contact: 'Contact Us',
  login: 'Sign In',
  resident: 'Resident Portal',
  admin: 'Admin Dashboard',
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  accessibility: 'Accessibility',
};

export interface NavBackContextValue {
  previousPage: PageRoute;
  previousLabel: string;
  goBack: () => void;
  goHome: () => void;
}

export const NavBackContext = createContext<NavBackContextValue>({
  previousPage: 'home',
  previousLabel: 'Home',
  goBack: () => {},
  goHome: () => {},
});

export const useNavBack = () => useContext(NavBackContext);

interface BackButtonProps {
  variant?: 'banner' | 'surface' | 'sidebar';
  label?: string;
  className?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({
  variant = 'surface',
  label,
  className = '',
}) => {
  const { previousLabel, goBack } = useNavBack();
  const displayLabel = label ?? 'Back';
  const hint = `Go back to ${previousLabel}`;

  if (variant === 'banner') {
    return (
      <button
        type="button"
        onClick={goBack}
        title={hint}
        aria-label={hint}
        className={`group inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold whitespace-nowrap text-white backdrop-blur-sm transition duration-200 hover:border-[#E8BD35] hover:bg-[#E8BD35] hover:text-[#002B1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8BD35] ${className}`}
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span>{displayLabel}</span>
      </button>
    );
  }

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={goBack}
        className={`group inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs font-bold whitespace-nowrap text-white transition duration-200 hover:border-[#E8BD35] hover:bg-[#E8BD35] hover:text-[#002B1E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8BD35] ${className}`}
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#E8BD35] transition-transform duration-200 group-hover:-translate-x-0.5 group-hover:text-[#002B1E]" />
        <span>{displayLabel}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={goBack}
      className={`group inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#005B3B]/20 bg-white px-3.5 py-2 text-xs font-bold whitespace-nowrap text-[#003D2B] shadow-xs transition duration-200 hover:border-[#003D2B] hover:bg-[#003D2B] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8BD35] dark:border-white/15 dark:bg-[#11221C] dark:text-[#E8BD35] dark:hover:border-[#E8BD35] dark:hover:bg-[#E8BD35] dark:hover:text-[#002B1E] ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
      <span>{displayLabel}</span>
    </button>
  );
};

export const BreadcrumbHomeButton: React.FC<{ currentTitle: string }> = ({ currentTitle }) => {
  const { goHome } = useNavBack();
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-xs text-emerald-100/80">
      <button
        type="button"
        onClick={goHome}
        className="inline-flex shrink-0 items-center gap-1 font-semibold transition hover:text-[#E8BD35]"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </button>
      <span aria-hidden="true" className="text-white/40">
        /
      </span>
      <span className="truncate font-semibold text-[#E8BD35]">{currentTitle}</span>
    </nav>
  );
};
