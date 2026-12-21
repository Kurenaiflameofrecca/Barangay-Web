import React, { useEffect, useState } from 'react';
import { Search, X, ArrowRight, FileText, Megaphone, Users, HardHat, Calendar } from 'lucide-react';
import type { PageRoute, SearchResultPayload } from '../types.ts';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageRoute, context?: { service?: string; query?: string }) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultPayload | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/public/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SearchResultPayload;
          setResults(data);
        }
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  const totalMatches = results
    ? results.services.length +
      results.announcements.length +
      results.projects.length +
      results.officials.length +
      results.events.length +
      results.transparency.length
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Barangay Casibarag Norte Portal"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#005B3B]/20 bg-white shadow-2xl dark:border-white/10 dark:bg-[#10201A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/10">
          <Search className="h-5 w-5 text-[#005B3B] dark:text-[#E8BD35]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clearances, announcements, projects, officials, or events..."
            className="w-full bg-transparent text-sm text-[#202020] placeholder:text-gray-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:text-gray-300 dark:hover:bg-white/10"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5">
          {!query.trim() && (
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
                Quick Suggestions
              </p>
              <div className="flex flex-wrap gap-2">
                {['Clearance', 'Indigency', 'Health Center', 'Road Improvement', 'Assembly', 'Budget'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-lg border border-[#005B3B]/20 bg-[#F5F7F4] px-3 py-1.5 text-xs font-semibold text-[#005B3B] transition hover:border-[#005B3B] hover:bg-[#005B3B] hover:text-white dark:border-white/15 dark:bg-white/5 dark:text-[#E8BD35]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
              Searching barangay records...
            </p>
          )}

          {!loading && results && totalMatches === 0 && (
            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No matching records found for “{query}”. Try searching for clearances, projects, or announcements.
            </p>
          )}

          {!loading && results && totalMatches > 0 && (
            <div className="space-y-5">
              {results.services.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                    <FileText className="h-3.5 w-3.5" /> Barangay Services
                  </h4>
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {results.services.map((s) => (
                      <button
                        key={s.name}
                        type="button"
                        onClick={() => {
                          onNavigate('apply', { service: s.name });
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:bg-[#F5F7F4] dark:hover:bg-white/5 rounded-lg px-2"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#202020] dark:text-white">{s.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{s.description}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.announcements.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                    <Megaphone className="h-3.5 w-3.5" /> Announcements
                  </h4>
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {results.announcements.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          onNavigate('announcements');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:bg-[#F5F7F4] dark:hover:bg-white/5 rounded-lg px-2"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#202020] dark:text-white">{a.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{a.publishedDate} · {a.category}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.projects.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                    <HardHat className="h-3.5 w-3.5" /> Community Projects
                  </h4>
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {results.projects.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onNavigate('projects');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:bg-[#F5F7F4] dark:hover:bg-white/5 rounded-lg px-2"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#202020] dark:text-white">{p.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{p.status} · {p.location}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.officials.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                    <Users className="h-3.5 w-3.5" /> Barangay Officials
                  </h4>
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {results.officials.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          onNavigate('officials');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:bg-[#F5F7F4] dark:hover:bg-white/5 rounded-lg px-2"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#202020] dark:text-white">{o.position}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{o.fullName} · {o.committee}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wide text-[#005B3B] uppercase dark:text-[#E8BD35]">
                    <Calendar className="h-3.5 w-3.5" /> Events & Activities
                  </h4>
                  <div className="divide-y divide-gray-100 dark:divide-white/10">
                    {results.events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          onNavigate('events');
                          onClose();
                        }}
                        className="flex w-full items-center justify-between gap-4 py-2.5 text-left transition hover:bg-[#F5F7F4] dark:hover:bg-white/5 rounded-lg px-2"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#202020] dark:text-white">{ev.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{ev.eventDate} · {ev.venue}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#005B3B] dark:text-[#E8BD35]" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
