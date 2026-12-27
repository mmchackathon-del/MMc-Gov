import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAttachmentStoragePath,
  MAX_ATTACHMENT_BYTES,
  summarizeComplaintCounts,
  validateAttachmentFile,
  validateComplaintSubmission,
} from './complaintLogic';

test('validateComplaintSubmission enforces required fields, ward 1-19, and Butwal coordinate bounds', () => {
  const empty = validateComplaintSubmission({
    title: '',
    category: 'roads',
    ward_number: 25,
    location_description: '',
    description: 'short',
  });
  assert.equal(empty.title, 'required');
  assert.equal(empty.ward_number, 'invalid');
  assert.equal(empty.location_description, 'required');
  assert.equal(empty.description, 'tooShort');

  const badCoords = validateComplaintSubmission({
    title: 'Broken drainage cover near market',
    category: 'drainage',
    ward_number: 4,
    location_description: 'Near Traffic Chowk',
    description: 'Open drain cover creating hazard for pedestrians and bikes.',
    latitude: 27.7,
    longitude: null,
  });
  assert.equal(badCoords.coordinates, 'invalid');

  const outOfBounds = validateComplaintSubmission({
    title: 'Broken drainage cover near market',
    category: 'drainage',
    ward_number: 4,
    location_description: 'Near Traffic Chowk',
    description: 'Open drain cover creating hazard for pedestrians and bikes.',
    latitude: 28.5,
    longitude: 85.3,
  });
  assert.equal(outOfBounds.coordinates, 'invalid');

  const valid = validateComplaintSubmission({
    title: 'Broken drainage cover near market',
    category: 'drainage',
    ward_number: 4,
    location_description: 'Near Traffic Chowk',
    description: 'Open drain cover creating hazard for pedestrians and bikes.',
    latitude: 27.7006,
    longitude: 83.4484,
  });
  assert.deepEqual(valid, {});
});

test('validateAttachmentFile enforces MIME allowlist and 5 MB limit', () => {
  assert.equal(validateAttachmentFile({ type: 'image/jpeg', size: 1024 }), 'ok');
  assert.equal(validateAttachmentFile({ type: 'image/png', size: MAX_ATTACHMENT_BYTES }), 'ok');
  assert.equal(validateAttachmentFile({ type: 'image/webp', size: 0 }), 'empty');
  assert.equal(validateAttachmentFile({ type: 'application/pdf', size: 1024 }), 'invalidType');
  assert.equal(validateAttachmentFile({ type: 'image/svg+xml', size: 1024 }), 'invalidType');
  assert.equal(
    validateAttachmentFile({ type: 'image/jpeg', size: MAX_ATTACHMENT_BYTES + 1 }),
    'tooLarge'
  );
});

test('buildAttachmentStoragePath enforces citizen/complaint/uuid folder isolation', () => {
  const path = buildAttachmentStoragePath('user-123', 'comp-456', 'image/webp', 'file-789');
  assert.equal(path, 'user-123/comp-456/file-789.webp');

  const sanitized = buildAttachmentStoragePath('../evil', 'comp/456', 'image/png', 'id-1');
  assert.equal(sanitized, 'evil/comp456/id-1.png');
});

test('summarizeComplaintCounts aggregates all 6 lifecycle statuses accurately', () => {
  const counts = summarizeComplaintCounts([
    { status: 'submitted' },
    { status: 'submitted' },
    { status: 'under_review' },
    { status: 'assigned' },
    { status: 'in_progress' },
    { status: 'resolved' },
    { status: 'rejected' },
  ]);
  assert.deepEqual(counts, {
    total: 7,
    submitted: 2,
    under_review: 1,
    assigned: 1,
    in_progress: 1,
    resolved: 1,
    rejected: 1,
  });
});
