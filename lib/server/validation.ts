// Server-only input validation + IP hashing for POST /api/incidents.

import 'server-only';
import crypto from 'crypto';
import {
  NewIncidentInput,
  SEVERITIES,
  Severity,
  TRAIN_DIRECTIONS,
  TrainDirection,
} from '@/lib/types';

// Bangladesh bounding box (a generous rectangle covering the whole country).
const BD_BOUNDS = {
  minLat: 20.5,
  maxLat: 26.7,
  minLng: 88.0,
  maxLng: 92.7,
};

export interface ValidationResult {
  ok: boolean;
  error?: string;
  value?: NewIncidentInput;
}

function clean(input: unknown, max = 500): string | null {
  if (typeof input !== 'string') return null;
  // Strip control chars, collapse whitespace, trim, cap length.
  const stripped = input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
  return stripped.length ? stripped : null;
}

/** Validate and normalise a raw POST body into a NewIncidentInput. */
export function validateIncident(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body.' };
  }
  const b = body as Record<string, unknown>;

  // --- occurred_at: required, valid date, not in the future ---
  const occurredRaw = b.occurred_at;
  if (typeof occurredRaw !== 'string') {
    return { ok: false, error: 'occurred_at is required.' };
  }
  const occurred = new Date(occurredRaw);
  if (Number.isNaN(occurred.getTime())) {
    return { ok: false, error: 'occurred_at is not a valid date.' };
  }
  // Allow small clock skew (2 minutes) but reject clear future dates.
  if (occurred.getTime() > Date.now() + 2 * 60 * 1000) {
    return { ok: false, error: 'occurred_at cannot be in the future.' };
  }

  // --- lat / lng: required, numeric, inside Bangladesh ---
  const lat = Number(b.lat);
  const lng = Number(b.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { ok: false, error: 'lat and lng are required numbers.' };
  }
  if (
    lat < BD_BOUNDS.minLat ||
    lat > BD_BOUNDS.maxLat ||
    lng < BD_BOUNDS.minLng ||
    lng > BD_BOUNDS.maxLng
  ) {
    return { ok: false, error: 'Coordinates are outside Bangladesh.' };
  }

  // --- severity: required, one of four enum values ---
  const severity = b.severity;
  if (
    typeof severity !== 'string' ||
    !SEVERITIES.includes(severity as Severity)
  ) {
    return { ok: false, error: 'severity must be one of the four values.' };
  }

  // --- direction: optional enum ---
  let direction: TrainDirection | null = null;
  if (typeof b.train_direction === 'string' && b.train_direction.length) {
    if (!TRAIN_DIRECTIONS.includes(b.train_direction as TrainDirection)) {
      return { ok: false, error: 'Invalid train_direction.' };
    }
    direction = b.train_direction as TrainDirection;
  }

  // --- optional free-text (cleaned / escaped) ---
  const value: NewIncidentInput = {
    occurred_at: occurred.toISOString(),
    lat,
    lng,
    severity: severity as Severity,
    location_text: clean(b.location_text, 200),
    train_name: clean(b.train_name, 120),
    train_direction: direction,
    injury_desc: clean(b.injury_desc, 500),
    photo_url: clean(b.photo_url, 1000),
    reporter_contact: clean(b.reporter_contact, 200),
  };

  // Only allow photo URLs from our own Supabase storage host.
  if (
    value.photo_url &&
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(value.photo_url)
  ) {
    value.photo_url = null;
  }

  return { ok: true, value };
}

/** Hash a client IP with a server-side salt (for rate-limit / abuse only). */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? 'rsw-default-salt';
  return crypto.createHmac('sha256', salt).update(ip).digest('hex');
}

/** Best-effort client IP extraction from proxy headers (Vercel / standard). */
export function clientIp(headers: Headers): string {
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return headers.get('x-real-ip') ?? '0.0.0.0';
}

export const RATE_LIMIT_MAX = 5; // submissions per IP
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // per hour
