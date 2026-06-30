// Shared TypeScript types for Rail Safety Watch.

export type Severity =
  | 'near_miss'
  | 'minor_injury'
  | 'serious_injury'
  | 'death';

export type TrainDirection = 'to_cox' | 'to_dhaka' | 'unknown';

export type IncidentStatus = 'pending' | 'approved' | 'spam';

export const SEVERITIES: Severity[] = [
  'near_miss',
  'minor_injury',
  'serious_injury',
  'death',
];

export const TRAIN_DIRECTIONS: TrainDirection[] = [
  'to_cox',
  'to_dhaka',
  'unknown',
];

/**
 * Public-facing incident shape — mirrors the `incidents_public` view.
 * Never contains reporter_contact, source_ip_hash, or status.
 */
export interface PublicIncident {
  id: string;
  occurred_at: string; // ISO timestamp
  lat: number;
  lng: number;
  location_text: string | null;
  train_name: string | null;
  train_direction: TrainDirection | null;
  severity: Severity;
  injury_desc: string | null;
  photo_url: string | null;
}

/**
 * Full incident row as seen by the admin (service-role) client only.
 * Includes the private reporter_contact.
 */
export interface AdminIncident extends PublicIncident {
  created_at: string;
  reporter_contact: string | null;
  status: IncidentStatus;
}

/** Payload accepted by POST /api/incidents. */
export interface NewIncidentInput {
  occurred_at: string;
  lat: number;
  lng: number;
  severity: Severity;
  location_text?: string | null;
  train_name?: string | null;
  train_direction?: TrainDirection | null;
  injury_desc?: string | null;
  photo_url?: string | null;
  reporter_contact?: string | null;
}

/** Severity weight used by the heat layer (heavier = hotter). */
export const SEVERITY_WEIGHT: Record<Severity, number> = {
  near_miss: 0.4,
  minor_injury: 0.6,
  serious_injury: 0.85,
  death: 1.0,
};

/** Map severity to a palette color (Section 8.1). */
export const SEVERITY_COLOR: Record<Severity, string> = {
  near_miss: '#1E7A46', // safe green
  minor_injury: '#B8860B', // warning amber
  serious_injury: '#C0392B', // alert red
  death: '#7B1E12', // deep red
};
