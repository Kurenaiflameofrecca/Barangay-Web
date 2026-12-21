import React, { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Bell,
  User,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  LogIn,
  Save,
  Clock,
  Search,
} from 'lucide-react';
import { BarangaySeal } from './BarangaySeal.tsx';
import { PageBanner } from './PublicPages.tsx';
import { authFetch } from '../lib/firebase.ts';
import {
  PUROK_LIST,
  type ApplicationItem,
  type NotificationItem,
  type PageRoute,
  type UserProfile,
} from '../types.ts';

interface LoginPageProps {
  onGoogleSignIn: () => Promise<void>;
  signingIn: boolean;
  user: UserProfile | null;
  onNavigate: (page: PageRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onGoogleSignIn,
  signingIn,
  user,
  onNavigate,
}) => (
  <div>
    <PageBanner
      title="Resident & Administrator Portal"
      subtitle="Sign in securely with Google to manage document requests, track notifications, and access authorized barangay tools."
    />
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#005B3B]/20 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#11221C]">
        <BarangaySeal size={84} className="mx-auto" />
        <h2 className="mt-4 font-display text-2xl font-extrabold text-[#003D2B] dark:text-white">
          Barangay Casibarag Norte
        </h2>
        <p className="mt-1 text-xs font-semibold italic text-[#005B3B] dark:text-[#E8BD35]">
          Serving Our Community, Building Our Future.
        </p>

        {user ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-gray-700 dark:text-gray-200">
              Signed in as <strong>{user.email}</strong>
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => onNavigate('resident')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#005B3B]"
              >
                <User className="h-4 w-4 text-[#E8BD35]" />
                <span>Resident Dashboard</span>
              </button>
              {user.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E8BD35] px-5 py-2.5 text-xs font-bold text-[#002B1E] hover:bg-[#D4A925]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              Use your Google account for fast, secure sign-in or registration. Your first
              registered workspace account is automatically assigned administrator privileges so
              you can configure officials, announcements, and projects.
            </p>
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={signingIn}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#003D2B] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#005B3B] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4 text-[#E8BD35]" />
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Need to apply quickly without signing in? You can still submit and track documents as a guest.
            </p>
            <div className="flex justify-center gap-4 pt-1 text-xs font-semibold text-[#005B3B] dark:text-[#E8BD35]">
              <button type="button" onClick={() => onNavigate('apply')} className="hover:underline">
                Guest Application
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={() => onNavigate('track')} className="hover:underline">
                Track Status
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

interface ResidentDashboardProps {
  user: UserProfile;
  onUserUpdated: (u: UserProfile) => void;
  onNavigate: (page: PageRoute, context?: { service?: string; trackingCode?: string }) => void;
  onNotify: (type: 'success' | 'error' | 'info', text: string) => void;
  onNotificationsChanged: (unread: number) => void;
}

export const ResidentDashboard: React.FC<ResidentDashboardProps> = ({
  user,
  onUserUpdated,
  onNavigate,
  onNotify,
  onNotificationsChanged,
}) => {
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'applications' | 'notifications' | 'profile'>(
    'applications',
  );
  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName,
    purok: user.purok || 'Purok 1',
    phone: user.phone || '',
    address: user.address || 'Casibarag Norte, Cabagan, Isabela',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [appsRes, notifRes] = await Promise.all([
        authFetch('/api/resident/applications'),
        authFetch('/api/resident/notifications'),
      ]);
      if (appsRes.ok) {
        const d = await appsRes.json();
        setApplications(d.applications || []);
      }
      if (notifRes.ok) {
        const n = await notifRes.json();
        const list = (n.notifications || []) as NotificationItem[];
        setNotifications(list);
        onNotificationsChanged(list.filter((i) => !i.isRead).length);
      }
    } catch (err) {
      console.error('Resident load error:', err);
    } finally {
      setLoading(false);
    }
  }, [onNotificationsChanged]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkAllRead = async () => {
    try {
      const res = await authFetch('/api/resident/notifications/read-all', { method: 'PATCH' });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        onNotificationsChanged(0);
        onNotify('info', 'All notifications marked as read.');
      }
    } catch {
      onNotify('error', 'Could not update notifications.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authFetch('/api/resident/profile', {
        method: 'PATCH',
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify('error', data.error || 'Could not save profile.');
      } else {
        onUserUpdated(data.user);
        onNotify('success', 'Resident profile updated.');
      }
    } catch {
      onNotify('error', 'Network error saving profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const pendingCount = applications.filter(
    (a) => a.status === 'Pending' || a.status === 'Under Review',
  ).length;
  const completedCount = applications.filter((a) => a.status === 'Completed').length;

  return (
    <div>
      <PageBanner
        title={`Welcome, ${user.fullName}`}
        subtitle={`Resident Dashboard · ${user.purok || 'Casibarag Norte'} · Account Status: ${user.verificationStatus}`}
      />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6">
        {/* SUMMARY METRICS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              My Requests
            </div>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#003D2B] tabular-nums dark:text-white">
              {applications.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              In Progress
            </div>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#005B3B] tabular-nums dark:text-[#E8BD35]">
              {pendingCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">Completed</div>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#003D2B] tabular-nums dark:text-white">
              {completedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#005B3B]/15 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              Unread Alerts
            </div>
            <div className="mt-1 font-display text-3xl font-extrabold text-[#C69B19] tabular-nums dark:text-[#E8BD35]">
              {unreadCount}
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'applications' as const, label: 'My Applications', icon: FileText },
              {
                id: 'notifications' as const,
                label: `Notifications (${unreadCount})`,
                icon: Bell,
              },
              { id: 'profile' as const, label: 'Resident Profile', icon: User },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition ${
                    activeTab === tab.id
                      ? 'bg-[#003D2B] text-white'
                      : 'border border-gray-200 bg-white text-[#202020] hover:border-[#005B3B] dark:border-white/10 dark:bg-[#11221C] dark:text-gray-200'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#E8BD35]" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8BD35] px-4 py-2 text-xs font-bold text-[#002B1E] hover:bg-[#D4A925]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Open Admin Dashboard</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('apply')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#003D2B] px-4 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
            >
              <span>New Request</span>
              <ArrowRight className="h-4 w-4 text-[#E8BD35]" />
            </button>
          </div>
        </div>

        {/* APPLICATIONS TABLE */}
        {activeTab === 'applications' && (
          <div className="overflow-hidden rounded-2xl border border-[#005B3B]/15 bg-white shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            {loading ? (
              <p className="p-8 text-center text-sm text-gray-500">Loading your applications...</p>
            ) : applications.length === 0 ? (
              <div className="p-10 text-center">
                <Clock className="mx-auto h-10 w-10 text-[#005B3B]/40 dark:text-[#E8BD35]/60" />
                <h3 className="mt-3 font-display text-base font-bold text-[#003D2B] dark:text-white">
                  No document requests yet
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Submit a Barangay Clearance, Indigency, or Residency request online.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('apply')}
                  className="mt-4 rounded-lg bg-[#003D2B] px-5 py-2 text-xs font-bold text-white hover:bg-[#005B3B]"
                >
                  Apply Online Now
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-[#003D2B] text-xs font-bold text-white uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Tracking Code</th>
                      <th className="px-5 py-3.5">Document Type</th>
                      <th className="px-5 py-3.5">Purpose</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Remarks</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                    {applications.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F5F7F4] dark:hover:bg-white/5">
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#003D2B] dark:text-[#E8BD35]">
                          {item.trackingCode}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold">{item.serviceType}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-600 dark:text-gray-300">
                          {item.purpose}
                        </td>
                        <td className="px-5 py-3.5 text-xs font-bold text-[#005B3B] dark:text-[#E8BD35]">
                          {item.status}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-500 dark:text-gray-400">
                          {item.adminRemarks || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate('track', { trackingCode: item.trackingCode })
                            }
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#003D2B] hover:underline dark:text-[#E8BD35]"
                          >
                            <Search className="h-3.5 w-3.5" /> Track
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs font-bold text-[#005B3B] hover:underline dark:text-[#E8BD35]"
                >
                  Mark all as read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                You have no notifications yet.
              </p>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-white/10">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 py-3.5 ${n.isRead ? 'opacity-70' : ''}`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        n.isRead ? 'text-gray-400' : 'text-[#005B3B] dark:text-[#E8BD35]'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-bold text-[#003D2B] dark:text-white">
                        {n.title}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE EDITOR */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl space-y-4 rounded-2xl border border-[#005B3B]/15 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#11221C]"
          >
            <h3 className="font-display text-lg font-extrabold text-[#003D2B] dark:text-white">
              Resident Profile Information
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Purok
                </label>
                <select
                  value={profileForm.purok}
                  onChange={(e) => setProfileForm({ ...profileForm, purok: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                >
                  {PUROK_LIST.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                  placeholder="0917-000-0000"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Email (Read-Only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full rounded-lg border border-gray-200 bg-gray-100 px-3.5 py-2.5 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#003D2B] dark:text-gray-200">
                  Complete Address
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm dark:border-white/15 dark:bg-[#0B1612] dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#005B3B] disabled:opacity-60"
            >
              <Save className="h-4 w-4 text-[#E8BD35]" />
              <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
