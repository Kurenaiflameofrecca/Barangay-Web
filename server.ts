import express from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { z } from 'zod';
import { and, asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  announcements,
  applications,
  contactMessages,
  events,
  newsletterSubscribers,
  notifications,
  officials,
  projects,
  siteSettings,
  transparencyDocs,
  users,
} from './src/db/schema.ts';
import {
  SEED_ANNOUNCEMENTS,
  SEED_APPLICATIONS,
  SEED_EVENTS,
  SEED_OFFICIALS,
  SEED_PROJECTS,
  SEED_SETTINGS,
  SEED_TRANSPARENCY_DOCS,
} from './src/db/seedData.ts';
import { optionalAuth, requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

function sanitizeImageUrl(url: string | undefined, fallback: string): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return fallback;
  }
  return fallback;
}

function sanitizeSafeHref(url: string | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    return '';
  }
  return '';
}

function generateTrackingCode(): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(1000, 9999);
  const tail = crypto.randomBytes(1).toString('hex').toUpperCase();
  return `BCN-${year}-${num}${tail}`;
}

function getServiceFeeLabel(serviceType: string): string {
  switch (serviceType) {
    case 'Barangay Clearance':
      return '₱50.00 (Demo Fee)';
    case 'Certificate of Indigency':
      return 'Free (Demo)';
    case 'Certificate of Residency':
      return '₱30.00 (Demo Fee)';
    case 'Business Clearance':
      return '₱150.00 (Demo Fee)';
    case 'Barangay Certification':
      return '₱40.00 (Demo Fee)';
    default:
      return 'To be assessed';
  }
}

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

let seedPromise: Promise<void> | null = null;
let seededDone = false;

async function ensureTables(): Promise<void> {
  // On pre-migrated DBs (e.g. Cloud SQL with a least-privilege runtime user), skip DDL.
  const check = await db.execute(sql`SELECT to_regclass('public.site_settings') AS tbl`);
  const firstRow = (check as { rows?: Array<{ tbl?: string | null }> }).rows?.[0];
  if (firstRow?.tbl) return;

  await db.execute(sql.raw(`
    CREATE TABLE IF NOT EXISTS users (
      id serial PRIMARY KEY,
      uid text NOT NULL UNIQUE,
      email text NOT NULL,
      full_name text NOT NULL DEFAULT 'Resident User',
      purok text NOT NULL DEFAULT 'Purok 1',
      phone text NOT NULL DEFAULT '',
      address text NOT NULL DEFAULT 'Casibarag Norte, Cabagan, Isabela',
      role text NOT NULL DEFAULT 'resident',
      verification_status text NOT NULL DEFAULT 'Pending',
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS announcements (
      id serial PRIMARY KEY,
      title text NOT NULL,
      category text NOT NULL DEFAULT 'Community',
      summary text NOT NULL,
      content text NOT NULL,
      image_url text NOT NULL,
      published_date text NOT NULL,
      author_name text NOT NULL DEFAULT 'Barangay Information Office',
      is_published boolean NOT NULL DEFAULT true,
      is_featured boolean NOT NULL DEFAULT false,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS officials (
      id serial PRIMARY KEY,
      full_name text NOT NULL,
      position text NOT NULL,
      committee text NOT NULL DEFAULT 'Executive Office',
      term_label text NOT NULL DEFAULT '2023–2026 (Placeholder)',
      photo_url text NOT NULL DEFAULT '',
      email text NOT NULL DEFAULT '',
      phone text NOT NULL DEFAULT '',
      bio text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 1,
      is_placeholder boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS projects (
      id serial PRIMARY KEY,
      title text NOT NULL,
      category text NOT NULL DEFAULT 'Infrastructure',
      summary text NOT NULL,
      description text NOT NULL,
      location text NOT NULL DEFAULT 'Casibarag Norte, Cabagan, Isabela',
      budget_label text NOT NULL DEFAULT 'Placeholder — For Verification',
      contractor_label text NOT NULL DEFAULT 'Barangay Engineering Office',
      progress_percent integer NOT NULL DEFAULT 50,
      status text NOT NULL DEFAULT 'Ongoing',
      target_date text NOT NULL DEFAULT 'Q2 2027',
      image_url text NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS events (
      id serial PRIMARY KEY,
      title text NOT NULL,
      event_date text NOT NULL,
      event_time text NOT NULL DEFAULT '8:00 AM',
      venue text NOT NULL DEFAULT 'Barangay Covered Court',
      category text NOT NULL DEFAULT 'Community',
      description text NOT NULL,
      image_url text NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS applications (
      id serial PRIMARY KEY,
      tracking_code text NOT NULL UNIQUE,
      user_id integer REFERENCES users(id) ON DELETE SET NULL,
      applicant_name text NOT NULL,
      applicant_email text NOT NULL,
      applicant_phone text NOT NULL,
      purok text NOT NULL,
      address text NOT NULL,
      service_type text NOT NULL,
      purpose text NOT NULL,
      details text NOT NULL DEFAULT '',
      fee_label text NOT NULL DEFAULT '₱50.00 (Demo Fee)',
      status text NOT NULL DEFAULT 'Pending',
      admin_remarks text NOT NULL DEFAULT '',
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS notifications (
      id serial PRIMARY KEY,
      user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title text NOT NULL,
      message text NOT NULL,
      type text NOT NULL DEFAULT 'info',
      is_read boolean NOT NULL DEFAULT false,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS contact_messages (
      id serial PRIMARY KEY,
      full_name text NOT NULL,
      email text NOT NULL,
      phone text NOT NULL DEFAULT '',
      subject text NOT NULL,
      message text NOT NULL,
      status text NOT NULL DEFAULT 'New',
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS transparency_docs (
      id serial PRIMARY KEY,
      title text NOT NULL,
      category text NOT NULL DEFAULT 'Budget & Finance',
      fiscal_year text NOT NULL DEFAULT '2026',
      amount_label text NOT NULL DEFAULT 'For Verification',
      published_date text NOT NULL,
      summary text NOT NULL,
      file_reference text NOT NULL DEFAULT 'BCN-DOC-2026-001',
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id serial PRIMARY KEY,
      email text NOT NULL UNIQUE,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      id serial PRIMARY KEY,
      key text NOT NULL UNIQUE,
      value text NOT NULL,
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `));
}

