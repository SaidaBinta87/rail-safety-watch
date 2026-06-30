// Server-only admin auth helpers.
//
// Auth model (Section 7.2): the browser never holds the raw password or the
// service-role key. On successful password check we issue a short-lived,
// HMAC-signed session token stored in an httpOnly cookie. Every admin request
// re-verifies that signature server-side.

import 'server-only';
import crypto from 'crypto';

export const ADMIN_COOKIE = 'rsw_admin';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function secret(): string {
  // ADMIN_PASSWORD doubles as the HMAC signing secret. Never sent to client.
  return process.env.ADMIN_PASSWORD ?? '';
}

/** Constant-time string comparison to avoid timing attacks. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

/** Verify a submitted password against ADMIN_PASSWORD. */
export function checkPassword(submitted: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(submitted, expected);
}

/** Create a signed session token of the form `<expiry>.<hmac>`. */
export function createSessionToken(): string {
  const expiry = Date.now() + SESSION_TTL_MS;
  const payload = String(expiry);
  const sig = crypto
    .createHmac('sha256', secret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

/** Validate a session token: correct signature and not expired. */
export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const dot = token.indexOf('.');
  if (dot < 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac('sha256', secret())
    .update(payload)
    .digest('hex');
  if (!safeEqual(sig, expected)) return false;
  const expiry = Number(payload);
  if (!Number.isFinite(expiry) || Date.now() > expiry) return false;
  return true;
}

export const SESSION_TTL_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
