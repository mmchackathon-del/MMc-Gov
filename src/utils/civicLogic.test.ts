import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_QUICK_ACTIONS } from '../data/demoData';
import { BUTWAL_WARDS } from '../data/wards';
import type { CivicIssue } from '../types/civic';
import {
  countIssuesByStatus,
  createDemoIssue,
  filterIssues,
  findComplaintById,
  generateComplaintId,
  sanitizeExternalUrl,
  searchDirectory,
  validateIssueForm,
  validatePhotoFile,
} from './civicLogic';

const TEST_ISSUES: CivicIssue[] = [
  {
    id: 'BTW-1042',
    title: { en: 'Drainage overflow near inner lane', ne: 'ढल निकास अवरुद्ध' },
    category: 'waste',
    ward: 4,
    landmark: { en: 'Near Traffic Chowk', ne: 'ट्राफिक चोक नजिक' },
    description: { en: 'Surface drain obstructed after rain.', ne: 'वर्षापछि ढल बन्द।' },
    status: 'in_progress',
    reportedAt: { en: 'Test', ne: 'परीक्षण' },
    updatedAt: { en: 'Test', ne: 'परीक्षण' },
    latestUpdate: { en: 'Crew assigned.', ne: 'टोली खटाइयो।' },
    approximateCoordinates: [27.7031, 83.4614],
    isApproximateLocation: true,
    isDemoSample: true,
    timeline: [],
  },
  {
    id: 'BTW-1089',
    title: { en: 'Service lane pothole patched', ne: 'सडक खाल्डो मर्मत' },
    category: 'roads',
    ward: 9,
    landmark: { en: 'Near Milanchowk', ne: 'मिलनचोक नजिक' },
    description: { en: 'Asphalt edge deteriorated at junction.', ne: 'घुम्तीमा कालोपत्रे उप्कियो।' },
    status: 'resolved',
    reportedAt: { en: 'Test', ne: 'परीक्षण' },
    updatedAt: { en: 'Test', ne: 'परीक्षण' },
    latestUpdate: { en: 'Patched.', ne: 'मर्मत सम्पन्न।' },
    approximateCoordinates: [27.6946, 83.4596],
    isApproximateLocation: true,
    isDemoSample: true,
    timeline: [],
  },
  {
    id: 'BTW-1104',
    title: { en: 'Water pipeline seepage', ne: 'खानेपानी पाइप चुहावट' },
    category: 'water',
    ward: 3,
    landmark: { en: 'Near Golpark', ne: 'गोलपार्क नजिक' },
    description: { en: 'Clean water leaking beside curb.', ne: 'किनारबाट पानी चुहिरहेको।' },
    status: 'pending',
    reportedAt: { en: 'Test', ne: 'परीक्षण' },
    updatedAt: { en: 'Test', ne: 'परीक्षण' },
    latestUpdate: { en: 'Awaiting review.', ne: 'समीक्षा प्रतीक्षित।' },
    approximateCoordinates: [27.7112, 83.4651],
    isApproximateLocation: true,
    isDemoSample: true,
    timeline: [],
  },
];

test('generateComplaintId produces BTW-XXXX and avoids existing IDs', () => {
  const existing = ['BTW-1042', 'BTW-1089', 'BTW-2000'];
  const id = generateComplaintId(existing, () => 0);
  assert.match(id, /^BTW-\d{4}$/);
  assert.notEqual(id, 'BTW-2000');
});

test('validateIssueForm enforces required fields and minimum lengths', () => {
  const emptyErrors = validateIssueForm({
    title: '   ',
    category: 'roads',
    ward: 0,
    landmark: '',
    description: 'short',
  });
  assert.equal(emptyErrors.title, 'required');
  assert.equal(emptyErrors.ward, 'invalid');
  assert.equal(emptyErrors.landmark, 'required');
  assert.equal(emptyErrors.description, 'tooShort');

  const validErrors = validateIssueForm({
    title: 'Broken footpath slab',
    category: 'roads',
    ward: 4,
    landmark: 'Traffic Chowk',
    description: 'Two concrete slabs near the crossing are cracked and tilted.',
  });
  assert.deepEqual(validErrors, {});
});

test('findComplaintById matches case-insensitively and rejects unknown IDs', () => {
  const issue1042 = findComplaintById(TEST_ISSUES, 'btw-1042');
  assert.ok(issue1042);
  assert.equal(issue1042.id, 'BTW-1042');
  assert.equal(issue1042.status, 'in_progress');

  const issue1089 = findComplaintById(TEST_ISSUES, ' BTW-1089 ');
  assert.ok(issue1089);
  assert.equal(issue1089.status, 'resolved');

  assert.equal(findComplaintById(TEST_ISSUES, 'BTW-9999'), null);
  assert.equal(findComplaintById(TEST_ISSUES, ''), null);
});

test('filterIssues filters accurately by category including mapped subcategories', () => {
  const all = filterIssues(TEST_ISSUES, 'all');
  assert.equal(all.length, TEST_ISSUES.length);

  const waste = filterIssues(TEST_ISSUES, 'waste');
  assert.ok(waste.length > 0);
  assert.ok(waste.every((item) => item.category === 'waste' || item.category === 'drainage'));

  const water = filterIssues(TEST_ISSUES, 'water');
  assert.ok(water.length > 0);
  assert.ok(water.every((item) => item.category === 'water'));
});

test('createDemoIssue adds a new pending session issue trackable by generated ID', () => {
  const created = createDemoIssue(
    {
      title: 'Streetlight out near corner',
      category: 'streetlights',
      ward: 11,
      landmark: 'Yogikuti',
      description: 'Three poles beside the main sidewalk have not turned on for two nights.',
    },
    TEST_ISSUES
  );
  assert.match(created.id, /^BTW-\d{4}$/);
  assert.equal(created.status, 'pending');
  assert.equal(created.isUserSubmittedInSession, true);
  assert.equal(created.isApproximateLocation, true);

  const combined = [created, ...TEST_ISSUES];
  assert.equal(findComplaintById(combined, created.id)?.id, created.id);
  const roadFiltered = filterIssues(combined, 'roads');
  assert.ok(roadFiltered.some((item) => item.id === created.id));
});

test('countIssuesByStatus totals match issue list length', () => {
  const counts = countIssuesByStatus(TEST_ISSUES);
  assert.equal(counts.pending + counts.in_progress + counts.resolved, TEST_ISSUES.length);
});

test('validatePhotoFile checks allowed image MIME types and 5 MB cap', () => {
  assert.equal(validatePhotoFile({ type: 'image/jpeg', size: 1024 * 500 }), 'ok');
  assert.equal(validatePhotoFile({ type: 'image/svg+xml', size: 1024 }), 'invalidType');
  assert.equal(validatePhotoFile({ type: 'image/png', size: 6 * 1024 * 1024 }), 'tooLarge');
});

test('searchDirectory matches issues, quick actions, and wards', () => {
  const res = searchDirectory(TEST_ISSUES, DEMO_QUICK_ACTIONS, BUTWAL_WARDS, 'Golpark', 'en');
  assert.ok(res.issues.some((i) => i.id === 'BTW-1104'));
  assert.ok(res.wards.some((w) => w.number === 3));
});

test('sanitizeExternalUrl only permits http/https URLs', () => {
  assert.equal(sanitizeExternalUrl('https://butwalmun.gov.np'), 'https://butwalmun.gov.np/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
});
