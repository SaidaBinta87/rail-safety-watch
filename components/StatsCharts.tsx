'use client';

// Statistics visualizations (Section 6.3) built from approved incidents:
//   - headline stat cards
//   - line chart: incidents per week
//   - bar chart: incidents by hour of day
//   - table: top 10 hotspot locations
// All computed client-side from the public incident list (no private data).

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PublicIncident } from '@/lib/types';
import { useLanguage } from '@/components/LanguageProvider';

function startOfWeek(d: Date): Date {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // Monday = 0
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - day);
  return x;
}

function StatCard({
  label,
  value,
  tone = 'navy',
}: {
  label: string;
  value: number | string;
  tone?: 'navy' | 'alert' | 'warning' | 'safe';
}) {
  const toneClass = {
    navy: 'text-navy',
    alert: 'text-alert',
    warning: 'text-warning',
    safe: 'text-safe',
  }[tone];
  return (
    <div className="card text-center">
      <div className={`text-3xl font-extrabold ${toneClass}`}>{value}</div>
      <div className="mt-1 text-sm text-gray-600">{label}</div>
    </div>
  );
}

export default function StatsCharts({
  incidents,
}: {
  incidents: PublicIncident[];
}) {
  const { tr, lang } = useLanguage();

  const stats = useMemo(() => {
    const total = incidents.length;
    const serious = incidents.filter(
      (i) => i.severity === 'serious_injury'
    ).length;
    const deaths = incidents.filter((i) => i.severity === 'death').length;
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const last30 = incidents.filter(
      (i) => new Date(i.occurred_at).getTime() >= cutoff
    ).length;

    // Per-week buckets
    const weekMap = new Map<number, number>();
    for (const i of incidents) {
      const k = startOfWeek(new Date(i.occurred_at)).getTime();
      weekMap.set(k, (weekMap.get(k) ?? 0) + 1);
    }
    const perWeek = Array.from(weekMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([t, count]) => ({
        week: new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
          month: 'short',
          day: 'numeric',
        }).format(new Date(t)),
        count,
      }));

    // By hour of day (0–23)
    const hours = Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}`,
      count: 0,
    }));
    for (const i of incidents) {
      const h = new Date(i.occurred_at).getHours();
      hours[h].count += 1;
    }

    // Top 10 hotspots by location_text (fallback to rounded coords)
    const locMap = new Map<string, number>();
    for (const i of incidents) {
      const key =
        i.location_text?.trim() ||
        `${i.lat.toFixed(3)}, ${i.lng.toFixed(3)}`;
      locMap.set(key, (locMap.get(key) ?? 0) + 1);
    }
    const hotspots = Array.from(locMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([location, count]) => ({ location, count }));

    return { total, serious, deaths, last30, perWeek, hours, hotspots };
  }, [incidents, lang]);

  return (
    <div className="space-y-8">
      {/* Headline stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label={tr('statTotal')} value={stats.total} />
        <StatCard label={tr('statSerious')} value={stats.serious} tone="alert" />
        <StatCard label={tr('statDeaths')} value={stats.deaths} tone="alert" />
        <StatCard label={tr('statLast30')} value={stats.last30} tone="warning" />
      </div>

      {/* Line chart: incidents per week */}
      <section className="card">
        <h2 className="mb-3 text-lg font-bold text-navy">{tr('chartPerWeek')}</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.perWeek} margin={{ left: -20, right: 10, top: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAF1F8" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#2E5C8A"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bar chart: incidents by hour of day */}
      <section className="card">
        <h2 className="mb-3 text-lg font-bold text-navy">{tr('chartByHour')}</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.hours} margin={{ left: -20, right: 10, top: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAF1F8" />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} interval={1} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#C0392B" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Top 10 hotspots */}
      <section className="card">
        <h2 className="mb-3 text-lg font-bold text-navy">{tr('tableHotspots')}</h2>
        {stats.hotspots.length === 0 ? (
          <p className="text-gray-500">{tr('noIncidents')}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-lightblue text-navy">
                <th className="py-2">#</th>
                <th className="py-2">{tr('colLocation')}</th>
                <th className="py-2 text-right">{tr('colCount')}</th>
              </tr>
            </thead>
            <tbody>
              {stats.hotspots.map((h, idx) => (
                <tr key={h.location} className="border-b border-gray-100">
                  <td className="py-2 text-gray-400">{idx + 1}</td>
                  <td className="py-2">{h.location}</td>
                  <td className="py-2 text-right font-semibold text-alert">
                    {h.count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
