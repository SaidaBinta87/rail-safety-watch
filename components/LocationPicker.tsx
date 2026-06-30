'use client';

// Small Leaflet map with a single draggable marker — the manual fallback for
// pinning an incident location when GPS is unavailable or imprecise
// (Section 6.1). Load with `dynamic(..., { ssr: false })`.

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const DOHAZARI: [number, number] = [22.16, 92.07];

// Simple coloured pin so we don't depend on Leaflet's bundled image assets.
const pinIcon = L.divIcon({
  className: '',
  html:
    '<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:#2E5C8A;border:3px solid #fff;transform:rotate(-45deg);box-shadow:0 1px 4px rgba(0,0,0,.4)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
});

function Recenter({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 14));
  }, [lat, lng, map]);
  return null;
}

function ClickToMove({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function LocationPicker({
  lat,
  lng,
  onChange,
}: {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
}) {
  const center: [number, number] = lat != null && lng != null ? [lat, lng] : DOHAZARI;

  return (
    <MapContainer
      center={center}
      zoom={lat != null ? 14 : 11}
      scrollWheelZoom={false}
      className="h-56 w-full rounded-xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickToMove onChange={onChange} />
      {lat != null && lng != null && (
        <>
          <Recenter lat={lat} lng={lng} />
          <Marker
            position={[lat, lng]}
            draggable
            icon={pinIcon}
            eventHandlers={{
              dragend: (e) => {
                const p = e.target.getLatLng();
                onChange(p.lat, p.lng);
              },
            }}
          />
        </>
      )}
    </MapContainer>
  );
}
