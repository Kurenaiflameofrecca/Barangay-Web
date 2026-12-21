import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default('Resident User'),
  purok: text('purok').notNull().default('Purok 1'),
  phone: text('phone').notNull().default(''),
  address: text('address').notNull().default('Casibarag Norte, Cabagan, Isabela'),
  role: text('role').notNull().default('resident'),
  verificationStatus: text('verification_status').notNull().default('Pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Community'),
  summary: text('summary').notNull(),
  content: text('content').notNull(),
  imageUrl: text('image_url').notNull(),
  publishedDate: text('published_date').notNull(),
  authorName: text('author_name').notNull().default('Barangay Information Office'),
  isPublished: boolean('is_published').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const officials = pgTable('officials', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  position: text('position').notNull(),
  committee: text('committee').notNull().default('Executive Office'),
  termLabel: text('term_label').notNull().default('2023–2026 (Placeholder)'),
  photoUrl: text('photo_url').notNull().default(''),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  bio: text('bio').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(1),
  isPlaceholder: boolean('is_placeholder').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Infrastructure'),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull().default('Casibarag Norte, Cabagan, Isabela'),
  budgetLabel: text('budget_label').notNull().default('Placeholder — For Verification'),
  contractorLabel: text('contractor_label').notNull().default('Barangay Engineering Office'),
  progressPercent: integer('progress_percent').notNull().default(50),
  status: text('status').notNull().default('Ongoing'),
  targetDate: text('target_date').notNull().default('Q2 2027'),
  imageUrl: text('image_url').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  eventDate: text('event_date').notNull(),
  eventTime: text('event_time').notNull().default('8:00 AM'),
  venue: text('venue').notNull().default('Barangay Covered Court'),
  category: text('category').notNull().default('Community'),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const applications = pgTable('applications', {
  id: serial('id').primaryKey(),
  trackingCode: text('tracking_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  applicantName: text('applicant_name').notNull(),
  applicantEmail: text('applicant_email').notNull(),
  applicantPhone: text('applicant_phone').notNull(),
  purok: text('purok').notNull(),
  address: text('address').notNull(),
  serviceType: text('service_type').notNull(),
  purpose: text('purpose').notNull(),
  details: text('details').notNull().default(''),
  feeLabel: text('fee_label').notNull().default('₱50.00 (Demo Fee)'),
  status: text('status').notNull().default('Pending'),
  adminRemarks: text('admin_remarks').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  type: text('type').notNull().default('info'),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('New'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const transparencyDocs = pgTable('transparency_docs', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Budget & Finance'),
  fiscalYear: text('fiscal_year').notNull().default('2026'),
  amountLabel: text('amount_label').notNull().default('For Verification'),
  publishedDate: text('published_date').notNull(),
  summary: text('summary').notNull(),
  fileReference: text('file_reference').notNull().default('BCN-DOC-2026-001'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  applications: many(applications),
  notifications: many(notifications),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  user: one(users, {
    fields: [applications.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));
