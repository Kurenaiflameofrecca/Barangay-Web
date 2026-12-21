import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthUserRecord {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  purok: string;
  phone: string;
  address: string;
  role: string;
  verificationStatus: string;
}

export interface AuthRequest extends Request {
  firebaseUser?: DecodedIdToken;
  appUser?: AuthUserRecord;
}

function getConfiguredAdminEmails(): Set<string> {
  const envRaw = process.env['ADMIN_EMAILS'] || '';
  const list = envRaw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return new Set(list);
}

export async function upsertAppUser(decoded: DecodedIdToken): Promise<AuthUserRecord> {
  const uid = decoded.uid;
  const email = (decoded.email ?? '').trim().toLowerCase();
  const displayName = decoded.name?.trim() || email.split('@')[0] || 'Resident User';

  const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
  const adminEmails = getConfiguredAdminEmails();
  const allUsersCount = existing.length === 0 ? await db.select({ id: users.id }).from(users).limit(1) : [1];
  const shouldBeAdmin =
    (email !== '' && adminEmails.has(email)) ||
    (existing.length === 0 && allUsersCount.length === 0);

  if (existing.length > 0) {
    const current = existing[0];
    const nextRole = adminEmails.has(email) ? 'admin' : current.role;
    if (current.email !== email || current.role !== nextRole) {
      const updated = await db
        .update(users)
        .set({ email, role: nextRole, updatedAt: new Date() })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }
    return current;
  }

  const inserted = await db
    .insert(users)
    .values({
      uid,
      email,
      fullName: displayName,
      role: shouldBeAdmin ? 'admin' : 'resident',
      verificationStatus: shouldBeAdmin ? 'Verified' : 'Pending',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        updatedAt: new Date(),
      },
    })
    .returning();

  return inserted[0];
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    req.appUser = await upsertAppUser(decoded);
  } catch (err) {
    console.warn('Optional auth token ignored:', err instanceof Error ? err.message : 'invalid');
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Empty token.' });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    req.appUser = await upsertAppUser(decoded);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Invalid or expired sign-in session. Please sign in again.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.appUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.appUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
};