async function ensureSeeded(): Promise<void> {
  if (seededDone) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      await ensureTables();
      const existingSettings = await db.select({ id: siteSettings.id }).from(siteSettings).limit(1);
      if (existingSettings.length === 0) {
        await db.insert(siteSettings).values(SEED_SETTINGS).onConflictDoNothing();
      }
      const existingAnnouncements = await db.select({ id: announcements.id }).from(announcements).limit(1);
      if (existingAnnouncements.length === 0) {
        await db.insert(announcements).values(SEED_ANNOUNCEMENTS);
      }
      const existingOfficials = await db.select({ id: officials.id }).from(officials).limit(1);
      if (existingOfficials.length === 0) {
        await db.insert(officials).values(SEED_OFFICIALS);
      }
      const existingProjects = await db.select({ id: projects.id }).from(projects).limit(1);
      if (existingProjects.length === 0) {
        await db.insert(projects).values(SEED_PROJECTS);
      }
      const existingEvents = await db.select({ id: events.id }).from(events).limit(1);
      if (existingEvents.length === 0) {
        await db.insert(events).values(SEED_EVENTS);
      }
      const existingDocs = await db.select({ id: transparencyDocs.id }).from(transparencyDocs).limit(1);
      if (existingDocs.length === 0) {
        await db.insert(transparencyDocs).values(SEED_TRANSPARENCY_DOCS);
      }
      const existingApps = await db.select({ id: applications.id }).from(applications).limit(1);
      if (existingApps.length === 0) {
        await db.insert(applications).values(SEED_APPLICATIONS).onConflictDoNothing();
      }
      seededDone = true;
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

const SERVICE_CATALOG = [
  { name: 'Barangay Clearance', description: 'General clearance for employment, IDs, and legal transactions.', fee: '₱50.00 (Demo Fee)' },
  { name: 'Certificate of Indigency', description: 'Endorsement for medical, educational, and social welfare assistance.', fee: 'Free (Demo)' },
  { name: 'Certificate of Residency', description: 'Official proof of residency in Casibarag Norte.', fee: '₱30.00 (Demo Fee)' },
  { name: 'Business Clearance', description: 'Barangay permit endorsement for new or renewing local businesses.', fee: '₱150.00 (Demo Fee)' },
  { name: 'Barangay Certification', description: 'First-time job seeker, good moral, and special certifications.', fee: '₱40.00 (Demo Fee)' },
  { name: 'Other Requests', description: 'Blotter copy, construction clearance, or general requests.', fee: 'Varies' },
];

// =========================================================
// PUBLIC API ROUTES
// =========================================================

app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [
      settingsRows,
      announcementRows,
      officialRows,
      projectRows,
      eventRows,
      docRows,
      appCountRes,
      completedCountRes,
      userCountRes,
    ] = await Promise.all([
      db.select().from(siteSettings),
      db.select().from(announcements).where(eq(announcements.isPublished, true)).orderBy(desc(announcements.id)),
      db.select().from(officials).orderBy(asc(officials.sortOrder), asc(officials.id)),
      db.select().from(projects).orderBy(desc(projects.id)),
      db.select().from(events).orderBy(asc(events.id)),
      db.select().from(transparencyDocs).orderBy(desc(transparencyDocs.id)),
      db.select({ count: sql<number>`count(*)::int` }).from(applications),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(applications)
        .where(eq(applications.status, 'Completed')),
      db.select({ count: sql<number>`count(*)::int` }).from(users),
    ]);

    const settings: Record<string, string> = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    const demoResidents = Number(settings['demo_registered_residents'] || '5250') || 5250;
    const demoTotalApps = Number(settings['demo_total_applications'] || '1320') || 1320;
    const demoCompleted = Number(settings['demo_completed_requests'] || '1180') || 1180;
    const liveApplicationCount = appCountRes[0]?.count ?? 0;
    const liveCompletedCount = completedCountRes[0]?.count ?? 0;
    const liveResidentCount = userCountRes[0]?.count ?? 0;

    res.json({
      settings,
      announcements: announcementRows,
      officials: officialRows,
      projects: projectRows,
      events: eventRows,
      transparency: docRows,
      stats: {
        registeredResidents: demoResidents + liveResidentCount,
        totalApplications: demoTotalApps + Math.max(0, liveApplicationCount - 4),
        completedRequests: demoCompleted + Math.max(0, liveCompletedCount - 1),
        liveApplicationCount,
        liveResidentCount,
        isDemoStatistics: true,
      },
    });
  } catch (error) {
    console.error('Bootstrap error:', error);
    res.status(500).json({ error: 'Unable to load barangay portal data. Please try again.' });
  }
});

