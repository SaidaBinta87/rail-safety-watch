// /api/incidents
//   GET  — list approved incidents (reads the column-safe public view).
//   POST — submit a new report (validated, rate-limited, status forced 'pending').
//
// Both run on the server. POST uses the service-role client so it can write the
// hashed source IP, but it ALWAYS forces status = 'pending' and never returns
// private columns.

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import {
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  clientIp,
  hashIp,
  validateIncident,
} from '@/lib/server/validation';

export const dynamic = 'force-dynamic';

// GET — public read of approved incidents via incidents_public view.
export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('incidents_public')
    .select(
      'id, occurred_at, lat, lng, location_text, train_name, train_direction, severity, injury_desc, photo_url'
    )
    .order('occurred_at', { ascending: false })
    .limit(5000);

  if (error) {
    return NextResponse.json({ error: 'Failed to load incidents.' }, { status: 500 });
  }
  return NextResponse.json({ incidents: data ?? [] });
}

// POST — submit a new report.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const result = validateIncident(body);
  if (!result.ok || !result.value) {
    return NextResponse.json({ error: result.error ?? 'Invalid input.' }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(req.headers));

  // Rate-limit: max RATE_LIMIT_MAX submissions per IP within the window.
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
  const { count, error: countError } = await supabaseAdmin
    .from('incidents')
    .select('id', { count: 'exact', head: true })
    .eq('source_ip_hash', ipHash)
    .gte('created_at', windowStart);

  if (countError) {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
  if ((count ?? 0) >= RATE_LIMIT_MAX) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please try again later.' },
      { status: 429 }
    );
  }

  const v = result.value;
  const { error: insertError } = await supabaseAdmin.from('incidents').insert({
    occurred_at: v.occurred_at,
    lat: v.lat,
    lng: v.lng,
    severity: v.severity,
    location_text: v.location_text,
    train_name: v.train_name,
    train_direction: v.train_direction,
    injury_desc: v.injury_desc,
    photo_url: v.photo_url,
    reporter_contact: v.reporter_contact,
    source_ip_hash: ipHash,
    status: 'pending', // forced server-side, never trust the client
  });

  if (insertError) {
    return NextResponse.json({ error: 'Failed to save report.' }, { status: 500 });
  }

  // Return nothing private — just a success acknowledgement.
  return NextResponse.json({ ok: true }, { status: 201 });
}
