import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEVELOPMENT_PROJECTS,
  INITIAL_CIVIC_UPDATES,
  NEWS_ARTICLES,
  PUBLIC_SERVICES,
} from '../data/phase2Data';
import type { CivicIssue, DevelopmentProject } from '../types/civic';
import {
  filterNews,
  filterProjects,
  filterServices,
  filterUpdates,
  performGlobalSearch,
} from './civicRepository';

const TEST_PROJECTS: DevelopmentProject[] = [
  {
    id: 'PRJ-TEST-1',
    name: { en: 'Sample Road Fixture', ne: 'नमुना सडक परीक्षण' },
    description: { en: 'Fixture project for filter unit test.', ne: 'इकाइ परीक्षण।' },
    category: 'roads',
    ward: 9,
    location: { en: 'Milanchowk', ne: 'मिलनचोक' },
    department: { en: 'Test Dept', ne: 'परीक्षण' },
    approvedBudgetNote: { en: 'N/A', ne: 'N/A' },
    actualExpenditureNote: { en: 'N/A', ne: 'N/A' },
    startDateNote: { en: 'N/A', ne: 'N/A' },
    expectedCompletionNote: { en: 'N/A', ne: 'N/A' },
    progressNote: { en: 'N/A', ne: 'N/A' },
    status: 'ongoing',
    sourceDocumentNote: { en: 'Test', ne: 'परीक्षण' },
    timeline: [],
    isDemonstration: true,
  },
];

const TEST_ISSUES: CivicIssue[] = [
  {
    id: 'BTW-TEST-1',
    title: { en: 'Test pothole near Milanchowk', ne: 'मिलनचोक परीक्षण' },
    category: 'roads',
    ward: 9,
    landmark: { en: 'Milanchowk', ne: 'मिलनचोक' },
    description: { en: 'Unit test fixture issue.', ne: 'परीक्षण।' },
    status: 'pending',
    reportedAt: { en: 'Test', ne: 'परीक्षण' },
    updatedAt: { en: 'Test', ne: 'परीक्षण' },
    latestUpdate: { en: 'Test', ne: 'परीक्षण' },
    approximateCoordinates: [27.6946, 83.4596],
    isApproximateLocation: true,
    isDemoSample: true,
    timeline: [],
  },
];

test('production data ships with zero fabricated development projects', () => {
  assert.equal(DEVELOPMENT_PROJECTS.length, 0);
  assert.ok(INITIAL_CIVIC_UPDATES.every((u) => !u.isDemonstration));
  assert.ok(NEWS_ARTICLES.every((n) => !n.isDemonstration));
  assert.ok(PUBLIC_SERVICES.every((s) => !s.isDemonstration));
});

test('filterServices narrows by category and search query', () => {
  const health = filterServices(PUBLIC_SERVICES, 'health', '', 'en');
  assert.ok(health.length >= 1);
  assert.ok(health.every((s) => s.category === 'health'));

  const citizenship = filterServices(PUBLIC_SERVICES, 'all', 'citizenship', 'en');
  assert.ok(citizenship.some((s) => s.id === 'srv-citizenship-nid'));
});

test('filterUpdates filters verified official portal references accurately', () => {
  const notices = filterUpdates(INITIAL_CIVIC_UPDATES, {
    ward: 'all',
    category: 'notice',
    status: 'active',
    lang: 'en',
  });
  assert.ok(notices.length >= 1);
  assert.ok(notices.every((u) => u.category === 'notice' && u.status === 'active'));

  const dao = filterUpdates(INITIAL_CIVIC_UPDATES, {
    ward: 'all',
    category: 'all',
    status: 'all',
    query: 'Rupandehi',
    lang: 'en',
  });
  assert.ok(dao.some((u) => u.id === 'REF-DAO-RUPANDEHI'));
});

test('filterNews filters verified official portals cleanly', () => {
  const municipal = filterNews(NEWS_ARTICLES, {
    category: 'municipal',
    ward: 'all',
    query: '',
    lang: 'en',
  });
  assert.ok(municipal.length >= 1);
  assert.ok(municipal.every((n) => n.category === 'municipal'));

  const empty = filterNews(NEWS_ARTICLES, {
    category: 'agriculture' as never,
    ward: 19,
    query: 'zzzzzz',
    lang: 'en',
  });
  assert.equal(empty.length, 0);
});

test('filterProjects narrows by status and category using fixture data', () => {
  const ongoing = filterProjects(TEST_PROJECTS, {
    category: 'roads',
    status: 'ongoing',
    ward: 9,
    lang: 'en',
  });
  assert.equal(ongoing.length, 1);
  assert.equal(ongoing[0].id, 'PRJ-TEST-1');
});

test('performGlobalSearch returns matching records across verified entries and issues', () => {
  const results = performGlobalSearch('Rupandehi', 'en', TEST_ISSUES, INITIAL_CIVIC_UPDATES);
  assert.ok(results.updates.length >= 1);
  assert.ok(results.news.length >= 1);
  assert.ok(results.services.length >= 1);

  const empty = performGlobalSearch('nonexistent_xyz_999', 'en', TEST_ISSUES, INITIAL_CIVIC_UPDATES);
  assert.equal(
    empty.services.length +
      empty.wards.length +
      empty.facilities.length +
      empty.updates.length +
      empty.news.length +
      empty.projects.length +
      empty.issues.length,
    0
  );
});