app.get('/api/public/search', async (req, res) => {
  try {
    await ensureSeeded();
    const rawQ = typeof req.query['q'] === 'string' ? req.query['q'].trim() : '';
    if (!rawQ) {
      res.json({ announcements: [], projects: [], officials: [], events: [], transparency: [], services: [] });
      return;
    }
    const pattern = `%${rawQ.slice(0, 80)}%`;

    const [foundAnnouncements, foundProjects, foundOfficials, foundEvents, foundDocs] =
      await Promise.all([
        db
          .select()
          .from(announcements)
          .where(
            and(
              eq(announcements.isPublished, true),
              or(
                ilike(announcements.title, pattern),
                ilike(announcements.summary, pattern),
                ilike(announcements.category, pattern),
              ),
            ),
          )
          .limit(8),
        db
          .select()
          .from(projects)
          .where(
            or(
              ilike(projects.title, pattern),
              ilike(projects.summary, pattern),
              ilike(projects.category, pattern),
              ilike(projects.location, pattern),
            ),
          )
          .limit(8),
        db
          .select()
          .from(officials)
          .where(
            or(
              ilike(officials.fullName, pattern),
              ilike(officials.position, pattern),
              ilike(officials.committee, pattern),
            ),
          )
          .limit(8),
        db
          .select()
          .from(events)
          .where(
            or(
              ilike(events.title, pattern),
              ilike(events.description, pattern),
              ilike(events.venue, pattern),
            ),
          )
          .limit(8),
        db
          .select()
          .from(transparencyDocs)
          .where(
            or(
              ilike(transparencyDocs.title, pattern),
              ilike(transparencyDocs.category, pattern),
              ilike(transparencyDocs.summary, pattern),
            ),
          )
          .limit(8),
      ]);

    const lowerQ = rawQ.toLowerCase();
    const matchedServices = SERVICE_CATALOG.filter(
      (s) => s.name.toLowerCase().includes(lowerQ) || s.description.toLowerCase().includes(lowerQ),
    );

    res.json({
      announcements: foundAnnouncements,
      projects: foundProjects,
      officials: foundOfficials,
      events: foundEvents,
      transparency: foundDocs,
      services: matchedServices,
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed. Please try again.' });
  }
});

app.get('/api/public/track', async (req, res) => {
  try {
    await ensureSeeded();
    const code = typeof req.query['code'] === 'string' ? req.query['code'].trim().toUpperCase() : '';
    if (!code || code.length < 4) {
      res.status(400).json({ error: 'Please enter a valid tracking code (e.g., BCN-2026-1042).' });
      return;
    }

    const rows = await db
      .select({
        trackingCode: applications.trackingCode,
        applicantName: applications.applicantName,
        purok: applications.purok,
        serviceType: applications.serviceType,
        purpose: applications.purpose,
        feeLabel: applications.feeLabel,
        status: applications.status,
        adminRemarks: applications.adminRemarks,
        createdAt: applications.createdAt,
        updatedAt: applications.updatedAt,
      })
      .from(applications)
      .where(eq(applications.trackingCode, code))
      .limit(1);

    if (rows.length === 0) {
      res.status(404).json({ error: 'No application found with that tracking code.' });
      return;
    }

    // Mask personal contact info for public lookup
    const item = rows[0];
    const cleanName = item.applicantName.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    const nameParts = cleanName.split(/\s+/).filter(Boolean);
    const maskedName =
      nameParts.length > 1
        ? `${nameParts[0]} ${nameParts[nameParts.length - 1][0] ?? ''}.`
        : cleanName;

    res.json({
      application: {
        ...item,
        applicantName: maskedName,
      },
    });
  } catch (error) {
    console.error('Track lookup error:', error);
    res.status(500).json({ error: 'Unable to track application right now.' });
  }
});

const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2500),
});

