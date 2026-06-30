'use client';

// Public incident map (Section 6.2): full-width Leaflet map centered on the
// Dohazari area, reading approved incidents. Defaults to a heat layer weighted
// by severity; toggles to individual markers with privacy-safe popups.
//
// Must be loaded with `dynamic(..., { ssr: false })` because Leaflet needs the
// browser `window`.

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import {
  PublicIncident,
  SEVERITY_COLOR,
  SEVERITY_WEIGHT,
  Severity,
} from '@/lib/types';
import { useLanguage } from '@/components/LanguageProvider';
import { StringKey } from '@/lib/i18n';

// Dohazari area (Chattogram), the documented hotspot.
const DOHAZARI: [number, number] = [22.16, 92.07];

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

// Heat layer child — imperatively manages a leaflet.heat layer.
function HeatLayer({ incidents }: { incidents: PublicIncident[] }) {
  const map = useMap();
  const layerRef = useRef<L.Layer | null>(null);

  useEffect(() => {
    const points = incidents.map(
      (i) =>
        [i.lat, i.lng, SEVERITY_WEIGHT[i.severity] ?? 0.5] as [
          number,
          number,
          number
        ]
    );
    const heat = L.heatLayer(points, {
      radius: 25,
      blur: 18,
      maxZoom: 17,
      gradient: {
        0.2: '#1E7A46',
        0.4: '#B8860B',
        0.7: '#C0392B',
        1.0: '#7B1E12',
      },
    });
    heat.addTo(map);
    layerRef.current = heat;
    return () => {
      if (layerRef.current) map.removeLayer(layerRef.current);
    };
  }, [incidents, map]);

  return null;
}

// Fit the map to the incidents (or stay on Dohazari if none).
function FitBounds({ incidents }: { incidents: PublicIncident[] }) {
  const map = useMap();
  useEffect(() => {
    if (incidents.length === 0) return;
    const bounds = L.latLngBounds(incidents.map((i) => [i.lat, i.lng]));
    map.fitBounds(bounds.pad(0.2), { maxZoom: 13 });
  }, [incidents, map]);
  return null;
}

export default function IncidentMap({
  incidents,
}: {
  incidents: PublicIncident[];
}) {
  const { tr, lang } = useLanguage();
  const [mode, setMode] = useState<'heat' | 'markers'>('heat');

  const formatWhen = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    [lang]
  );

  return (
    <div className="relative">
      {/* View toggle (Section 6.2) */}
      <div className="absolute right-3 top-3 z-[500] flex overflow-hidden rounded-lg border border-lightblue bg-white shadow">
        <button
          type="button"
          onClick={() => setMode('heat')}
          aria-pressed={mode === 'heat'}
          className={`px-3 py-2 text-sm font-semibold ${
            mode === 'heat' ? 'bg-accent text-white' : 'text-navy'
          }`}
        >
          {tr('viewHeat')}
        </button>
        <button
          type="button"
          onClick={() => setMode('markers')}
          aria-pressed={mode === 'markers'}
          className={`px-3 py-2 text-sm font-semibold ${
            mode === 'markers' ? 'bg-accent text-white' : 'text-navy'
          }`}
        >
          {tr('viewMarkers')}
        </button>
      </div>

      <MapContainer
        center={DOHAZARI}
        zoom={11}
        scrollWheelZoom
        className="h-[60vh] min-h-[360px] w-full rounded-xl"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds incidents={incidents} />

        {mode === 'heat' && incidents.length > 0 && (
          <HeatLayer incidents={incidents} />
        )}

        {mode === 'markers' &&
          incidents.map((i) => (
            <CircleMarker
              key={i.id}
              center={[i.lat, i.lng]}
              radius={8}
              pathOptions={{
                color: '#ffffff',
                weight: 1.5,
                fillColor: SEVERITY_COLOR[i.severity],
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                {/* Privacy: never any reporter info */}
                <div className="space-y-1 text-sm">
                  <div>
                    <strong>{tr('popupSeverity')}:</strong>{' '}
                    {tr(SEV_LABEL_KEY[i.severity])}
                  </div>
                  <div>
                    <strong>{tr('popupWhen')}:</strong>{' '}
                    {formatWhen.format(new Date(i.occurred_at))}
                  </div>
                  {i.train_name && (
                    <div>
                      <strong>{tr('popupTrain')}:</strong> {i.train_name}
                    </div>
                  )}
                  {i.train_direction && (
                    <div>
                      <strong>{tr('popupDirection')}:</strong>{' '}
                      {tr(DIR_LABEL_KEY[i.train_direction])}
                    </div>
                  )}
                  {i.location_text && <div>{i.location_text}</div>}
                </div>
              </Popup>
            </CircleMarker>
          ))}
      </MapContainer>
    </div>
  );
}
