'use client';

// Admin moderation queue (Section 6.4). Password-gated via /api/admin (the
// server verifies against ADMIN_PASSWORD and sets a signed httpOnly cookie).
// Mobile-friendly so moderation is a two-tap action from a phone.

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import { AdminIncident, Severity } from '@/lib/types';
import { StringKey } from '@/lib/i18n';

const SEV_LABEL_KEY: Record<Severity, StringKey> = {
  near_miss: 'sev_near_miss',
  minor_injury: 'sev_minor_injury',
  serious_injury: 'sev_serious_injury',
  death: 'sev_death',
};

const DIR_LABEL_KEY: Record<string, StringKey> = {
  to_cox: 'dir_to_cox',
  to_dhaka: 'dir_to_dhaka',
  unknown: 'dir_unknown',
};

export default function AdminPage() {
  const { tr, lang } = useLanguage();
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [incidents, setIncidents] = useState<AdminIncident[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fmt = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', { method: 'GET' });
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setIncidents(data.incidents ?? []);
      setAuthed(true);
    } catch {
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // On mount, see if an existing session cookie already grants access.
  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError(tr('adminWrongPassword'));
      return;
    }
    setPassword('');
    await loadQueue();
  }

  async function handleLogout() {
    await fetch('/api/admin', { method: 'DELETE' });
    setAuthed(false);
    setIncidents([]);
  }

  async function setStatus(id: string, status: 'approved' | 'spam') {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        // Optimistically remove from the pending queue.
        setIncidents((prev) => prev.filter((i) => i.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  // --- Login gate ---
  if (!authed) {
    return (
      <div className="px-4 py-10">
        <form onSubmit={handleLogin} className="card mx-auto max-w-sm">
          <h1 className="mb-4 text-xl font-bold text-navy">{tr('adminTitle')}</h1>
          <label htmlFor="pw" className="field-label">
            {tr('adminPasswordLabel')}
          </label>
          <input
            id="pw"
            type="password"
            className="text-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {loginError && (
            <p role="alert" className="mt-2 text-sm text-alert">
              {loginError}
            </p>
          )}
          <button type="submit" className="btn-primary mt-4 w-full">
            {tr('adminLogin')}
          </button>
        </form>
      </div>
    );
  }

  // --- Queue ---
  return (
    <div className="px-4 py-5">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy">{tr('adminTitle')}</h1>
        <div className="flex gap-2">
          <button onClick={loadQueue} className="btn-secondary px-4 text-sm">
            {tr('adminRefresh')}
          </button>
          <button onClick={handleLogout} className="btn-secondary px-4 text-sm">
            {tr('adminLogout')}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">{tr('loading')}</p>
      ) : incidents.length === 0 ? (
        <p className="rounded-xl bg-lightblue px-4 py-6 text-center text-gray-600">
          {tr('adminNoPending')}
        </p>
      ) : (
        <ul className="space-y-4">
          {incidents.map((i) => (
            <li key={i.id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-navy px-3 py-1 text-sm font-semibold text-white">
                  {tr(SEV_LABEL_KEY[i.severity])}
                </span>
                <span className="text-xs text-gray-500">
                  {tr('adminReportedAt')}: {fmt.format(new Date(i.created_at))}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                <Row label={tr('popupWhen')} value={fmt.format(new Date(i.occurred_at))} />
                <Row
                  label={tr('fieldLocation')}
                  value={
                    i.location_text ||
                    `${i.lat.toFixed(4)}, ${i.lng.toFixed(4)}`
                  }
                />
                {i.train_name && <Row label={tr('popupTrain')} value={i.train_name} />}
                {i.train_direction && (
                  <Row
                    label={tr('popupDirection')}
                    value={tr(DIR_LABEL_KEY[i.train_direction])}
                  />
                )}
                {i.injury_desc && (
                  <Row label={tr('fieldInjuryDesc')} value={i.injury_desc} />
                )}
                {/* Private contact — shown to the moderator only */}
                {i.reporter_contact && (
                  <Row
                    label={`🔒 ${tr('adminContact')}`}
                    value={i.reporter_contact}
                  />
                )}
              </dl>

              {i.photo_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={i.photo_url}
                  alt=""
                  className="mt-3 max-h-48 rounded-lg object-cover ring-1 ring-lightblue"
                />
              )}

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setStatus(i.id, 'approved')}
                  disabled={busyId === i.id}
                  className="flex-1 rounded-xl bg-safe px-4 py-3 font-semibold text-white disabled:opacity-60"
                >
                  ✓ {tr('adminApprove')}
                </button>
                <button
                  onClick={() => setStatus(i.id, 'spam')}
                  disabled={busyId === i.id}
                  className="flex-1 rounded-xl bg-alert px-4 py-3 font-semibold text-white disabled:opacity-60"
                >
                  ✕ {tr('adminSpam')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="font-semibold text-navy">{label}:</dt>
      <dd className="text-gray-700">{value}</dd>
    </div>
  );
}
