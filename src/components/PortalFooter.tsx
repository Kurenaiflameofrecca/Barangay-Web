import React, { useState } from 'react';
import {
  Phone,
  Shield,
  Flame,
  Ambulance,
  Facebook,
  Youtube,
  Instagram,
  Mail,
  ChevronRight,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { BarangaySeal } from './BarangaySeal.tsx';
import type { PageRoute } from '../types.ts';

interface PortalFooterProps {
  settings: Record<string, string>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const PortalFooter: React.FC<PortalFooterProps> = ({ settings, onNavigate, onNotify }) => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data.error || 'Could not subscribe right now.');
      } else {
        setSubscribed(true);
        setEmail('');
        onNotify('success', 'Thank you for subscribing to Barangay Casibarag Norte updates.');
      }
    } catch {
      onNotify('error', 'Network error while subscribing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="no-print relative overflow-hidden bg-gradient-to-b from-[#005B3B] via-[#003D2B] to-[#002519] text-white">
      {/* Subtle Top Emerald / Gold Accent Trim */}
      <div className="h-1 w-full bg-gradient-to-r from-[#003D2B] via-[#E8BD35] to-[#003D2B]" />

      {/* Delicate decorative tropical leaf accents (bottom-left and bottom-right) */}
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute bottom-8 left-0 h-28 w-28 opacity-22"
        aria-hidden="true"
      >
        <path d="M0,120 C15,65 50,35 105,20 C75,65 45,95 0,120 Z" fill="#4ADE80" />
        <path d="M0,120 C35,88 70,70 112,68 C78,96 42,112 0,120 Z" fill="#22C55E" />
      </svg>
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute right-0 bottom-8 h-28 w-28 -scale-x-100 opacity-22"
        aria-hidden="true"
      >
        <path d="M0,120 C15,65 50,35 105,20 C75,65 45,95 0,120 Z" fill="#4ADE80" />
        <path d="M0,120 C35,88 70,70 112,68 C78,96 42,112 0,120 Z" fill="#22C55E" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-7 pb-8 sm:px-6">
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-12">
          {/* COLUMN 1: BRAND & SEAL */}
          <div className="flex items-center gap-3.5 lg:col-span-3">
            <div className="shrink-0 rounded-full bg-white p-0.5 shadow-md">
              <BarangaySeal size={70} />
            </div>
            <div>
              <h3 className="font-display text-sm font-extrabold tracking-tight text-white uppercase sm:text-base">
                Barangay Casibarag Norte
              </h3>
              <p className="mt-0.5 text-[11px] text-emerald-100/90">
                Municipality of Cabagan, Province of Isabela
              </p>
              <p className="mt-1 text-[11px] font-semibold italic text-[#E8BD35]">
                “Serving Our Community, Building Our Future.”
              </p>
            </div>
          </div>

          {/* COLUMN 2: QUICK LINKS */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/20 lg:pl-6">
            <h4 className="mb-2.5 font-display text-xs font-extrabold text-[#E8BD35] uppercase tracking-wide">
              Quick Links
            </h4>
            <ul className="space-y-1.5 text-xs text-emerald-50/95">
              {[
                { label: 'About Barangay', page: 'about' as PageRoute },
                { label: 'Officials', page: 'officials' as PageRoute },
                { label: 'Services', page: 'services' as PageRoute },
                { label: 'Announcements', page: 'announcements' as PageRoute },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.page)}
                    className="flex items-center gap-1.5 transition hover:text-[#E8BD35]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#E8BD35]" />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3: RESOURCES */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/20 lg:pl-6">
            <h4 className="mb-2.5 font-display text-xs font-extrabold text-[#E8BD35] uppercase tracking-wide">
              Resources
            </h4>
            <ul className="space-y-1.5 text-xs text-emerald-50/95">
              {[
                { label: 'Transparency', page: 'transparency' as PageRoute },
                { label: 'Print Center & Forms', page: 'print' as PageRoute },
                { label: 'Downloads', page: 'downloads' as PageRoute },
                { label: 'FAQs', page: 'faqs' as PageRoute },
                { label: 'Contact Us', page: 'contact' as PageRoute },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.page)}
                    className="flex items-center gap-1.5 transition hover:text-[#E8BD35]"
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-[#E8BD35]" />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 4: EMERGENCY HOTLINES */}
          <div className="lg:col-span-2 lg:border-l lg:border-white/20 lg:pl-6">
            <h4 className="mb-2.5 font-display text-xs font-extrabold text-[#E8BD35] uppercase tracking-wide">
              Emergency Hotlines
            </h4>
            <ul className="space-y-2 text-xs text-emerald-50/95">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#E8BD35]" />
                <span>
                  <strong className="font-semibold">Barangay:</strong>{' '}
                  {(settings['emergency_barangay'] || '0912-345-6789').replace(' (Placeholder)', '')}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 shrink-0 text-[#E8BD35]" />
                <span>
                  <strong className="font-semibold">Police:</strong>{' '}
                  {(settings['emergency_police'] || '911').replace(' (Placeholder)', '')}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Flame className="h-3.5 w-3.5 shrink-0 text-[#E8BD35]" />
                <span>
                  <strong className="font-semibold">Fire:</strong>{' '}
                  {(settings['emergency_fire'] || '160').replace(' (Placeholder)', '')}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Ambulance className="h-3.5 w-3.5 shrink-0 text-[#E8BD35]" />
                <span>
                  <strong className="font-semibold">Rescue:</strong>{' '}
                  {(settings['emergency_rescue'] || '117').replace(' (Placeholder)', '')}
                </span>
              </li>
            </ul>
          </div>

          {/* COLUMN 5: FOLLOW US & SUBSCRIBE */}
          <div className="lg:col-span-3 lg:border-l lg:border-white/20 lg:pl-6">
            <h4 className="mb-2.5 font-display text-xs font-extrabold text-[#E8BD35] uppercase tracking-wide">
              Follow Us
            </h4>
            <div className="mb-3 flex items-center gap-2.5">
              <a
                href={settings['facebook_url'] || 'https://facebook.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1877F2] text-white shadow transition hover:scale-105"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={settings['youtube_url'] || 'https://youtube.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF0000] text-white shadow transition hover:scale-105"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href={settings['instagram_url'] || 'https://instagram.com'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white shadow transition hover:scale-105"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={async () => {
                  const shareUrl = window.location.origin;
                  try {
                    if (navigator.share) {
                      await navigator.share({
                        title: 'Barangay Casibarag Norte — Official Portal',
                        text: 'Access Barangay Casibarag Norte online document services, announcements, and tracking.',
                        url: shareUrl,
                      });
                      return;
                    }
                  } catch (err) {
                    if (err instanceof DOMException && err.name === 'AbortError') {
                      return;
                    }
                  }
                  try {
                    await navigator.clipboard.writeText(shareUrl);
                    onNotify('success', 'Portal link copied! You can now share it with residents.');
                  } catch {
                    onNotify('info', `Share link: ${shareUrl}`);
                  }
                }}
                aria-label="Share portal link"
                title="Share portal link"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8BD35]/60 bg-white/10 text-[#E8BD35] shadow transition hover:scale-105 hover:bg-white/20"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {subscribed ? (
              <div className="flex items-center gap-2 rounded-full border border-[#E8BD35]/60 bg-white/10 px-3.5 py-2 text-xs text-[#E8BD35]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Subscribed to barangay updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address for updates
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs text-white placeholder:text-emerald-100/65 focus:border-[#E8BD35] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#E8BD35] bg-gradient-to-b from-[#F5D867] to-[#DFB028] px-4 py-1.5 text-xs font-extrabold text-[#002B1E] shadow transition hover:brightness-105 disabled:opacity-60"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Subscribing...' : 'Subscribe for Updates'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Gold Wave Divider */}
      <div className="h-1 w-full bg-gradient-to-r from-[#003D2B] via-[#E8BD35] to-[#003D2B] opacity-80" />

      {/* BOTTOM COPYRIGHT BAR */}
      <div className="bg-[#001D14]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-2.5 text-[11px] text-emerald-100/85 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} Barangay Casibarag Norte. All Rights Reserved. | Cabagan, Isabela
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-[#E8BD35]">
              Privacy Policy
            </button>
            <span aria-hidden="true">|</span>
            <button type="button" onClick={() => onNavigate('terms')} className="hover:text-[#E8BD35]">
              Terms of Service
            </button>
            <span aria-hidden="true">|</span>
            <button type="button" onClick={() => onNavigate('accessibility')} className="hover:text-[#E8BD35]">
              Accessibility
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
