// /api/admin
//   POST  — verify the admin password, set a signed httpOnly session cookie.
//   GET   — list pending reports (full rows incl. private contact). Auth-gated.
//   PATCH — set a report's status to 'approved' or 'spam'. Auth-gated.
//
// All auth checks happen server-side. The browser only ever holds the signed
// session cookie — never the raw password or the service-role key.

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import {
  ADMIN_COOKIE,
  SESSION_TTL_SECONDS,
  checkPassword,
  createSessionToken,
  verifySessionToken,
} from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

function isAuthed(req: NextRequest): boolean {
  return verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
}

// POST — log in with the admin password.
export async function POST(req: NextRequest) {
  let body: { password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid body.' }, { status: 400 });
  }

  if (!body.password || !checkPassword(body.password)) {
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}

// GET — list pending reports for the moderator (includes private contact).
export async function GET(req: NextRequest) {
  if (!isAuthed(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from('incidents')
    .select(
      'id, created_at, occurred_at, lat, lng, location_text, train_name, train_direction, severity, injury_desc, photo_url, reporter_contact, status'
    )
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: 'Failed to load queue.' }, { status: 500 });
  }
  return NextResponse.json({ incidents: data ?? [] });
}

// PATCH — set a report's status.
export async function PATCH(req: NextRequest) {
  if (!isAuthed(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: { id?: string; status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid body.' }, { status: 400 });
  }

  const { id, status } = body;
  if (!id || (status !== 'approved' && status !== 'spam')) {
    return NextResponse.json(
      { error: "status must be 'approved' or 'spam' and id is required." },
      { status: 400 }
    );
  }

  const { error } = await supabaseAdmin
    .from('incidents')
    .update({ status })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: 'Update failed.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

// DELETE — log out (clear the session cookie).
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
