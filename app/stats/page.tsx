'use client';

// Statistics dashboard (Section 6.3).

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import StatsCharts from '@/components/StatsCharts';
import { PublicIncident } from '@/lib/types';

export default function StatsPage() {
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
      <h1 className="text-2xl font-bold text-navy">{tr('statsTitle')}</h1>
      <p className="text-gray-600">{tr('statsIntro')}</p>
      <p className="mt-1 mb-5 inline-block rounded-lg bg-lightblue px-3 py-1 text-sm text-accent">
        📸 {tr('shareHint')}
      </p>

      {loading ? (
        <p className="text-gray-500">{tr('loading')}</p>
      ) : (
        <StatsCharts incidents={incidents} />
      )}
    </div>
  );
}
