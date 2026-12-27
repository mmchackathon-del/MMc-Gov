import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BUTWAL_MAP_CENTER, REFERENCE_LANDMARKS } from '../data/wards';
import type {
  CivicIssue,
  DevelopmentProject,
  IssueStatus,
  Language,
  MapLocation,
} from '../types/civic';

export interface ExploreSelection {
  kind: 'issue' | 'location' | 'project';
  id: string;
}

interface ExploreLeafletMapProps {
  issues: CivicIssue[];
  locations: MapLocation[];
  projects: DevelopmentProject[];
  selected: ExploreSelection | null;
  lang: Language;
  onSelect: (sel: ExploreSelection) => void;
  onTileFailure: () => void;
}

const ISSUE_PIN_COLOR: Record<IssueStatus, string> = {
  pending: '#B91C1C',
  reported: '#B91C1C',
  under_review: '#1D4ED8',
  in_progress: '#B45309',
  resolved: '#047857',
};

function makeCirclePin(color: string, isSelected: boolean, square = false): L.DivIcon {
  const size = isSelected ? 32 : 24;
  const radius = square ? '6px' : '9999px';
  const ring = isSelected ? '0 0 0 4px rgba(15, 30, 51, 0.25)' : '0 2px 6px rgba(15, 23, 42, 0.28)';
  return L.divIcon({
    className: 'butwal-issue-pin',
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:${radius};background:${color};border:2.5px solid #fff;box-shadow:${ring};"><span style="width:${isSelected ? 10 : 7}px;height:${isSelected ? 10 : 7}px;border-radius:${radius};background:#fff;"></span></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function makeLayerColor(layer: MapLocation['layer']): string {
  switch (layer) {
    case 'municipal_offices':
    case 'ward_offices':
      return '#0F1E33';
    case 'hospitals':
    case 'emergency':
      return '#BE123C';
    case 'schools':
      return '#1D4ED8';
    case 'parks':
      return '#047857';
    case 'waste_sites':
      return '#78350F';
    case 'facilities':
      return '#475569';
  }
}

export default function ExploreLeafletMap({
  issues,
  locations,
  projects,
  selected,
  lang,
  onSelect,
  onTileFailure,
}: ExploreLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const landmarksLayerRef = useRef<L.LayerGroup | null>(null);
  const tileErrorsRef = useRef(0);
  const tilesLoadedRef = useRef(0);
  const onSelectRef = useRef(onSelect);
  const onTileFailRef = useRef(onTileFailure);

  onSelectRef.current = onSelect;
  onTileFailRef.current = onTileFailure;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const bounds = L.latLngBounds(REFERENCE_LANDMARKS.map((lm) => lm.coordinates));
    const map = L.map(el, {
      center: BUTWAL_MAP_CENTER,
      zoom: 13,
      minZoom: 11,
      maxZoom: 18,
      scrollWheelZoom: true,
      zoomControl: true,
    });
    map.fitBounds(bounds, { padding: [44, 56], maxZoom: 14 });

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
        onTileFailRef.current();
      }
    });
    tileLayer.addTo(map);

    landmarksLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const offlineTimer = window.setTimeout(() => {
      if (tilesLoadedRef.current === 0 && tileErrorsRef.current > 0) {
        onTileFailRef.current();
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

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const loc of locations) {
      const isSel = selected?.kind === 'location' && selected.id === loc.id;
      const m = L.marker(loc.coordinates, {
        icon: makeCirclePin(makeLayerColor(loc.layer), isSel, true),
        title: loc.title[lang],
        alt: loc.title[lang],
        zIndexOffset: isSel ? 500 : 120,
      });
      const tip = document.createElement('div');
      tip.textContent = loc.title[lang];
      tip.style.fontSize = '12px';
      tip.style.fontWeight = '600';
      m.bindTooltip(tip, { direction: 'top', offset: [0, -12] });
      m.on('click', () => onSelectRef.current({ kind: 'location', id: loc.id }));
      m.addTo(layer);
    }

    for (const proj of projects) {
      if (!proj.approximateCoordinates) continue;
      const isSel = selected?.kind === 'project' && selected.id === proj.id;
      const m = L.marker(proj.approximateCoordinates, {
        icon: makeCirclePin('#4338CA', isSel, true),
        title: proj.name[lang],
        alt: proj.name[lang],
        zIndexOffset: isSel ? 550 : 200,
      });
      const tip = document.createElement('div');
      tip.textContent = `${proj.id} · ${proj.name[lang]}`;
      tip.style.fontSize = '12px';
      tip.style.fontWeight = '600';
      m.bindTooltip(tip, { direction: 'top', offset: [0, -12] });
      m.on('click', () => onSelectRef.current({ kind: 'project', id: proj.id }));
      m.addTo(layer);
    }

    for (const issue of issues) {
      const isSel = selected?.kind === 'issue' && selected.id === issue.id;
      const m = L.marker(issue.approximateCoordinates, {
        icon: makeCirclePin(ISSUE_PIN_COLOR[issue.status], isSel, false),
        title: `${issue.id}: ${issue.title[lang]}`,
        alt: `${issue.id}: ${issue.title[lang]}`,
        zIndexOffset: isSel ? 650 : 320,
      });
      const tip = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = issue.id;
      tip.appendChild(strong);
      tip.appendChild(document.createTextNode(` · ${issue.landmark[lang]}`));
      tip.style.fontSize = '12px';
      m.bindTooltip(tip, { direction: 'top', offset: [0, -12] });
      m.on('click', () => onSelectRef.current({ kind: 'issue', id: issue.id }));
      m.addTo(layer);
    }
  }, [issues, locations, projects, selected, lang]);

  return (
    <div
      ref={containerRef}
      data-testid="explore-leaflet-map"
      className="w-full h-[460px] lg:h-[580px] bg-[#E8EEF5]"
      aria-label="Full interactive Explore map of Butwal"
    />
  );
}
