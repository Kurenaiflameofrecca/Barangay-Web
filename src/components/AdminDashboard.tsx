import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  FileText,
  Users,
  Megaphone,
  UserCog,
  HardHat,
  BarChart3,
  Settings,
  Mail,
  Trash2,
  Plus,
  Save,
  ArrowLeft,
  Calendar,
  FileCheck,
  Printer,
  Check,
  Eye,
  PackageCheck,
  XCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarangaySeal } from './BarangaySeal.tsx';
import { BackButton } from './NavBack.tsx';
import { ApplicationReviewModal } from './ApplicationReviewModal.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  HERO_IMAGES,
  type AdminOverviewPayload,
  type AnnouncementItem,
  type ApplicationItem,
  type ContactMessageItem,
  type EventItem,
  type OfficialItem,
  type PageRoute,
  type ProjectItem,
  type TransparencyDoc,
  type UserProfile,
} from '../types.ts';

type AdminTab =
  | 'overview'
  | 'applications'
  | 'residents'
  | 'announcements'
  | 'officials'
  | 'projects'
  | 'events'
  | 'messages'
  | 'reports'
  | 'settings';

interface AdminDashboardProps {
  user: UserProfile;
  announcements: AnnouncementItem[];
  officials: OfficialItem[];
  projects: ProjectItem[];
  events: EventItem[];
  transparency: TransparencyDoc[];
  settings: Record<string, string>;
  onRefreshPublic: () => Promise<void>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onPrintApplication: (app: ApplicationItem) => void;
}