app.post('/api/public/contact', async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields with valid information.' });
      return;
    }
    const inserted = await db
      .insert(contactMessages)
      .values(parsed.data)
      .returning({ id: contactMessages.id, createdAt: contactMessages.createdAt });

    res.status(201).json({
      message: 'Your inquiry has been received by Barangay Casibarag Norte.',
      referenceId: inserted[0].id,
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ error: 'Could not submit your message. Please try again.' });
  }
});

const subscribeSchema = z.object({
  email: z.string().trim().email().max(150),
});

app.post('/api/public/subscribe', async (req, res) => {
  try {
    await ensureSeeded();
    const parsed = subscribeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    await db
      .insert(newsletterSubscribers)
      .values({ email: parsed.data.email.toLowerCase() })
      .onConflictDoNothing();
    res.status(201).json({ message: 'Subscribed to Barangay Casibarag Norte updates.' });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ error: 'Subscription failed. Please try again.' });
  }
});

// =========================================================
// ONLINE APPLICATIONS (Resident or Guest submission)
// =========================================================

const createApplicationSchema = z.object({
  applicantName: z.string().trim().min(2).max(120),
  applicantEmail: z.string().trim().email().max(150),
  applicantPhone: z.string().trim().min(6).max(40),
  purok: z.string().trim().min(2).max(50),
  address: z.string().trim().min(5).max(250),
  serviceType: z.string().trim().min(3).max(80),
  purpose: z.string().trim().min(3).max(200),
  details: z.string().trim().max(1500).optional().default(''),
});

app.post('/api/applications', optionalAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const parsed = createApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please fill out all required application fields correctly.' });
      return;
    }

    const trackingCode = generateTrackingCode();
    const feeLabel = getServiceFeeLabel(parsed.data.serviceType);

    const inserted = await db
      .insert(applications)
      .values({
        trackingCode,
        userId: req.appUser?.id ?? null,
        applicantName: parsed.data.applicantName,
        applicantEmail: parsed.data.applicantEmail.toLowerCase(),
        applicantPhone: parsed.data.applicantPhone,
        purok: parsed.data.purok,
        address: parsed.data.address,
        serviceType: parsed.data.serviceType,
        purpose: parsed.data.purpose,
        details: parsed.data.details,
        feeLabel,
        status: 'Pending',
        adminRemarks: 'Application received. Awaiting verification by Barangay Secretary.',
      })
      .returning();

    if (req.appUser) {
      await db.insert(notifications).values({
        userId: req.appUser.id,
        title: 'Application Submitted',
        message: `Your ${parsed.data.serviceType} request (${trackingCode}) has been received.`,
        type: 'success',
      });
    }

    res.status(201).json({ application: inserted[0] });
  } catch (error) {
    console.error('Create application error:', error);
    res.status(500).json({ error: 'Unable to submit application right now.' });
  }
});

