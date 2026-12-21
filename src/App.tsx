/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase.ts';
import { PortalHeader } from './components/PortalHeader.tsx';
import { PortalFooter } from './components/PortalFooter.tsx';
import { HomePage } from './components/HomePage.tsx';
import {
  AboutPage,
  AnnouncementsPage,
  ContactPage,
  DownloadsPage,
  EventsPage,
  FaqsPage,
  OfficialsPage,
  PolicyPage,
  ProjectsPage,
  ServicesPage,
  TransparencyPage,
} from './components/PublicPages.tsx';
import { ApplyPage, TrackPage } from './components/ApplicationPages.tsx';
import { LoginPage, ResidentDashboard } from './components/ResidentPortal.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import {
  AnnouncementModal,
  OfficialModal,
  ProjectModal,
} from './components/DetailModals.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { Toast, type ToastMessage } from './components/Toast.tsx';
import { PrintCenter } from './components/PrintCenter.tsx';
import { NavBackContext, PAGE_LABELS } from './components/NavBack.tsx';
import { ScrollToTopButton } from './components/ScrollToTopButton.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import type {
  AnnouncementItem,
  ApplicationItem,
  BootstrapPayload,
  OfficialItem,
  PageRoute,
  ProjectItem,
  UserProfile,
} from './types.ts';

const VALID_ROUTES = new Set<PageRoute>(Object.keys(PAGE_LABELS) as PageRoute[]);

interface HistoryRouteState {
  bcn: true;
  page: PageRoute;
  history: PageRoute[];
  service?: string;
  trackingCode?: string;
  printApplication?: Partial<ApplicationItem> | null;
}

function buildHashUrl(
  route: PageRoute,
  service?: string,
  trackingCode?: string,
): string {
  const params = new URLSearchParams();
  if (route === 'apply' && service) params.set('service', service);
  if (route === 'track' && trackingCode) params.set('code', trackingCode);
  const qs = params.toString();
  return `#${route}${qs ? `?${qs}` : ''}`;
}

function parseHashUrl(): {
  page: PageRoute;
  service?: string;
  trackingCode?: string;
} {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '');
    if (!raw) return { page: 'home' };
    const [routePart, queryPart] = raw.split('?');
    const candidate = (routePart || 'home') as PageRoute;
    const page = VALID_ROUTES.has(candidate) ? candidate : 'home';
    const params = new URLSearchParams(queryPart || '');
    return {
      page,
      service: params.get('service') || undefined,
      trackingCode: params.get('code') || undefined,
    };
  } catch {
    return { page: 'home' };
  }
}

