import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface CoordinatePickerMapProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
}

const BUTWAL_CENTER: [number, number] = [27.7006, 83.4484];

export function CoordinatePickerMap({
  latitude,
  longitude,
  onChange,
}: CoordinatePickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: latitude && longitude ? [latitude, longitude] : BUTWAL_CENTER,
      zoom: 13,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));
      if (lat >= 27.55 && lat <= 27.85 && lng >= 83.3 && lng <= 83.6) {
        onChangeRef.current(lat, lng);
      }
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (latitude !== null && longitude !== null) {
      if (!markerRef.current) {
        markerRef.current = L.circleMarker([latitude, longitude], {
          radius: 8,
          fillColor: '#0F1E33',
          color: '#FFFFFF',
          weight: 2,
          fillOpacity: 0.95,
        }).addTo(map);
      } else {
        markerRef.current.setLatLng([latitude, longitude]);
      }
    } else if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
  }, [latitude, longitude]);

  return (
    <div
      ref={containerRef}
      data-testid="coordinate-picker-map"
      className="w-full h-56 rounded-lg border border-[#CBD5E1] overflow-hidden bg-[#E2E8F0] z-0"
    />
  );
}