// =========================================================
// AUTHENTICATED RESIDENT ROUTES
// =========================================================

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    res.json({ user: req.appUser });
  } catch (error) {
    console.error('Auth me error:', error);
    res.status(500).json({ error: 'Unable to retrieve user profile.' });
  }
});

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  purok: z.string().trim().min(2).max(50),
  phone: z.string().trim().max(40),
  address: z.string().trim().min(5).max(250),
});

app.patch('/api/resident/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid profile details.' });
      return;
    }
    const updated = await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        purok: parsed.data.purok,
        phone: parsed.data.phone,
        address: parsed.data.address,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.appUser!.id))
      .returning();

    res.json({ user: updated[0] });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

app.get('/api/resident/applications', requireAuth, async (req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(applications)
      .where(
        or(
          eq(applications.userId, req.appUser!.id),
          eq(applications.applicantEmail, req.appUser!.email.toLowerCase()),
        ),
      )
      .orderBy(desc(applications.createdAt));

    res.json({ applications: rows });
  } catch (error) {
    console.error('Resident applications error:', error);
    res.status(500).json({ error: 'Failed to load your applications.' });
  }
});

app.get('/api/resident/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, req.appUser!.id))
      .orderBy(desc(notifications.createdAt))
      .limit(30);
    res.json({ notifications: rows });
  } catch (error) {
    console.error('Notifications fetch error:', error);
    res.status(500).json({ error: 'Failed to load notifications.' });
  }
});

app.patch('/api/resident/notifications/read-all', requireAuth, async (req: AuthRequest, res) => {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, req.appUser!.id));
    res.json({ success: true });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Failed to update notifications.' });
  }
});

app.patch('/api/resident/notifications/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid notification ID.' });
      return;
    }
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, req.appUser!.id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Failed to update notification.' });
  }
});

// =========================================================
// ADMIN API ROUTES
// =========================================================

app.get('/api/admin/overview', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const [
      allUsers,
      allApps,
      allAnnouncements,
      allOfficials,
      allProjects,
      allMessages,
      allSubs,
    ] = await Promise.all([
      db.select({ id: users.id }).from(users),
      db.select().from(applications).orderBy(desc(applications.createdAt)),
      db.select({ id: announcements.id }).from(announcements),
      db.select({ id: officials.id }).from(officials),
      db.select({ id: projects.id }).from(projects),
      db.select({ id: contactMessages.id, status: contactMessages.status }).from(contactMessages),
      db.select({ id: newsletterSubscribers.id }).from(newsletterSubscribers),
    ]);

    const statusCounts: Record<string, number> = {};
    const serviceCounts: Record<string, number> = {};
    let pendingCount = 0;
    let completedCount = 0;

    for (const appRow of allApps) {
      statusCounts[appRow.status] = (statusCounts[appRow.status] || 0) + 1;
      serviceCounts[appRow.serviceType] = (serviceCounts[appRow.serviceType] || 0) + 1;
      if (appRow.status === 'Pending' || appRow.status === 'Under Review') pendingCount++;
      if (appRow.status === 'Completed') completedCount++;
    }

    res.json({
      counts: {
        residents: allUsers.length,
        applications: allApps.length,
        pendingApplications: pendingCount,
        completedApplications: completedCount,
        announcements: allAnnouncements.length,
        officials: allOfficials.length,
        projects: allProjects.length,
        messages: allMessages.length,
        subscribers: allSubs.length,
      },
      applicationsByStatus: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
      applicationsByService: Object.entries(serviceCounts).map(([name, value]) => ({
        name: name.replace('Certificate of ', 'Cert. '),
        value,
      })),
      monthlyActivity: [
        { month: 'Jul', requests: 92, completed: 86 },
        { month: 'Aug', requests: 110, completed: 102 },
        { month: 'Sep', requests: 98, completed: 91 },
        { month: 'Oct', requests: 125, completed: 115 },
        { month: 'Nov', requests: 138, completed: 129 },
        { month: 'Dec', requests: 142 + allApps.length, completed: 128 + completedCount },
      ],
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Unable to load dashboard analytics.' });
  }
});

