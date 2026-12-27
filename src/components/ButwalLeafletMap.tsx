import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BUTWAL_MAP_CENTER, REFERENCE_LANDMARKS } from '../data/wards';
import type { CivicIssue, IssueStatus, Language } from '../types/civic';

interface ButwalLeafletMapProps {
  issues: CivicIssue[];
  selectedIssueId: string | null;
  lang: Language;
  onSelectIssue: (issue: CivicIssue) => void;
  onTileFailure: () => void;
}

const PIN_COLORS: Record<IssueStatus, { fill: string; stroke: string }> = {
  pending: { fill: '#B91C1C', stroke: '#7F1D1D' },
  reported: { fill: '#B91C1C', stroke: '#7F1D1D' },
  under_review: { fill: '#1D4ED8', stroke: '#1E3A8A' },
  in_progress: { fill: '#B45309', stroke: '#78350F' },
  resolved: { fill: '#047857', stroke: '#064E3B' },
};

function createPinIcon(status: IssueStatus, isSelected: boolean): L.DivIcon {
  const { fill, stroke } = PIN_COLORS[status];
  const size = isSelected ? 34 : 26;
  const ring = isSelected ? '0 0 0 4px rgba(15, 30, 51, 0.25)' : '0 2px 6px rgba(15, 23, 42, 0.28)';

  return L.divIcon({
    className: 'butwal-issue-pin',
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid #ffffff;box-shadow:${ring};transition:transform 150ms ease;"><span style="width:${isSelected ? 10 : 8}px;height:${isSelected ? 10 : 8}px;border-radius:9999px;background:#ffffff;border:1px solid ${stroke};"></span></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

export default function ButwalLeafletMap({
  issues,
  selectedIssueId,
  lang,
  onSelectIssue,
  onTileFailure,
}: ButwalLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const landmarksLayerRef = useRef<L.LayerGroup | null>(null);
  const tileErrorsRef = useRef(0);
  const tilesLoadedRef = useRef(0);
  const onSelectRef = useRef(onSelectIssue);
  const onTileFailureRef = useRef(onTileFailure);

  onSelectRef.current = onSelectIssue;
  onTileFailureRef.current = onTileFailure;

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const landmarkBounds = L.latLngBounds(REFERENCE_LANDMARKS.map((lm) => lm.coordinates));
    const map = L.map(el, {
      center: BUTWAL_MAP_CENTER,
      zoom: 13,
      minZoom: 11,
      maxZoom: 18,
      scrollWheelZoom: false,
      zoomControl: true,
    });
    map.fitBounds(landmarkBounds, { padding: [36, 48], maxZoom: 14 });

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    });

    tileLayer.on('tileload', () => {
      tilesLoadedRef.current += 1;
    });

    tileLayer.on('tileerror', () => {
      tileErrorsRef.current += 1;
      if (tileErrorsRef.current >= 4 && tilesLoadedRef.current === 0) {
        onTileFailureRef.current();
      }
    });

    tileLayer.addTo(map);

    landmarksLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Fallback check if tiles never resolve on restricted/offline connections
    const offlineTimer = window.setTimeout(() => {
      if (tilesLoadedRef.current === 0 && tileErrorsRef.current > 0) {
        onTileFailureRef.current();
      }
    }, 5500);

    return () => {
      window.clearTimeout(offlineTimer);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      landmarksLayerRef.current = null;
    };
  }, []);

  // Render reference landmark labels
  useEffect(() => {
    const layer = landmarksLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const lm of REFERENCE_LANDMARKS) {
      const labelIcon = L.divIcon({
        className: '',
        html: `<div class="butwal-landmark-label">${lm.name[lang]}</div>`,
        iconSize: [0, 0],
        iconAnchor: [-16, 10],
      });

      L.marker(lm.coordinates, {
        icon: labelIcon,
        interactive: false,
        keyboard: false,
        zIndexOffset: -100,
      }).addTo(layer);
      L.circleMarker(lm.coordinates, {
        radius: 3.5,
        color: '#0F1E33',
        weight: 1.5,
        fillColor: '#FFFFFF',
        fillOpacity: 1,
        interactive: false,
      }).addTo(layer);
    }
  }, [lang]);

  // Render issue markers safely (no raw HTML injection of user-provided strings)
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    for (const issue of issues) {
      const isSelected = issue.id === selectedIssueId;
      const marker = L.marker(issue.approximateCoordinates, {
        icon: createPinIcon(issue.status, isSelected),
        title: `${issue.id}: ${issue.title[lang]}`,
        alt: `${issue.id}: ${issue.title[lang]}`,
        zIndexOffset: isSelected ? 600 : 300,
      });

      const tooltipContent = document.createElement('div');
      tooltipContent.style.fontSize = '12px';
      tooltipContent.style.lineHeight = '1.35';
      const strong = document.createElement('strong');
      strong.textContent = issue.id;
      const sep = document.createTextNode(` · ${issue.landmark[lang]}`);
      tooltipContent.appendChild(strong);
      tooltipContent.appendChild(sep);

      marker.bindTooltip(tooltipContent, { direction: 'top', offset: [0, -14] });
      marker.on('click', () => {
        onSelectRef.current(issue);
      });
      marker.addTo(layer);
    }
  }, [issues, selectedIssueId, lang]);

  // Gently pan to selected issue only after user changes selection (preserve initial fitBounds)
  const hasMountedPanRef = useRef(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedIssueId) return;
    if (!hasMountedPanRef.current) {
      hasMountedPanRef.current = true;
      return;
    }
    const target = issues.find((i) => i.id === selectedIssueId);
    if (!target) return;
    map.panTo(target.approximateCoordinates, { animate: true, duration: 0.35 });
  }, [selectedIssueId, issues]);

  return (
    <div
      ref={containerRef}
      data-testid="leaflet-map-container"
      className="w-full h-[380px] sm:h-[440px] lg:h-[480px] bg-[#E8EEF5]"
      aria-label="Interactive civic issue map preview for Butwal"
    />
  );
}