export default function App() {
  const initialRoute = parseHashUrl();
  const [page, setPage] = useState<PageRoute>(initialRoute.page);
  const pageRef = useRef<PageRoute>(initialRoute.page);
  const [pageHistory, setPageHistory] = useState<PageRoute[]>([]);
  const historyRef = useRef<PageRoute[]>([]);
  const [selectedService, setSelectedService] = useState<string | undefined>(initialRoute.service);
  const [trackingCode, setTrackingCode] = useState<string | undefined>(initialRoute.trackingCode);
  const [printApp, setPrintApp] = useState<Partial<ApplicationItem> | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('bcn_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [bootstrap, setBootstrap] = useState<BootstrapPayload | null>(null);
  const [loadingPortal, setLoadingPortal] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [user, setUser] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [activeAnnouncement, setActiveAnnouncement] = useState<AnnouncementItem | null>(null);
  const [activeOfficial, setActiveOfficial] = useState<OfficialItem | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('bcn_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const fetchBootstrap = useCallback(async () => {
    const attemptFetch = async () => {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('Could not load portal data.');
      return (await res.json()) as BootstrapPayload;
    };
    try {
      let data: BootstrapPayload;
      try {
        data = await attemptFetch();
      } catch (firstErr) {
        if (firstErr instanceof TypeError) {
          await new Promise((r) => window.setTimeout(r, 600));
          data = await attemptFetch();
        } else {
          throw firstErr;
        }
      }
      setBootstrap(data);
      setLoadError('');
    } catch (err) {
      console.warn('Bootstrap fetch unavailable:', err instanceof Error ? err.message : err);
      setLoadError('Unable to reach Barangay Casibarag Norte services right now.');
    } finally {
      setLoadingPortal(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setUser(null);
        setUnreadNotifications(0);
        return;
      }
      try {
        const res = await authFetch('/api/auth/me');
        if (!active || !res.ok) return;
        const data = await res.json();
        if (!active) return;
        setUser(data.user as UserProfile);

        try {
          const nRes = await authFetch('/api/resident/notifications');
          if (active && nRes.ok) {
            const nData = await nRes.json();
            const list = (nData.notifications || []) as Array<{ isRead: boolean }>;
            setUnreadNotifications(list.filter((x) => !x.isRead).length);
          }
        } catch {
          // Non-blocking: ignore transient notification fetch errors
        }
      } catch (err) {
        if (active) {
          console.warn(
            'Auth sync deferred (transient connection issue):',
            err instanceof Error ? err.message : err,
          );
        }
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Initialize first browser history entry and handle real browser Back / Forward buttons
  useEffect(() => {
    const initialState: HistoryRouteState = {
      bcn: true,
      page: pageRef.current,
      history: historyRef.current,
      service: selectedService,
      trackingCode,
      printApplication: null,
    };
    try {
      window.history.replaceState(
        initialState,
        '',
        buildHashUrl(pageRef.current, selectedService, trackingCode),
      );
    } catch {
      // ignore history API errors in restricted contexts
    }

    const onPopState = (event: PopStateEvent) => {
      // Dismiss any open modal when navigating back/forward between pages
      setSearchOpen(false);
      setActiveAnnouncement(null);
      setActiveOfficial(null);
      setActiveProject(null);

      const st = event.state as HistoryRouteState | null;
      if (st && st.bcn && VALID_ROUTES.has(st.page)) {
        pageRef.current = st.page;
        setPage(st.page);
        const restoredHist = Array.isArray(st.history) ? st.history : [];
        historyRef.current = restoredHist;
        setPageHistory(restoredHist);
        setSelectedService(st.service);
        setTrackingCode(st.trackingCode);
        setPrintApp(st.printApplication ?? null);
      } else {
        const parsed = parseHashUrl();
        pageRef.current = parsed.page;
        setPage(parsed.page);
        setSelectedService(parsed.service);
        setTrackingCode(parsed.trackingCode);
        if (parsed.page === 'home') {
          historyRef.current = [];
          setPageHistory([]);
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNavigate = useCallback(
    (
      nextPage: PageRoute,
      context?: { service?: string; trackingCode?: string; printApplication?: Partial<ApplicationItem> },
    ) => {
      const nextService = context?.service ?? (nextPage === 'apply' ? undefined : selectedService);
      const nextCode = context?.trackingCode ?? (nextPage === 'track' ? undefined : trackingCode);
      const nextPrintApp =
        context?.printApplication !== undefined ? context.printApplication : printApp;

      if (context?.service !== undefined) setSelectedService(context.service);
      if (context?.trackingCode !== undefined) setTrackingCode(context.trackingCode);
      if (context?.printApplication !== undefined) setPrintApp(context.printApplication);

      const current = pageRef.current;
      const contextChanged =
        (context?.service !== undefined && context.service !== selectedService) ||
        (context?.trackingCode !== undefined && context.trackingCode !== trackingCode);

      if (current !== nextPage || contextChanged) {
        const prev = historyRef.current;
        const trimmed = prev.length > 20 ? prev.slice(-20) : prev;
        const nextHistory =
          current !== nextPage
            ? trimmed[trimmed.length - 1] === current
              ? trimmed
              : [...trimmed, current]
            : trimmed;

        historyRef.current = nextHistory;
        setPageHistory(nextHistory);
        pageRef.current = nextPage;
        setPage(nextPage);

        const stateObj: HistoryRouteState = {
          bcn: true,
          page: nextPage,
          history: nextHistory,
          service: nextService,
          trackingCode: nextCode,
          printApplication: nextPage === 'print' ? nextPrintApp : null,
        };
        try {
          window.history.pushState(stateObj, '', buildHashUrl(nextPage, nextService, nextCode));
        } catch {
          // ignore history API errors
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [printApp, selectedService, trackingCode],
  );

  const previousPage: PageRoute = pageHistory[pageHistory.length - 1] ?? 'home';

  const handleGoBack = useCallback(() => {
    if (historyRef.current.length > 0 && window.history.length > 1) {
      window.history.back();
      return;
    }
    historyRef.current = [];
    setPageHistory([]);
    pageRef.current = 'home';
    setPage('home');
    try {
      window.history.replaceState(
        { bcn: true, page: 'home', history: [] } satisfies HistoryRouteState,
        '',
        '#home',
      );
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      const res = await authFetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        const profile = data.user as UserProfile;
        setUser(profile);
        notify('success', `Welcome, ${profile.fullName}!`);
        handleNavigate(profile.role === 'admin' ? 'admin' : 'resident');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      notify('error', msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setUser(null);
    setUnreadNotifications(0);
    handleNavigate('home');
    notify('info', 'You have signed out safely.');
  };

  const settings = bootstrap?.settings ?? {};
  const announcements = bootstrap?.announcements ?? [];
  const officials = bootstrap?.officials ?? [];
  const projects = bootstrap?.projects ?? [];
  const events = bootstrap?.events ?? [];
  const transparency = bootstrap?.transparency ?? [];
  const stats = bootstrap?.stats ?? {
    registeredResidents: 5250,
    totalApplications: 1320,
    completedRequests: 1180,
    liveApplicationCount: 0,
    liveResidentCount: 0,
    isDemoStatistics: true,
  };

  const isAdminView = page === 'admin';

  return (
    <NavBackContext.Provider
      value={{
        previousPage,
        previousLabel: PAGE_LABELS[previousPage] ?? 'Home',
        goBack: handleGoBack,
        goHome: () => handleNavigate('home'),
      }}
    >
      <div className="flex min-h-screen flex-col bg-[#F5F7F4] text-[#202020] transition-colors dark:bg-[#0B1612] dark:text-[#ECF2EE]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#003D2B] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[#E8BD35] focus:shadow-lg"
      >
        Skip to main content
      </a>
      <PortalHeader
        currentPage={page}
        onNavigate={handleNavigate}
        settings={settings}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onOpenSearch={() => setSearchOpen(true)}
        user={user}
        onSignOut={handleSignOut}
        unreadNotifications={unreadNotifications}
      />

      <main id="main-content" className="flex-1">
        <ErrorBoundary onGoHome={() => handleNavigate('home')}>
        {loadError && !bootstrap && (
          <div className="mx-auto max-w-2xl px-4 py-12 text-center">
            <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/40 dark:bg-[#11221C]">
              <h2 className="font-display text-lg font-extrabold text-red-700 dark:text-red-300">
                Service Temporarily Unavailable
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{loadError}</p>
              <button
                type="button"
                onClick={fetchBootstrap}
                className="mt-4 rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {loadingPortal && !bootstrap && !loadError && (
          <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-10 sm:px-6">
            <div className="h-[400px] animate-pulse rounded-2xl bg-[#003D2B]/15 dark:bg-white/5" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="h-72 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5" />
              <div className="h-72 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5" />
              <div className="h-72 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5" />
            </div>
          </div>
        )}

        {bootstrap && (
          <>
            {page === 'home' && (
              <HomePage
                announcements={announcements}
                officials={officials}
                projects={projects}
                events={events}
                settings={settings}
                stats={stats}
                onNavigate={handleNavigate}
                onSelectAnnouncement={setActiveAnnouncement}
                onSelectOfficial={setActiveOfficial}
                onSelectProject={setActiveProject}
                onNotify={notify}
              />
            )}
            {page === 'about' && <AboutPage onNavigate={handleNavigate} />}
            {page === 'officials' && (
              <OfficialsPage officials={officials} onSelectOfficial={setActiveOfficial} />
            )}
            {page === 'services' && <ServicesPage onNavigate={handleNavigate} />}
            {page === 'apply' && (
              <ApplyPage
                initialService={selectedService}
                user={user}
                onNavigate={handleNavigate}
                onNotify={notify}
                onApplicationSubmitted={fetchBootstrap}
              />
            )}
            {page === 'track' && (
              <TrackPage
                initialCode={trackingCode}
                onPrintCertificate={(app) =>
                  handleNavigate('print', { printApplication: app })
                }
                onNotify={notify}
              />
            )}
            {page === 'print' && (
              <PrintCenter
                settings={settings}
                officials={officials}
                initialApplication={printApp}
                onNotify={notify}
              />
            )}
            {page === 'announcements' && (
              <AnnouncementsPage
                announcements={announcements}
                onSelectAnnouncement={setActiveAnnouncement}
              />
            )}
            {page === 'events' && <EventsPage events={events} />}
            {page === 'projects' && (
              <ProjectsPage projects={projects} onSelectProject={setActiveProject} />
            )}
            {page === 'transparency' && <TransparencyPage docs={transparency} />}
            {page === 'downloads' && <DownloadsPage />}
            {page === 'faqs' && <FaqsPage onNavigate={handleNavigate} />}
            {page === 'contact' && <ContactPage settings={settings} onNotify={notify} />}
            {(page === 'privacy' || page === 'terms' || page === 'accessibility') && (
              <PolicyPage type={page} />
            )}
            {page === 'login' && (
              <LoginPage
                onGoogleSignIn={handleGoogleSignIn}
                signingIn={signingIn}
                user={user}
                onNavigate={handleNavigate}
              />
            )}
            {page === 'resident' &&
              (user ? (
                <ResidentDashboard
                  user={user}
                  onUserUpdated={setUser}
                  onNavigate={handleNavigate}
                  onNotify={notify}
                  onNotificationsChanged={setUnreadNotifications}
                />
              ) : (
                <LoginPage
                  onGoogleSignIn={handleGoogleSignIn}
                  signingIn={signingIn}
                  user={user}
                  onNavigate={handleNavigate}
                />
              ))}
            {page === 'admin' &&
              (user ? (
                <AdminDashboard
                  user={user}
                  announcements={announcements}
                  officials={officials}
                  projects={projects}
                  events={events}
                  transparency={transparency}
                  settings={settings}
                  onRefreshPublic={fetchBootstrap}
                  onNavigate={handleNavigate}
                  onNotify={notify}
                  onPrintApplication={(app) =>
                    handleNavigate('print', { printApplication: app })
                  }
                />
              ) : (
                <LoginPage
                  onGoogleSignIn={handleGoogleSignIn}
                  signingIn={signingIn}
                  user={user}
                  onNavigate={handleNavigate}
                />
              ))}
          </>
        )}
        </ErrorBoundary>
      </main>

      {!isAdminView && (
        <PortalFooter settings={settings} onNavigate={handleNavigate} onNotify={notify} />
      )}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={handleNavigate} />
      <AnnouncementModal
        item={activeAnnouncement}
        onClose={() => setActiveAnnouncement(null)}
        onNotify={notify}
      />
      <OfficialModal item={activeOfficial} onClose={() => setActiveOfficial(null)} />
      <ProjectModal
        item={activeProject}
        onClose={() => setActiveProject(null)}
        onNotify={notify}
        onApplyOrContact={() => {
          setActiveProject(null);
          handleNavigate('contact');
        }}
      />
        <ScrollToTopButton />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </NavBackContext.Provider>
  );
}