// Residents Management
app.get('/api/admin/residents', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        fullName: users.fullName,
        purok: users.purok,
        phone: users.phone,
        address: users.address,
        role: users.role,
        verificationStatus: users.verificationStatus,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
    res.json({ residents: rows });
  } catch (error) {
    console.error('Admin residents list error:', error);
    res.status(500).json({ error: 'Failed to load residents.' });
  }
});

const adminUpdateResidentSchema = z.object({
  role: z.enum(['resident', 'admin']).optional(),
  verificationStatus: z.enum(['Pending', 'Verified']).optional(),
});

app.patch('/api/admin/residents/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid resident ID.' });
      return;
    }
    const parsed = adminUpdateResidentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update values.' });
      return;
    }
    const updated = await db
      .update(users)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Resident not found.' });
      return;
    }
    res.json({ resident: updated[0] });
  } catch (error) {
    console.error('Admin update resident error:', error);
    res.status(500).json({ error: 'Failed to update resident.' });
  }
});

// Applications Management
app.get('/api/admin/applications', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(applications).orderBy(desc(applications.createdAt));
    res.json({ applications: rows });
  } catch (error) {
    console.error('Admin applications error:', error);
    res.status(500).json({ error: 'Failed to load applications.' });
  }
});

const adminUpdateAppSchema = z.object({
  status: z.enum(['Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Completed', 'Rejected']),
  adminRemarks: z.string().trim().max(500).optional().default(''),
});

app.patch('/api/admin/applications/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid application ID.' });
      return;
    }
    const parsed = adminUpdateAppSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status or remarks.' });
      return;
    }

    const updated = await db
      .update(applications)
      .set({
        status: parsed.data.status,
        adminRemarks: parsed.data.adminRemarks,
        updatedAt: new Date(),
      })
      .where(eq(applications.id, id))
      .returning();

    if (updated.length === 0) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    const appRow = updated[0];
    if (appRow.userId) {
      await db.insert(notifications).values({
        userId: appRow.userId,
        title: `Application ${appRow.status}`,
        message: `${appRow.serviceType} (${appRow.trackingCode}) status updated to ${appRow.status}.${appRow.adminRemarks ? ` Remarks: ${appRow.adminRemarks}` : ''}`,
        type: appRow.status === 'Rejected' ? 'warning' : 'success',
      });
    }

    res.json({ application: appRow });
  } catch (error) {
    console.error('Admin update application error:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});

// Announcements Management
const announcementSchema = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(50),
  summary: z.string().trim().min(5).max(300),
  content: z.string().trim().min(5).max(4000),
  imageUrl: z.string().trim().optional(),
  publishedDate: z.string().trim().min(3).max(60),
  authorName: z.string().trim().max(100).optional().default('Barangay Information Office'),
  isPublished: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});

app.get('/api/admin/announcements', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(announcements).orderBy(desc(announcements.id));
    res.json({ announcements: rows });
  } catch (error) {
    console.error('Admin announcements error:', error);
    res.status(500).json({ error: 'Failed to load announcements.' });
  }
});

app.post('/api/admin/announcements', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = announcementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all announcement fields.' });
      return;
    }
    const inserted = await db
      .insert(announcements)
      .values({
        ...parsed.data,
        imageUrl: sanitizeImageUrl(
          parsed.data.imageUrl,
          '/src/assets/images/hero_barangay_hall_1797857827828.jpg',
        ),
      })
      .returning();
    res.status(201).json({ announcement: inserted[0] });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ error: 'Failed to publish announcement.' });
  }
});

