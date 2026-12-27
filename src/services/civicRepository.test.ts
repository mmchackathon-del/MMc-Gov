import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DEMO_ISSUES } from '../data/demoData';
import {
  DEVELOPMENT_PROJECTS,
  INITIAL_CIVIC_UPDATES,
  NEWS_ARTICLES,
  PUBLIC_SERVICES,
} from '../data/phase2Data';
import {
  filterNews,
  filterProjects,
  filterServices,
  filterUpdates,
  performGlobalSearch,
} from './civicRepository';

test('filterServices narrows by category and search query', () => {
  const health = filterServices(PUBLIC_SERVICES, 'health', '', 'en');
  assert.ok(health.length >= 1);
  assert.ok(health.every((s) => s.category === 'health'));

  const birth = filterServices(PUBLIC_SERVICES, 'all', 'vital', 'en');
  assert.ok(birth.some((s) => s.id === 'srv-vital-reg'));
});

test('filterUpdates filters by ward, status, and category', () => {
  const ward4 = filterUpdates(INITIAL_CIVIC_UPDATES, {
    ward: 4,
    category: 'all',
    status: 'all',
    lang: 'en',
  });
  assert.ok(ward4.length >= 1);
  assert.ok(ward4.every((u) => u.ward === 4));

  const resolved = filterUpdates(INITIAL_CIVIC_UPDATES, {
    ward: 'all',
    category: 'all',
    status: 'resolved',
    lang: 'en',
  });
  assert.ok(resolved.some((u) => u.relatedIssueId === 'BTW-1089'));
});

test('filterNews filters by category and ward cleanly', () => {
  const disaster = filterNews(NEWS_ARTICLES, {
    category: 'disaster',
    ward: 'all',
    query: '',
    lang: 'en',
  });
  assert.ok(disaster.length >= 1);
  assert.ok(disaster.every((n) => n.category === 'disaster'));

  const empty = filterNews(NEWS_ARTICLES, {
    category: 'agriculture' as never,
    ward: 19,
    query: 'zzzzzz',
    lang: 'en',
  });
  assert.equal(empty.length, 0);
});

test('filterProjects narrows by status and category', () => {
  const ongoing = filterProjects(DEVELOPMENT_PROJECTS, {
    category: 'all',
    status: 'ongoing',
    ward: 'all',
    lang: 'en',
  });
  assert.ok(ongoing.length >= 1);
  assert.ok(ongoing.every((p) => p.status === 'ongoing'));
});

test('performGlobalSearch returns matching records across entity types', () => {
  const results = performGlobalSearch('Milanchowk', 'en', INITIAL_DEMO_ISSUES, INITIAL_CIVIC_UPDATES);
  assert.ok(results.updates.length >= 1);
  assert.ok(results.projects.length >= 1);
  assert.ok(results.issues.length >= 1);

  const empty = performGlobalSearch('nonexistent_xyz_999', 'en', INITIAL_DEMO_ISSUES, INITIAL_CIVIC_UPDATES);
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