const CHART_COLORS = ['#005B3B', '#E8BD35', '#003D2B', '#15803D', '#C69B19', '#4D9E3F'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  announcements,
  officials,
  projects,
  events,
  transparency,
  settings,
  onRefreshPublic,
  onNavigate,
  onNotify,
  onPrintApplication,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [residents, setResidents] = useState<UserProfile[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string }>>([]);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>(settings);
  const [appStatusFilter, setAppStatusFilter] = useState<string>('All');
  const [reviewingApp, setReviewingApp] = useState<ApplicationItem | null>(null);
  const [updatingAppId, setUpdatingAppId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    category: 'Community',
    summary: '',
    content: '',
    publishedDate: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    }),
    imageUrl: HERO_IMAGES.cleanGreen,
  });

  const [newOfficial, setNewOfficial] = useState({
    fullName: '',
    position: 'Barangay Kagawad',
    committee: '',
    termLabel: '2023–2026',
    photoUrl: '',
    email: '',
    phone: '',
    bio: '',
    sortOrder: 7,
    isPlaceholder: false,
  });

  const [editingOfficial, setEditingOfficial] = useState<OfficialItem | null>(null);

  const [newProject, setNewProject] = useState({
    title: '',
    category: 'Infrastructure',
    summary: '',
    description: '',
    location: 'Casibarag Norte, Cabagan, Isabela',
    budgetLabel: 'For Verification',
    progressPercent: 10,
    status: 'Ongoing' as 'Planned' | 'Ongoing' | 'Completed',
    targetDate: '2027',
    imageUrl: HERO_IMAGES.roadProject,
  });

  const [newEvent, setNewEvent] = useState({
    title: '',
    eventDate: 'March 15, 2027',
    eventTime: '8:00 AM',
    venue: 'Barangay Covered Court',
    category: 'Community',
    description: '',
    imageUrl: HERO_IMAGES.barangayHall,
  });

  const [newDoc, setNewDoc] = useState({
    title: '',
    category: 'Budget & Finance',
    fiscalYear: '2026',
    amountLabel: '',
    publishedDate: 'December 2026',
    summary: '',
    fileReference: 'BCN-DOC-2026-NEW',
  });

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, appsRes, resRes, msgRes, subRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/applications'),
        authFetch('/api/admin/residents'),
        authFetch('/api/admin/messages'),
        authFetch('/api/admin/subscribers'),
      ]);
      if (ovRes.ok) setOverview(await ovRes.json());
      if (appsRes.ok) setApps((await appsRes.json()).applications || []);
      if (resRes.ok) setResidents((await resRes.json()).residents || []);
      if (msgRes.ok) setMessages((await msgRes.json()).messages || []);
      if (subRes.ok) setSubscribers((await subRes.json()).subscribers || []);
    } catch (err) {
      console.error('Admin load error:', err);
      onNotify('error', 'Failed to load admin records.');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h2 className="font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
          Administrator Access Required
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Your current account does not have administrator privileges.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="mt-5 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white"
        >
          Return to Homepage
        </button>
      </div>
    );
  }

  const updateApplicationStatus = async (id: number, status: string, adminRemarks: string) => {
    setUpdatingAppId(id);
    try {
      const res = await authFetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data.error || 'Could not update application.');
      } else {
        setApps((prev) => prev.map((a) => (a.id === id ? data.application : a)));
        setReviewingApp((prev) => (prev && prev.id === id ? data.application : prev));
        await loadAdminData();
        await onRefreshPublic();
        onNotify('success', `Application updated to ${status}.`);
      }
    } catch {
      onNotify('error', 'Network error updating application.');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const updateResident = async (
    id: number,
    patch: { role?: 'resident' | 'admin'; verificationStatus?: 'Pending' | 'Verified' },
  ) => {
    try {
      const res = await authFetch(`/api/admin/residents/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok) {
        setResidents((prev) => prev.map((r) => (r.id === id ? data.resident : r)));
        onNotify('success', 'Resident account updated.');
      }
    } catch {
      onNotify('error', 'Failed to update resident.');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/announcements', {
      method: 'POST',
      body: JSON.stringify({ ...newAnnouncement, isPublished: true, isFeatured: true }),
    });
    if (res.ok) {
      setNewAnnouncement({
        title: '',
        category: 'Community',
        summary: '',
        content: '',
        publishedDate: newAnnouncement.publishedDate,
        imageUrl: HERO_IMAGES.cleanGreen,
      });
      await onRefreshPublic();
      await loadAdminData();
      onNotify('success', 'Announcement published.');
    } else {
      const err = await res.json();
      onNotify('error', err.error || 'Failed to publish announcement.');
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    const res = await authFetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshPublic();
      await loadAdminData();
      onNotify('info', 'Announcement removed.');
    }
  };

  const handleSaveOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOfficial) {
      const res = await authFetch(`/api/admin/officials/${editingOfficial.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: editingOfficial.fullName,
          position: editingOfficial.position,
          committee: editingOfficial.committee,
          termLabel: editingOfficial.termLabel,
          photoUrl: editingOfficial.photoUrl,
          email: editingOfficial.email,
          phone: editingOfficial.phone,
          bio: editingOfficial.bio,
          isPlaceholder: editingOfficial.isPlaceholder,
        }),
      });
      if (res.ok) {
        setEditingOfficial(null);
        await onRefreshPublic();
        onNotify('success', 'Official profile updated.');
      }
    } else {
      const res = await authFetch('/api/admin/officials', {
        method: 'POST',
        body: JSON.stringify(newOfficial),
      });
      if (res.ok) {
        setNewOfficial({
          fullName: '',
          position: 'Barangay Kagawad',
          committee: '',
          termLabel: '2023–2026',
          photoUrl: '',
          email: '',
          phone: '',
          bio: '',
          sortOrder: officials.length + 1,
          isPlaceholder: false,
        });
        await onRefreshPublic();
        await loadAdminData();
        onNotify('success', 'Official added to directory.');
      }
    }
  };

  const handleDeleteOfficial = async (id: number) => {
    const res = await authFetch(`/api/admin/officials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshPublic();
      await loadAdminData();
      onNotify('info', 'Official deleted.');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(newProject),
    });
    if (res.ok) {
      setNewProject({
        title: '',
        category: 'Infrastructure',
        summary: '',
        description: '',
        location: 'Casibarag Norte, Cabagan, Isabela',
        budgetLabel: 'For Verification',
        progressPercent: 10,
        status: 'Ongoing',
        targetDate: '2027',
        imageUrl: HERO_IMAGES.roadProject,
      });
      await onRefreshPublic();
      await loadAdminData();
      onNotify('success', 'Community project added.');
    }
  };

  const handleUpdateProjectStatus = async (
    id: number,
    status: string,
    progressPercent: number,
  ) => {
    const res = await authFetch(`/api/admin/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, progressPercent }),
    });
    if (res.ok) {
      await onRefreshPublic();
      onNotify('success', 'Project status updated.');
    }
  };

  const handleDeleteProject = async (id: number) => {
    const res = await authFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshPublic();
      await loadAdminData();
      onNotify('info', 'Project removed.');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/events', {
      method: 'POST',
      body: JSON.stringify(newEvent),
    });
    if (res.ok) {
      setNewEvent({
        title: '',
        eventDate: 'March 15, 2027',
        eventTime: '8:00 AM',
        venue: 'Barangay Covered Court',
        category: 'Community',
        description: '',
        imageUrl: HERO_IMAGES.barangayHall,
      });
      await onRefreshPublic();
      onNotify('success', 'Event created.');
    }
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/transparency', {
      method: 'POST',
      body: JSON.stringify(newDoc),
    });
    if (res.ok) {
      setNewDoc({
        title: '',
        category: 'Budget & Finance',
        fiscalYear: '2026',
        amountLabel: '',
        publishedDate: 'December 2026',
        summary: '',
        fileReference: 'BCN-DOC-2026-NEW',
      });
      await onRefreshPublic();
      onNotify('success', 'Transparency record added.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(settingsForm),
    });
    if (res.ok) {
      await onRefreshPublic();
      onNotify('success', 'Website settings saved and published.');
    } else {
      onNotify('error', 'Failed to save settings.');
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'residents', label: 'Residents', icon: Users },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'officials', label: 'Officials', icon: UserCog },
    { id: 'projects', label: 'Projects', icon: HardHat },
    { id: 'events', label: 'Events & Docs', icon: Calendar },
    { id: 'messages', label: 'Inbox & Updates', icon: Mail },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Website Settings', icon: Settings },
  ];

  const exportCsv = () => {
    const header = 'TrackingCode,Applicant,Purok,ServiceType,Purpose,Status,Fee\n';
    const body = apps
      .map(
        (a) =>
          `"${a.trackingCode}","${a.applicantName.replace(/"/g, '""')}","${a.purok}","${a.serviceType}","${a.purpose.replace(/"/g, '""')}","${a.status}","${a.feeLabel}"`,
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'casibarag-norte-applications.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-[82vh] flex-col bg-[#F5F7F4] lg:flex-row dark:bg-[#0B1612]">
      {/* EMERALD GREEN SIDEBAR */}
      <aside className="w-full shrink-0 bg-gradient-to-b from-[#003D2B] to-[#00281C] text-white lg:w-64">
        <div className="flex items-center gap-3 border-b border-white/10 p-5">
          <BarangaySeal size={44} className="shrink-0" />
          <div>
            <div className="font-display text-xs font-extrabold tracking-wide text-[#E8BD35] uppercase">
              Admin Console
            </div>
            <div className="text-xs font-bold text-white">Casibarag Norte</div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-[#E8BD35] text-[#002B1E] shadow-xs'
                    : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:block">
          <BackButton variant="sidebar" className="w-full" />
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-5 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 dark:border-white/10">
          <div>
            <div className="mb-2 lg:hidden">
              <BackButton variant="surface" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#003D2B] capitalize dark:text-white">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Signed in as {user.email} · Barangay Casibarag Norte Digital Governance
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hidden items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 transition hover:border-[#005B3B] hover:text-[#003D2B] sm:inline-flex dark:border-white/15 dark:bg-[#11221C] dark:text-gray-200"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#005B3B] dark:text-[#E8BD35]" />
              <span>Public Site</span>
            </button>
            <button
              type="button"
              onClick={loadAdminData}
              className="rounded-lg border border-[#005B3B]/25 bg-white px-4 py-2 text-xs font-bold text-[#003D2B] transition hover:border-[#005B3B] dark:border-white/15 dark:bg-[#11221C] dark:text-[#E8BD35]"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {loading || !overview ? (
              <p className="py-12 text-center text-sm text-gray-500">Loading analytics...</p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  {[
                    { label: 'Total Applications', value: overview.counts.applications },
                    { label: 'Pending / Review', value: overview.counts.pendingApplications },
                    { label: 'Registered Accounts', value: overview.counts.residents },
                    { label: 'Active Projects', value: overview.counts.projects },
                    { label: 'Announcements', value: overview.counts.announcements },
                    { label: 'Officials Listed', value: overview.counts.officials },
                    { label: 'Contact Messages', value: overview.counts.messages },
                    { label: 'Subscribers', value: overview.counts.subscribers },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="rounded-xl border border-[#005B3B]/15 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
                    >
                      <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                        {card.label}
                      </div>
                      <div className="mt-1 font-display text-2xl font-extrabold text-[#003D2B] tabular-nums dark:text-[#E8BD35]">
                        {card.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-sm xl:col-span-7 dark:border-white/10 dark:bg-[#11221C]">
                    <h3 className="mb-4 font-display text-sm font-extrabold text-[#003D2B] dark:text-white">
                      Monthly Document Requests vs. Completed (Demo Trend)
                    </h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={overview.monthlyActivity}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip />
                          <Bar dataKey="requests" name="Requests" fill="#005B3B" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="completed" name="Completed" fill="#E8BD35" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-sm xl:col-span-5 dark:border-white/10 dark:bg-[#11221C]">
                    <h3 className="mb-4 font-display text-sm font-extrabold text-[#003D2B] dark:text-white">
                      Applications by Status
                    </h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={overview.applicationsByStatus}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={82}
                            label
                          >
                            {overview.applicationsByStatus.map((entry, idx) => (
                              <Cell
                                key={entry.name}
                                fill={CHART_COLORS[idx % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* APPLICATIONS MANAGEMENT */}
        {tab === 'applications' && (() => {
          const statuses = ['All', 'Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Completed', 'Rejected'];
          const visibleApps =
            appStatusFilter === 'All'
              ? apps
              : apps.filter((a) => a.status === appStatusFilter);

          const statusColorClass = (status: string) => {
            if (status === 'Rejected') return 'text-red-700 dark:text-red-400';
            if (status === 'Pending') return 'text-amber-700 dark:text-[#E8BD35]';
            if (status === 'Under Review') return 'text-sky-700 dark:text-sky-300';
            return 'text-[#005B3B] dark:text-emerald-300';
          };

          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#005B3B]/15 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
                {statuses.map((st) => {
                  const count =
                    st === 'All' ? apps.length : apps.filter((a) => a.status === st).length;
                  const active = appStatusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAppStatusFilter(st)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                        active
                          ? 'bg-[#003D2B] text-white'
                          : 'text-gray-600 hover:bg-[#F5F7F4] hover:text-[#003D2B] dark:text-gray-300 dark:hover:bg-white/10'
                      }`}
                    >
                      <span>{st}</span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[#E8BD35]' : 'text-gray-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-xs">
                    <thead className="bg-[#003D2B] font-bold text-white uppercase">
                      <tr>
                        <th className="px-4 py-3">Code</th>
                        <th className="px-4 py-3">Applicant</th>
                        <th className="px-4 py-3">Document</th>
                        <th className="px-4 py-3">Purpose</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Quick Approval & Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                      {visibleApps.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                          >
                            No applications found with status &ldquo;{appStatusFilter}&rdquo;.
                          </td>
                        </tr>
                      ) : (
                        visibleApps.map((a) => (
                          <tr key={a.id} className="hover:bg-[#F5F7F4] dark:hover:bg-white/5">
                            <td className="px-4 py-3 font-mono font-bold text-[#003D2B] dark:text-[#E8BD35]">
                              <button
                                type="button"
                                onClick={() => setReviewingApp(a)}
                                className="hover:underline"
                                title="Open full application review"
                              >
                                {a.trackingCode}
                              </button>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold">{a.applicantName}</div>
                              <div className="text-[11px] text-gray-500">
                                {a.purok} · {a.applicantPhone}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-medium">{a.serviceType}</td>
                            <td className="max-w-[160px] truncate px-4 py-3">{a.purpose}</td>
                            <td className={`px-4 py-3 font-bold ${statusColorClass(a.status)}`}>
                              {a.status}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setReviewingApp(a)}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-sky-800 transition hover:bg-sky-100 dark:border-sky-700/60 dark:bg-sky-950/40 dark:text-sky-200"
                                >
                                  <Eye className="h-3 w-3" />
                                  <span>Review</span>
                                </button>

                                {(a.status === 'Pending' || a.status === 'Under Review') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateApplicationStatus(
                                        a.id,
                                        'Approved',
                                        'Application approved by Barangay Admin. Printable certificate is now unlocked.',
                                      )
                                    }
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#005B3B] px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-white transition hover:bg-[#003D2B]"
                                  >
                                    <Check className="h-3 w-3 text-[#E8BD35]" />
                                    <span>Approve</span>
                                  </button>
                                )}

                                {(a.status === 'Under Review' || a.status === 'Approved') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateApplicationStatus(
                                        a.id,
                                        'Ready for Pickup',
                                        'Document is ready for pickup. Bring one valid ID to the Barangay Hall.',
                                      )
                                    }
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#005B3B]/30 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#003D2B] transition hover:bg-emerald-100 dark:border-emerald-700/50 dark:bg-emerald-950/40 dark:text-emerald-200"
                                  >
                                    <PackageCheck className="h-3 w-3" />
                                    <span>Ready</span>
                                  </button>
                                )}

                                {(a.status === 'Approved' || a.status === 'Ready for Pickup') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateApplicationStatus(
                                        a.id,
                                        'Completed',
                                        'Document claimed and released to applicant.',
                                      )
                                    }
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#003D2B] px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-white transition hover:bg-[#005B3B]"
                                  >
                                    <Check className="h-3 w-3 text-[#E8BD35]" />
                                    <span>Complete</span>
                                  </button>
                                )}

                                {(a.status === 'Pending' || a.status === 'Under Review') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateApplicationStatus(
                                        a.id,
                                        'Rejected',
                                        'Request could not be approved. Please visit the Barangay Hall with valid ID.',
                                      )
                                    }
                                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-red-700 transition hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                                  >
                                    <XCircle className="h-3 w-3" />
                                    <span>Reject</span>
                                  </button>
                                )}

                                <select
                                  value={a.status}
                                  aria-label={`Change status for ${a.trackingCode}`}
                                  onChange={(e) =>
                                    updateApplicationStatus(
                                      a.id,
                                      e.target.value,
                                      e.target.value === 'Ready for Pickup'
                                        ? 'Document is ready. Bring valid ID to Barangay Hall.'
                                        : e.target.value === 'Completed'
                                          ? 'Released to applicant.'
                                          : e.target.value === 'Approved'
                                            ? 'Application approved by Barangay Admin. Printable certificate is now unlocked.'
                                            : a.adminRemarks,
                                    )
                                  }
                                  className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-[11px] font-medium dark:border-white/20 dark:bg-[#0B1612] dark:text-white"
                                >
                                  {['Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Completed', 'Rejected'].map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  onClick={() => onPrintApplication(a)}
                                  title="Open certificate in Print Center"
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#E8BD35] px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-[#002B1E] transition hover:brightness-105"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                  <span>Print</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {/* RESIDENTS MANAGEMENT */}
        {tab === 'residents' && (
          <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="bg-[#003D2B] font-bold text-white uppercase">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Purok</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                  {residents.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-semibold">{r.fullName}</td>
                      <td className="px-4 py-3 text-gray-500">{r.email}</td>
                      <td className="px-4 py-3">{r.purok}</td>
                      <td className="px-4 py-3">
                        <select
                          value={r.verificationStatus}
                          onChange={(e) =>
                            updateResident(r.id, {
                              verificationStatus: e.target.value as 'Pending' | 'Verified',
                            })
                          }
                          className="rounded border border-gray-300 bg-white px-2 py-1 dark:border-white/20 dark:bg-[#0B1612]"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Verified">Verified</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={r.role}
                          onChange={(e) =>
                            updateResident(r.id, { role: e.target.value as 'resident' | 'admin' })
                          }
                          className="rounded border border-gray-300 bg-white px-2 py-1 dark:border-white/20 dark:bg-[#0B1612]"
                        >
                          <option value="resident">Resident</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ANNOUNCEMENTS MANAGEMENT */}
        {tab === 'announcements' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateAnnouncement}
              className="grid grid-cols-1 gap-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-white/10 dark:bg-[#11221C]"
            >
              <h3 className="font-display text-base font-extrabold text-[#003D2B] sm:col-span-2 dark:text-white">
                Publish New Announcement
              </h3>
              <input
                required
                placeholder="Announcement Title"
                value={newAnnouncement.title}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <select
                value={newAnnouncement.category}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, category: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              >
                {['Community', 'Health', 'Environment', 'Governance', 'Infrastructure', 'Advisory'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                required
                placeholder="Short Summary"
                value={newAnnouncement.summary}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, summary: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2 dark:border-white/15 dark:bg-[#0B1612]"
              />
              <textarea
                required
                rows={3}
                placeholder="Full announcement details..."
                value={newAnnouncement.content}
                onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2 dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                placeholder="Published Date"
                value={newAnnouncement.publishedDate}
                onChange={(e) =>
                  setNewAnnouncement({ ...newAnnouncement, publishedDate: e.target.value })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                <Plus className="h-4 w-4 text-[#E8BD35]" /> Publish Announcement
              </button>
            </form>

            <div className="divide-y divide-gray-100 rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:divide-white/10 dark:border-white/10 dark:bg-[#11221C]">
              {announcements.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <div className="text-sm font-bold text-[#003D2B] dark:text-white">{a.title}</div>
                    <div className="text-xs text-gray-500">
                      {a.category} · {a.publishedDate}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(a.id)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFICIALS MANAGEMENT */}
        {tab === 'officials' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveOfficial}
              className="grid grid-cols-1 gap-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-white/10 dark:bg-[#11221C]"
            >
              <h3 className="font-display text-base font-extrabold text-[#003D2B] sm:col-span-2 dark:text-white">
                {editingOfficial
                  ? `Edit Official: ${editingOfficial.position}`
                  : 'Add Barangay Official'}
              </h3>
              <input
                required
                placeholder="Full Name"
                value={editingOfficial ? editingOfficial.fullName : newOfficial.fullName}
                onChange={(e) =>
                  editingOfficial
                    ? setEditingOfficial({ ...editingOfficial, fullName: e.target.value })
                    : setNewOfficial({ ...newOfficial, fullName: e.target.value })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                required
                placeholder="Position (e.g., Punong Barangay)"
                value={editingOfficial ? editingOfficial.position : newOfficial.position}
                onChange={(e) =>
                  editingOfficial
                    ? setEditingOfficial({ ...editingOfficial, position: e.target.value })
                    : setNewOfficial({ ...newOfficial, position: e.target.value })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                placeholder="Committee"
                value={editingOfficial ? editingOfficial.committee : newOfficial.committee}
                onChange={(e) =>
                  editingOfficial
                    ? setEditingOfficial({ ...editingOfficial, committee: e.target.value })
                    : setNewOfficial({ ...newOfficial, committee: e.target.value })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                placeholder="Photo URL (optional)"
                value={editingOfficial ? editingOfficial.photoUrl : newOfficial.photoUrl}
                onChange={(e) =>
                  editingOfficial
                    ? setEditingOfficial({ ...editingOfficial, photoUrl: e.target.value })
                    : setNewOfficial({ ...newOfficial, photoUrl: e.target.value })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 sm:col-span-2 dark:text-gray-200">
                <input
                  type="checkbox"
                  checked={
                    editingOfficial
                      ? !editingOfficial.isPlaceholder
                      : !newOfficial.isPlaceholder
                  }
                  onChange={(e) =>
                    editingOfficial
                      ? setEditingOfficial({ ...editingOfficial, isPlaceholder: !e.target.checked })
                      : setNewOfficial({ ...newOfficial, isPlaceholder: !e.target.checked })
                  }
                />
                <span>Mark as Verified Official (hides “Name Placeholder” label)</span>
              </label>
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
                >
                  <Save className="h-4 w-4 text-[#E8BD35]" />
                  <span>{editingOfficial ? 'Save Official' : 'Add Official'}</span>
                </button>
                {editingOfficial && (
                  <button
                    type="button"
                    onClick={() => setEditingOfficial(null)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-bold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {officials.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#005B3B]/15 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
                >
                  <div>
                    <div className="text-xs font-bold text-[#005B3B] dark:text-[#E8BD35]">
                      {o.position}
                    </div>
                    <div className="text-sm font-bold text-[#202020] dark:text-white">
                      {o.fullName}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      {o.committee} · {o.isPlaceholder ? 'Placeholder' : 'Verified'}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingOfficial(o)}
                      className="rounded-lg bg-[#F5F7F4] px-3 py-1.5 text-xs font-bold text-[#003D2B] hover:bg-[#E8BD35] dark:bg-white/10 dark:text-white"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOfficial(o.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Delete official"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS MANAGEMENT */}
        {tab === 'projects' && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateProject}
              className="grid grid-cols-1 gap-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-white/10 dark:bg-[#11221C]"
            >
              <h3 className="font-display text-base font-extrabold text-[#003D2B] sm:col-span-2 dark:text-white">
                Add Community Project
              </h3>
              <input
                required
                placeholder="Project Title"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                placeholder="Category"
                value={newProject.category}
                onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <input
                required
                placeholder="Short Summary"
                value={newProject.summary}
                onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2 dark:border-white/15 dark:bg-[#0B1612]"
              />
              <textarea
                required
                rows={2}
                placeholder="Full project description..."
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2 dark:border-white/15 dark:bg-[#0B1612]"
              />
              <select
                value={newProject.status}
                onChange={(e) =>
                  setNewProject({
                    ...newProject,
                    status: e.target.value as 'Planned' | 'Ongoing' | 'Completed',
                  })
                }
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              >
                <option value="Planned">Planned</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                <Plus className="h-4 w-4 text-[#E8BD35]" /> Add Project
              </button>
            </form>

            <div className="space-y-3">
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#005B3B]/15 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
                >
                  <div>
                    <div className="text-sm font-bold text-[#003D2B] dark:text-white">{p.title}</div>
                    <div className="text-xs text-gray-500">
                      {p.category} · {p.location} · {p.progressPercent}%
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        handleUpdateProjectStatus(
                          p.id,
                          e.target.value,
                          e.target.value === 'Completed' ? 100 : p.progressPercent,
                        )
                      }
                      className="rounded border border-gray-300 bg-white px-2.5 py-1.5 text-xs dark:border-white/20 dark:bg-[#0B1612]"
                    >
                      <option value="Planned">Planned</option>
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(p.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EVENTS & TRANSPARENCY */}
        {tab === 'events' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <form
              onSubmit={handleCreateEvent}
              className="space-y-3 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
            >
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                <Calendar className="h-4 w-4 text-[#E8BD35]" /> Add Community Event ({events.length})
              </h3>
              <input
                required
                placeholder="Event Title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Date"
                  value={newEvent.eventDate}
                  onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
                />
                <input
                  required
                  placeholder="Venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Description"
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                Publish Event
              </button>
            </form>

            <form
              onSubmit={handleCreateDoc}
              className="space-y-3 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
            >
              <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                <FileCheck className="h-4 w-4 text-[#E8BD35]" /> Add Transparency Record ({transparency.length})
              </h3>
              <input
                required
                placeholder="Document Title"
                value={newDoc.title}
                onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Amount / Scope"
                  value={newDoc.amountLabel}
                  onChange={(e) => setNewDoc({ ...newDoc, amountLabel: e.target.value })}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
                />
                <input
                  required
                  placeholder="Reference Code"
                  value={newDoc.fileReference}
                  onChange={(e) => setNewDoc({ ...newDoc, fileReference: e.target.value })}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Summary"
                value={newDoc.summary}
                onChange={(e) => setNewDoc({ ...newDoc, summary: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                Add Record
              </button>
            </form>
          </div>
        )}

        {/* MESSAGES & SUBSCRIBERS */}
        {tab === 'messages' && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-3 xl:col-span-8">
              <h3 className="font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                Contact Form Inquiries ({messages.length})
              </h3>
              {messages.length === 0 ? (
                <p className="rounded-xl bg-white p-6 text-sm text-gray-500 dark:bg-[#11221C]">
                  No contact messages received yet.
                </p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-[#005B3B]/15 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-[#003D2B] dark:text-white">{m.subject}</div>
                        <div className="text-xs text-gray-500">
                          {m.fullName} · {m.email} {m.phone && `· ${m.phone}`}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#005B3B] dark:text-[#E8BD35]">
                        {m.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-gray-700 dark:text-gray-200">
                      {m.message}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-5 shadow-sm xl:col-span-4 dark:border-white/10 dark:bg-[#11221C]">
              <h3 className="font-display text-base font-extrabold text-[#003D2B] dark:text-white">
                Update Subscribers ({subscribers.length})
              </h3>
              <ul className="mt-3 divide-y divide-gray-100 text-xs dark:divide-white/10">
                {subscribers.map((s) => (
                  <li key={s.id} className="py-2 text-gray-700 dark:text-gray-200">
                    {s.email}
                  </li>
                ))}
                {subscribers.length === 0 && (
                  <li className="py-4 text-gray-500">No subscribers yet.</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* REPORTS */}
        {tab === 'reports' && (
          <div className="space-y-6 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                  Applications Summary Report
                </h3>
                <p className="text-xs text-gray-500">
                  Export all live database document requests as CSV for barangay recordkeeping.
                </p>
              </div>
              <button
                type="button"
                onClick={exportCsv}
                className="rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold text-[#002B1E] hover:bg-[#D4A925]"
              >
                Download CSV Report
              </button>
            </div>
            {overview && (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.applicationsByService}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" name="Applications" fill="#005B3B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* WEBSITE SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="grid max-w-3xl grid-cols-1 gap-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-white/10 dark:bg-[#11221C]"
          >
            {[
              { key: 'phone_display', label: 'Official Phone Number' },
              { key: 'email_display', label: 'Official Email Address' },
              { key: 'office_hours', label: 'Office Hours' },
              { key: 'demo_registered_residents', label: 'Baseline Residents Stat (Demo)' },
              { key: 'demo_total_applications', label: 'Baseline Applications Stat (Demo)' },
              { key: 'demo_completed_requests', label: 'Baseline Completed Stat (Demo)' },
              { key: 'emergency_barangay', label: 'Barangay Emergency Hotline' },
              { key: 'emergency_police', label: 'Police Hotline' },
              { key: 'emergency_fire', label: 'Fire Hotline' },
              { key: 'emergency_rescue', label: 'Rescue Hotline' },
              { key: 'facebook_url', label: 'Facebook URL' },
              { key: 'youtube_url', label: 'YouTube URL' },
            ].map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={settingsForm[field.key] || ''}
                  onChange={(e) =>
                    setSettingsForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                />
              </div>
            ))}
            <div className="pt-2 sm:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                <Save className="h-4 w-4 text-[#E8BD35]" />
                <span>Save Website Settings</span>
              </button>
            </div>
          </form>
        )}
      </main>

      <ApplicationReviewModal
        application={reviewingApp}
        saving={updatingAppId !== null && reviewingApp?.id === updatingAppId}
        onClose={() => setReviewingApp(null)}
        onUpdate={updateApplicationStatus}
        onPrint={onPrintApplication}
      />
    </div>
  );
};
