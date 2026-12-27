import { BUTWAL_WARDS, REFERENCE_LANDMARKS } from '../data/wards';
import type {
  CivicIssue,
  IssueCategory,
  IssueStatus,
  Language,
  MapFilterCategory,
  QuickActionItem,
  ReportIssueFormErrors,
  ReportIssueFormInput,
  Ward,
} from '../types/civic';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Generates a unique-looking complaint ID in the BTW-XXXX format within the current session.
 */
export function generateComplaintId(existingIds: string[], seedRandom?: () => number): string {
  const existing = new Set(existingIds.map((id) => id.trim().toUpperCase()));
  const rng = seedRandom ?? Math.random;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const numeric = 2000 + Math.floor(rng() * 7900);
    const candidate = `BTW-${numeric}`;
    if (!existing.has(candidate)) {
      return candidate;
    }
  }
  return `BTW-${Date.now().toString().slice(-4)}`;
}

/**
 * Validates required fields for the Report Issue form without silently substituting missing values.
 */
export function validateIssueForm(input: ReportIssueFormInput): ReportIssueFormErrors {
  const errors: ReportIssueFormErrors = {};
  const trimmedTitle = input.title.trim();
  const trimmedLandmark = input.landmark.trim();
  const trimmedDesc = input.description.trim();

  if (!trimmedTitle) {
    errors.title = 'required';
  } else if (trimmedTitle.length < 6) {
    errors.title = 'tooShort';
  }

  if (!Number.isInteger(input.ward) || input.ward < 1 || input.ward > 19) {
    errors.ward = 'invalid';
  }

  if (!trimmedLandmark) {
    errors.landmark = 'required';
  }

  if (!trimmedDesc) {
    errors.description = 'required';
  } else if (trimmedDesc.length < 15) {
    errors.description = 'tooShort';
  }

  return errors;
}

/**
 * Checks whether an issue matches the active map filter group.
 * Secondary categories map cleanly into parent groups so newly submitted issues are always discoverable.
 */
export function matchesMapFilter(category: IssueCategory, filter: MapFilterCategory): boolean {
  if (filter === 'all') return true;
  if (filter === 'waste') return category === 'waste' || category === 'drainage';
  if (filter === 'roads') return category === 'roads' || category === 'streetlights';
  return category === filter;
}

export function filterIssues(
  issues: CivicIssue[],
  filter: MapFilterCategory,
  searchQuery = ''
): CivicIssue[] {
  const q = searchQuery.trim().toLowerCase();
  return issues.filter((issue) => {
    if (!matchesMapFilter(issue.category, filter)) return false;
    if (!q) return true;
    return (
      issue.id.toLowerCase().includes(q) ||
      issue.title.en.toLowerCase().includes(q) ||
      issue.title.ne.toLowerCase().includes(q) ||
      issue.landmark.en.toLowerCase().includes(q) ||
      issue.landmark.ne.toLowerCase().includes(q) ||
      `ward ${issue.ward}`.includes(q) ||
      `${issue.ward}`.includes(q)
    );
  });
}

export function findComplaintById(issues: CivicIssue[], rawId: string): CivicIssue | null {
  const normalized = rawId.trim().toUpperCase();
  if (!normalized) return null;
  return issues.find((issue) => issue.id.toUpperCase() === normalized) ?? null;
}

export function resolveApproximateCoordinates(
  wardNumber: number,
  landmarkText: string,
  offsetIndex: number
): [number, number] {
  const lowerLandmark = landmarkText.trim().toLowerCase();
  const matchedLandmark = REFERENCE_LANDMARKS.find(
    (lm) =>
      lowerLandmark.includes(lm.name.en.toLowerCase()) ||
      lowerLandmark.includes(lm.name.ne.toLowerCase()) ||
      lowerLandmark.includes(lm.id.replace('-', ' '))
  );

  const base: [number, number] = matchedLandmark
    ? matchedLandmark.coordinates
    : (BUTWAL_WARDS.find((w) => w.number === wardNumber)?.approximateCenter ?? [27.7006, 83.4484]);

  // Deterministic tiny offset so multiple demo pins near the same landmark stay clickable
  const angle = ((offsetIndex % 8) / 8) * Math.PI * 2;
  const radius = 0.0011 + (offsetIndex % 3) * 0.0005;
  return [
    Number((base[0] + Math.sin(angle) * radius).toFixed(5)),
    Number((base[1] + Math.cos(angle) * radius).toFixed(5)),
  ];
}