app.patch('/api/admin/announcements/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid announcement ID.' });
      return;
    }
    const parsed = announcementSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid announcement details.' });
      return;
    }
    const payload = { ...parsed.data, updatedAt: new Date() };
    if (payload.imageUrl !== undefined) {
      payload.imageUrl = sanitizeImageUrl(
        payload.imageUrl,
        '/src/assets/images/hero_barangay_hall_1797857827828.jpg',
      );
    }
    const updated = await db
      .update(announcements)
      .set(payload)
      .where(eq(announcements.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    res.json({ announcement: updated[0] });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ error: 'Failed to update announcement.' });
  }
});

app.delete('/api/admin/announcements/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid announcement ID.' });
      return;
    }
    await db.delete(announcements).where(eq(announcements.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Failed to delete announcement.' });
  }
});

// Officials Management
const officialSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  position: z.string().trim().min(2).max(100),
  committee: z.string().trim().max(140).optional().default('Executive Office'),
  termLabel: z.string().trim().max(80).optional().default('2023–2026'),
  photoUrl: z.string().trim().optional().default(''),
  email: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  bio: z.string().trim().max(1000).optional().default(''),
  sortOrder: z.number().int().min(1).max(100).optional().default(10),
  isPlaceholder: z.boolean().optional().default(false),
});

app.post('/api/admin/officials', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = officialSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid official information.' });
      return;
    }
    const inserted = await db
      .insert(officials)
      .values({
        ...parsed.data,
        photoUrl: parsed.data.photoUrl ? sanitizeImageUrl(parsed.data.photoUrl, '') : '',
      })
      .returning();
    res.status(201).json({ official: inserted[0] });
  } catch (error) {
    console.error('Create official error:', error);
    res.status(500).json({ error: 'Failed to add official.' });
  }
});

app.patch('/api/admin/officials/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid official ID.' });
      return;
    }
    const parsed = officialSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid official data.' });
      return;
    }
    const payload = { ...parsed.data, updatedAt: new Date() };
    if (payload.photoUrl !== undefined) {
      payload.photoUrl = payload.photoUrl ? sanitizeImageUrl(payload.photoUrl, '') : '';
    }
    const updated = await db
      .update(officials)
      .set(payload)
      .where(eq(officials.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Official not found.' });
      return;
    }
    res.json({ official: updated[0] });
  } catch (error) {
    console.error('Update official error:', error);
    res.status(500).json({ error: 'Failed to update official.' });
  }
});

app.delete('/api/admin/officials/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid official ID.' });
      return;
    }
    await db.delete(officials).where(eq(officials.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete official error:', error);
    res.status(500).json({ error: 'Failed to remove official.' });
  }
});

// Projects Management
const projectSchema = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(5).max(300),
  description: z.string().trim().min(5).max(3000),
  location: z.string().trim().max(150).optional().default('Casibarag Norte, Cabagan, Isabela'),
  budgetLabel: z.string().trim().max(80).optional().default('For Verification'),
  contractorLabel: z.string().trim().max(120).optional().default('Barangay Engineering Office'),
  progressPercent: z.number().int().min(0).max(100).optional().default(0),
  status: z.enum(['Planned', 'Ongoing', 'Completed']).optional().default('Ongoing'),
  targetDate: z.string().trim().max(60).optional().default('2027'),
  imageUrl: z.string().trim().optional(),
});

app.post('/api/admin/projects', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all project fields.' });
      return;
    }
    const inserted = await db
      .insert(projects)
      .values({
        ...parsed.data,
        imageUrl: sanitizeImageUrl(
          parsed.data.imageUrl,
          '/src/assets/images/project_road_improvement_1797857829565.jpg',
        ),
      })
      .returning();
    res.status(201).json({ project: inserted[0] });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

app.patch('/api/admin/projects/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    const parsed = projectSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project details.' });
      return;
    }
    const payload = { ...parsed.data, updatedAt: new Date() };
    if (payload.imageUrl !== undefined) {
      payload.imageUrl = sanitizeImageUrl(
        payload.imageUrl,
        '/src/assets/images/project_road_improvement_1797857829565.jpg',
      );
    }
    const updated = await db
      .update(projects)
      .set(payload)
      .where(eq(projects.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project: updated[0] });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

