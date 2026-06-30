'use client';

// The submission form (Section 6.1). One screen, large touch targets, no login.
// Auto-captures GPS on load with a manual map-pin fallback, defaults the time to
// now (editable), severity as four big buttons, optional extras, one big submit.

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import imageCompression from 'browser-image-compression';
import { useLanguage } from '@/components/LanguageProvider';
import SeverityButtons from '@/components/SeverityButtons';
import { supabase, INCIDENT_PHOTOS_BUCKET } from '@/lib/supabase';
import { Severity, TRAIN_DIRECTIONS, TrainDirection } from '@/lib/types';

// Leaflet picker must be client-only.
const LocationPicker = dynamic(() => import('@/components/LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-56 w-full animate-pulse rounded-xl bg-lightblue" />
  ),
});

// Build a value for <input type="datetime-local"> from a Date (local time).
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

type GpsState = 'idle' | 'locating' | 'ok' | 'denied';

export default function ReportForm() {
  const { tr } = useLanguage();

  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gps, setGps] = useState<GpsState>('idle');
  const [showPicker, setShowPicker] = useState(false);

  const [occurredAt, setOccurredAt] = useState<string>(toLocalInput(new Date()));
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [trainName, setTrainName] = useState('');
  const [direction, setDirection] = useState<TrainDirection | ''>('');
  const [locationText, setLocationText] = useState('');
  const [injuryDesc, setInjuryDesc] = useState('');
  const [contact, setContact] = useState('');

  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const errorRef = useRef<HTMLDivElement | null>(null);

  // Auto-capture GPS on load (Section 6.1).
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setGps('denied');
      setShowPicker(true);
      return;
    }
    setGps('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGps('ok');
      },
      () => {
        setGps('denied');
        setShowPicker(true);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  function resetForm() {
    setSeverity(null);
    setTrainName('');
    setDirection('');
    setLocationText('');
    setInjuryDesc('');
    setContact('');
    setPhotoUrl(null);
    setOccurredAt(toLocalInput(new Date()));
    setError(null);
    setDone(false);
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoUploading(true);
    setError(null);
    try {
      // Client-side compression (max ~1280px, ~0.7 quality) for free-tier limits.
      const compressed = await imageCompression(file, {
        maxWidthOrHeight: 1280,
        initialQuality: 0.7,
        maxSizeMB: 0.8,
        useWebWorker: true,
      });
      const ext = 'jpg';
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(INCIDENT_PHOTOS_BUCKET)
        .upload(name, compressed, { contentType: 'image/jpeg', upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage
        .from(INCIDENT_PHOTOS_BUCKET)
        .getPublicUrl(name);
      setPhotoUrl(data.publicUrl);
    } catch {
      setError(tr('errSubmitFailed'));
      setPhotoUrl(null);
    } finally {
      setPhotoUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!severity) {
      setError(tr('errSeverityRequired'));
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (lat == null || lng == null) {
      setError(tr('errLocationRequired'));
      setShowPicker(true);
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occurred_at: new Date(occurredAt).toISOString(),
          lat,
          lng,
          severity,
          train_name: trainName || null,
          train_direction: direction || null,
          location_text: locationText || null,
          injury_desc: injuryDesc || null,
          reporter_contact: contact || null,
          photo_url: photoUrl,
        }),
      });
      if (res.status === 429) {
        setError(tr('errRateLimited'));
        return;
      }
      if (!res.ok) {
        setError(tr('errSubmitFailed'));
        return;
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError(tr('errSubmitFailed'));
    } finally {
      setSubmitting(false);
    }
  }

  // Calm confirmation screen (Section 6.1).
  if (done) {
    return (
      <div className="px-4 py-10">
        <div className="card mx-auto max-w-md text-center">
          <div className="mb-3 text-5xl" aria-hidden>
            ✅
          </div>
          <h1 className="text-2xl font-bold text-safe">{tr('thankYouTitle')}</h1>
          <p className="mt-2 text-gray-700">{tr('thankYouBody')}</p>
          <div className="mt-6 flex flex-col gap-3">
            <button type="button" className="btn-primary" onClick={resetForm}>
              {tr('reportAnother')}
            </button>
            <Link href="/" className="btn-secondary">
              {tr('viewMap')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const gpsMessage =
    gps === 'ok'
      ? tr('gpsAuto')
      : gps === 'locating'
        ? tr('gpsWaiting')
        : gps === 'denied'
          ? tr('gpsDenied')
          : '';

  return (
    <form onSubmit={handleSubmit} className="px-4 pb-28 pt-4">
      <h1 className="text-2xl font-bold text-navy">{tr('reportTitle')}</h1>
      <p className="mt-1 text-gray-600">{tr('reportIntro')}</p>

      {error && (
        <div
          ref={errorRef}
          role="alert"
          className="mt-4 rounded-xl border-l-4 border-alert bg-red-50 px-4 py-3 text-alert"
        >
          {error}
        </div>
      )}

      {/* Location */}
      <section className="mt-6">
        <span className="field-label">{tr('fieldLocation')}</span>
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            gps === 'ok'
              ? 'bg-green-50 text-safe'
              : gps === 'denied'
                ? 'bg-amber-50 text-warning'
                : 'bg-lightblue text-navy'
          }`}
        >
          {gpsMessage}
          {gps === 'ok' && lat != null && lng != null && (
            <span className="ml-1 font-mono text-xs text-gray-500">
              ({lat.toFixed(4)}, {lng.toFixed(4)})
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowPicker((s) => !s)}
          className="mt-2 text-sm font-semibold text-accent underline"
        >
          {tr('pinManually')}
        </button>

        {showPicker && (
          <div className="mt-2">
            <p className="mb-1 text-xs text-gray-500">{tr('pinHint')}</p>
            <LocationPicker
              lat={lat}
              lng={lng}
              onChange={(la, ln) => {
                setLat(la);
                setLng(ln);
              }}
            />
          </div>
        )}

        <input
          type="text"
          className="text-input mt-3"
          placeholder={tr('locationTextPlaceholder')}
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          aria-label={tr('fieldLocation')}
        />
      </section>

      {/* When */}
      <section className="mt-6">
        <label htmlFor="occurred" className="field-label">
          {tr('fieldWhen')}
        </label>
        <input
          id="occurred"
          type="datetime-local"
          className="text-input"
          value={occurredAt}
          max={toLocalInput(new Date())}
          onChange={(e) => setOccurredAt(e.target.value)}
        />
      </section>

      {/* Severity */}
      <section className="mt-6">
        <span className="field-label">{tr('fieldSeverity')}</span>
        <SeverityButtons value={severity} onChange={setSeverity} />
      </section>

      {/* Optional train name */}
      <section className="mt-6">
        <label htmlFor="train" className="field-label">
          {tr('fieldTrainName')}
        </label>
        <input
          id="train"
          type="text"
          className="text-input"
          value={trainName}
          onChange={(e) => setTrainName(e.target.value)}
        />
      </section>

      {/* Optional direction */}
      <section className="mt-6">
        <label htmlFor="dir" className="field-label">
          {tr('fieldDirection')}
        </label>
        <select
          id="dir"
          className="text-input"
          value={direction}
          onChange={(e) => setDirection(e.target.value as TrainDirection | '')}
        >
          <option value="">—</option>
          {TRAIN_DIRECTIONS.map((d) => (
            <option key={d} value={d}>
              {tr(
                d === 'to_cox'
                  ? 'dir_to_cox'
                  : d === 'to_dhaka'
                    ? 'dir_to_dhaka'
                    : 'dir_unknown'
              )}
            </option>
          ))}
        </select>
      </section>

      {/* Optional injury description */}
      <section className="mt-6">
        <label htmlFor="injury" className="field-label">
          {tr('fieldInjuryDesc')}
        </label>
        <textarea
          id="injury"
          rows={2}
          className="text-input"
          value={injuryDesc}
          onChange={(e) => setInjuryDesc(e.target.value)}
        />
      </section>

      {/* Optional photo */}
      <section className="mt-6">
        <label htmlFor="photo" className="field-label">
          {tr('fieldPhoto')}
        </label>
        <input
          id="photo"
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhoto}
          className="block w-full text-sm"
        />
        {photoUploading && (
          <p className="mt-1 text-sm text-gray-500">{tr('submitting')}</p>
        )}
        {photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt=""
            className="mt-2 h-24 w-24 rounded-lg object-cover ring-1 ring-lightblue"
          />
        )}
      </section>

      {/* Optional contact (private) */}
      <section className="mt-6">
        <label htmlFor="contact" className="field-label">
          {tr('fieldContact')}
        </label>
        <input
          id="contact"
          type="text"
          className="text-input"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          aria-describedby="contact-note"
        />
        <p id="contact-note" className="mt-1 text-xs font-medium text-alert">
          🔒 {tr('contactPrivate')}
        </p>
      </section>

      {/* Sticky submit (Section 8.3) */}
      <div className="fixed inset-x-0 bottom-0 z-[900] border-t border-lightblue bg-white/95 p-3 backdrop-blur">
        <div className="mx-auto max-w-5xl">
          <button
            type="submit"
            disabled={submitting || photoUploading}
            className="btn-primary w-full text-lg"
          >
            {submitting ? tr('submitting') : tr('submit')}
          </button>
        </div>
      </div>
    </form>
  );
}