export function createDemoIssue(
  input: ReportIssueFormInput,
  existingIssues: CivicIssue[],
  photoPreviewUrl?: string,
  photoName?: string
): CivicIssue {
  const newId = generateComplaintId(existingIssues.map((i) => i.id));
  const titleClean = input.title.trim();
  const landmarkClean = input.landmark.trim();
  const descClean = input.description.trim();
  const coordinates = resolveApproximateCoordinates(input.ward, landmarkClean, existingIssues.length + 1);

  return {
    id: newId,
    title: { en: titleClean, ne: titleClean },
    category: input.category,
    ward: input.ward,
    landmark: { en: landmarkClean, ne: landmarkClean },
    description: { en: descClean, ne: descClean },
    status: 'pending',
    reportedAt: { en: 'Session demo · Just now', ne: 'सत्र नमुना · भर्खरै' },
    updatedAt: { en: 'Session demo · Just now', ne: 'सत्र नमुना · भर्खरै' },
    latestUpdate: {
      en: 'Saved locally in your current browser session for demonstration only. Not submitted to the municipality.',
      ne: 'यो नमुनाको लागि तपाईंको हालको ब्राउजर सत्रमा मात्र सुरक्षित गरिएको छ। नगरपालिकामा पेश गरिएको छैन।',
    },
    approximateCoordinates: coordinates,
    isApproximateLocation: true,
    isDemoSample: true,
    isUserSubmittedInSession: true,
    photoPreviewUrl,
    photoLabel: photoName
      ? { en: `Local preview: ${photoName}`, ne: `स्थानीय पूर्वदृश्य: ${photoName}` }
      : { en: 'No photo attached (local demo)', ne: 'तस्वीर संलग्न गरिएको छैन (स्थानीय नमुना)' },
    timeline: [
      {
        id: 't-submit',
        date: { en: 'Session Demo · Just now', ne: 'सत्र नमुना · भर्खरै' },
        status: 'pending',
        department: { en: 'Local Demonstration Queue', ne: 'स्थानीय नमुना सूची' },
        note: {
          en: `Issue recorded locally with tracking ID ${newId}. Ready for lookup inside Track My Complaint during this session.`,
          ne: `ट्र्याकिङ आईडी ${newId} सहित स्थानीय रूपमा दर्ता गरियो। यो सत्रभर ट्र्याक गर्न सकिन्छ।`,
        },
      },
    ],
  };
}

export function countIssuesByStatus(issues: CivicIssue[]): Record<IssueStatus, number> {
  const counts: Record<IssueStatus, number> = {
    pending: 0,
    reported: 0,
    under_review: 0,
    in_progress: 0,
    resolved: 0,
  };
  for (const issue of issues) {
    counts[issue.status] += 1;
  }
  return counts;
}

export function validatePhotoFile(file: { type: string; size: number }): 'ok' | 'invalidType' | 'tooLarge' {
  if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
    return 'invalidType';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'tooLarge';
  }
  return 'ok';
}

export interface SearchSuggestionResult {
  issues: CivicIssue[];
  actions: QuickActionItem[];
  wards: Ward[];
}

export function searchDirectory(
  issues: CivicIssue[],
  actions: QuickActionItem[],
  wards: Ward[],
  rawQuery: string,
  lang: Language
): SearchSuggestionResult {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { issues: [], actions: [], wards: [] };
  }

  const matchedIssues = issues
    .filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.title[lang].toLowerCase().includes(q) ||
        item.title.en.toLowerCase().includes(q) ||
        item.landmark[lang].toLowerCase().includes(q) ||
        item.landmark.en.toLowerCase().includes(q)
    )
    .slice(0, 4);

  const matchedActions = actions
    .filter(
      (action) =>
        action.title[lang].toLowerCase().includes(q) ||
        action.title.en.toLowerCase().includes(q) ||
        action.summary[lang].toLowerCase().includes(q)
    )
    .slice(0, 3);

  const matchedWards = wards
    .filter(
      (ward) =>
        `ward ${ward.number}`.includes(q) ||
        ward.label[lang].toLowerCase().includes(q) ||
        ward.areaHint[lang].toLowerCase().includes(q) ||
        ward.areaHint.en.toLowerCase().includes(q)
    )
    .slice(0, 3);

  return { issues: matchedIssues, actions: matchedActions, wards: matchedWards };
}

export function sanitizeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