app.delete('/api/admin/projects/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    await db.delete(projects).where(eq(projects.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// Events & Transparency
const eventSchema = z.object({
  title: z.string().trim().min(3).max(160),
  eventDate: z.string().trim().min(3).max(60),
  eventTime: z.string().trim().max(60).optional().default('8:00 AM'),
  venue: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(50),
  description: z.string().trim().min(5).max(1500),
  imageUrl: z.string().trim().optional(),
});

app.post('/api/admin/events', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all event fields.' });
      return;
    }
    const inserted = await db
      .insert(events)
      .values({
        ...parsed.data,
        imageUrl: sanitizeImageUrl(
          parsed.data.imageUrl,
          '/src/assets/images/project_clean_green_1797857831439.jpg',
        ),
      })
      .returning();
    res.status(201).json({ event: inserted[0] });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event.' });
  }
});

app.delete('/api/admin/events/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid event ID.' });
      return;
    }
    await db.delete(events).where(eq(events.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Failed to delete event.' });
  }
});

const docSchema = z.object({
  title: z.string().trim().min(3).max(180),
  category: z.string().trim().min(2).max(60),
  fiscalYear: z.string().trim().min(4).max(10),
  amountLabel: z.string().trim().max(80),
  publishedDate: z.string().trim().min(3).max(60),
  summary: z.string().trim().min(5).max(1200),
  fileReference: z.string().trim().min(3).max(80),
});

app.post('/api/admin/transparency', requireAuth, requireAdmin, async (req, res) => {
  try {
    const parsed = docSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all transparency document fields.' });
      return;
    }
    const inserted = await db.insert(transparencyDocs).values(parsed.data).returning();
    res.status(201).json({ doc: inserted[0] });
  } catch (error) {
    console.error('Create transparency doc error:', error);
    res.status(500).json({ error: 'Failed to add document.' });
  }
});

app.delete('/api/admin/transparency/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    await db.delete(transparencyDocs).where(eq(transparencyDocs.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete transparency doc error:', error);
    res.status(500).json({ error: 'Failed to delete document.' });
  }
});

// Messages & Subscribers
app.get('/api/admin/messages', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
    res.json({ messages: rows });
  } catch (error) {
    console.error('Admin messages error:', error);
    res.status(500).json({ error: 'Failed to load messages.' });
  }
});

app.patch('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    if (!id || !['New', 'Replied', 'Archived'].includes(status)) {
      res.status(400).json({ error: 'Invalid message status.' });
      return;
    }
    const updated = await db
      .update(contactMessages)
      .set({ status })
      .where(eq(contactMessages.id, id))
      .returning();
    res.json({ message: updated[0] });
  } catch (error) {
    console.error('Update message error:', error);
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

app.delete('/api/admin/messages/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveInt(req.params['id']);
    if (!id) {
      res.status(400).json({ error: 'Invalid message ID.' });
      return;
    }
    await db.delete(contactMessages).where(eq(contactMessages.id, id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message.' });
  }
});

app.get('/api/admin/subscribers', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(newsletterSubscribers)
      .orderBy(desc(newsletterSubscribers.createdAt));
    res.json({ subscribers: rows });
  } catch (error) {
    console.error('Admin subscribers error:', error);
    res.status(500).json({ error: 'Failed to load subscribers.' });
  }
});

// Site Settings
app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(siteSettings);
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to load settings.' });
  }
});

const allowedSettingsKeys = new Set([
  'barangay_name',
  'municipality',
  'tagline',
  'phone_display',
  'email_display',
  'office_hours',
  'demo_registered_residents',
  'demo_total_applications',
  'demo_completed_requests',
  'emergency_barangay',
  'emergency_police',
  'emergency_fire',
  'emergency_rescue',
  'facebook_url',
  'youtube_url',
  'instagram_url',
]);

app.patch('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }

    for (const [key, rawVal] of Object.entries(body)) {
      if (!allowedSettingsKeys.has(key) || typeof rawVal !== 'string') continue;
      let val = rawVal.trim().slice(0, 300);
      if (key.endsWith('_url')) {
        val = sanitizeSafeHref(val);
      }
      await db
        .insert(siteSettings)
        .values({ key, value: val, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: val, updatedAt: new Date() },
        });
    }

    const rows = await db.select().from(siteSettings);
    const settings: Record<string, string> = {};
    for (const r of rows) settings[r.key] = r.value;
    res.json({ settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to save settings.' });
  }
});

// =========================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC HOSTING
// =========================================================

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Barangay Casibarag Norte server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
