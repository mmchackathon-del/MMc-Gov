import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DEMO_ISSUES, DEMO_QUICK_ACTIONS } from '../data/demoData';
import { BUTWAL_WARDS } from '../data/wards';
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

test('findComplaintById matches BTW-1042 and BTW-1089 case-insensitively and rejects unknown IDs', () => {
  const issue1042 = findComplaintById(INITIAL_DEMO_ISSUES, 'btw-1042');
  assert.ok(issue1042);
  assert.equal(issue1042.id, 'BTW-1042');
  assert.equal(issue1042.status, 'in_progress');

  const issue1089 = findComplaintById(INITIAL_DEMO_ISSUES, ' BTW-1089 ');
  assert.ok(issue1089);
  assert.equal(issue1089.status, 'resolved');

  assert.equal(findComplaintById(INITIAL_DEMO_ISSUES, 'BTW-9999'), null);
  assert.equal(findComplaintById(INITIAL_DEMO_ISSUES, ''), null);
});

test('filterIssues filters accurately by category including mapped subcategories', () => {
  const all = filterIssues(INITIAL_DEMO_ISSUES, 'all');
  assert.equal(all.length, INITIAL_DEMO_ISSUES.length);

  const waste = filterIssues(INITIAL_DEMO_ISSUES, 'waste');
  assert.ok(waste.length > 0);
  assert.ok(waste.every((item) => item.category === 'waste' || item.category === 'drainage'));

  const water = filterIssues(INITIAL_DEMO_ISSUES, 'water');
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
    INITIAL_DEMO_ISSUES
  );
  assert.match(created.id, /^BTW-\d{4}$/);
  assert.equal(created.status, 'pending');
  assert.equal(created.isUserSubmittedInSession, true);
  assert.equal(created.isApproximateLocation, true);

  const combined = [created, ...INITIAL_DEMO_ISSUES];
  assert.equal(findComplaintById(combined, created.id)?.id, created.id);
  // Streetlights map into Roads filter so newly added items stay visible on the map filter bar
  const roadFiltered = filterIssues(combined, 'roads');
  assert.ok(roadFiltered.some((item) => item.id === created.id));
});

test('countIssuesByStatus totals match issue list length', () => {
  const counts = countIssuesByStatus(INITIAL_DEMO_ISSUES);
  assert.equal(counts.pending + counts.in_progress + counts.resolved, INITIAL_DEMO_ISSUES.length);
});

test('validatePhotoFile checks allowed image MIME types and 5 MB cap', () => {
  assert.equal(validatePhotoFile({ type: 'image/jpeg', size: 1024 * 500 }), 'ok');
  assert.equal(validatePhotoFile({ type: 'image/svg+xml', size: 1024 }), 'invalidType');
  assert.equal(validatePhotoFile({ type: 'image/png', size: 6 * 1024 * 1024 }), 'tooLarge');
});

test('searchDirectory matches issues, quick actions, and wards', () => {
  const res = searchDirectory(INITIAL_DEMO_ISSUES, DEMO_QUICK_ACTIONS, BUTWAL_WARDS, 'Golpark', 'en');
  assert.ok(res.issues.some((i) => i.id === 'BTW-1104'));
  assert.ok(res.wards.some((w) => w.number === 3));
});

test('sanitizeExternalUrl only permits http/https URLs', () => {
  assert.equal(sanitizeExternalUrl('https://butwalmun.gov.np'), 'https://butwalmun.gov.np/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
});
