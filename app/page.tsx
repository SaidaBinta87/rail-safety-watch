'use client';

// Public heatmap landing page (Section 6.2).

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/components/LanguageProvider';
import { PublicIncident } from '@/lib/types';

const IncidentMap = dynamic(() => import('@/components/IncidentMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[60vh] min-h-[360px] w-full animate-pulse rounded-xl bg-lightblue" />
  ),
});

export default function HomePage() {
  const { tr } = useLanguage();
  const [incidents, setIncidents] = useState<PublicIncident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/incidents')
      .then((r) => r.json())
      .then((d) => setIncidents(d.incidents ?? []))
      .catch(() => setIncidents([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy">{tr('mapTitle')}</h1>
          <p className="text-gray-600">{tr('mapIntro')}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/report" className="btn-primary">
            {tr('reportCta')}
          </Link>
          <Link href="/stats" className="btn-secondary">
            {tr('navStats')}
          </Link>
        </div>
      </div>

      <IncidentMap incidents={incidents} />

      {/* Legend (Section 6.2) */}
      <div className="mt-4 card">
        <h2 className="mb-2 text-sm font-bold text-navy">{tr('legendTitle')}</h2>
        <p className="mb-3 text-xs text-gray-600">{tr('legendHeat')}</p>
        <div className="flex flex-wrap gap-3 text-xs">
          <Legend color="#1E7A46" label={tr('sev_near_miss')} />
          <Legend color="#B8860B" label={tr('sev_minor_injury')} />
          <Legend color="#C0392B" label={tr('sev_serious_injury')} />
          <Legend color="#7B1E12" label={tr('sev_death')} />
        </div>
      </div>

      {!loading && incidents.length === 0 && (
        <p className="mt-4 text-center text-gray-500">{tr('noIncidents')}</p>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-3 w-3 rounded-full ring-1 ring-white"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      {label}
    </span>
  );
}
