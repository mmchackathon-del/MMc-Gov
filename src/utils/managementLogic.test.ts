import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWardSummaryRows,
  canOfficerSubmitResolution,
  getAllowedAdminStatuses,
  getAllowedOfficerStatuses,
  isOfficerAuthorizedForComplaint,
  mapManagementErrorCode,
  slugifyDepartment,
  validateAssignmentInput,
  validateDepartmentForm,
  validateOfficerProgressNote,
  validateRejectionReason,
  validateResolutionSummary,
  validateReturnReason,
} from './managementLogic';
import type { OfficerProfileSummary } from '../types/phase4';

function makeOfficer(overrides: Partial<OfficerProfileSummary> = {}): OfficerProfileSummary {
  return {
    id: 'off-1',
    full_name: 'Field Officer A',
    email: 'officer@example.com',
    phone: null,
    role: 'officer',
    account_status: 'active',
    assigned_ward: 4,
    department: 'Roads & Infrastructure',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    assignments: [],
    activeCount: 2,
    resolvedCount: 5,
    ...overrides,
  };
}

describe('Phase 4 managementLogic', () => {
  it('enforces controlled Admin status transitions', () => {
    const withoutOfficer = getAllowedAdminStatuses('submitted', false);
    assert.ok(!withoutOfficer.includes('assigned'));
    assert.ok(!withoutOfficer.includes('submitted'));
    assert.ok(withoutOfficer.includes('under_review'));
    assert.ok(withoutOfficer.includes('rejected'));

    const withOfficer = getAllowedAdminStatuses('under_review', true);
    assert.ok(withOfficer.includes('assigned'));
    assert.ok(withOfficer.includes('in_progress'));
    assert.ok(withOfficer.includes('resolved'));
  });

  it('prevents Officers from directly resolving, rejecting, or changing unassigned complaints', () => {
    const unassigned = getAllowedOfficerStatuses('assigned', false);
    assert.deepEqual(unassigned, []);

    const active = getAllowedOfficerStatuses('assigned', true);
    assert.ok(active.includes('under_review'));
    assert.ok(active.includes('in_progress'));
    assert.ok(!active.includes('resolved'));
    assert.ok(!active.includes('rejected'));
    assert.ok(!active.includes('submitted'));

    assert.deepEqual(getAllowedOfficerStatuses('resolved', true), []);
    assert.deepEqual(getAllowedOfficerStatuses('rejected', true), []);
  });

  it('enforces Officer resolution submission rules', () => {
    assert.equal(
      canOfficerSubmitResolution({
        status: 'in_progress',
        resolutionStatus: 'none',
        isAssignedToOfficer: true,
      }),
      true
    );
    assert.equal(
      canOfficerSubmitResolution({
        status: 'in_progress',
        resolutionStatus: 'returned',
        isAssignedToOfficer: true,
      }),
      true
    );
    assert.equal(
      canOfficerSubmitResolution({
        status: 'in_progress',
        resolutionStatus: 'pending_verification',
        isAssignedToOfficer: true,
      }),
      false
    );
    assert.equal(
      canOfficerSubmitResolution({
        status: 'resolved',
        resolutionStatus: 'approved',
        isAssignedToOfficer: true,
      }),
      false
    );
    assert.equal(
      canOfficerSubmitResolution({
        status: 'assigned',
        resolutionStatus: 'none',
        isAssignedToOfficer: false,
      }),
      false
    );
  });

  it('validates Officer active status and ward/department authorization scope', () => {
    const activeWardOfficer = makeOfficer({ assigned_ward: 4, department: null });
    assert.equal(isOfficerAuthorizedForComplaint(activeWardOfficer, 4), true);
    assert.equal(isOfficerAuthorizedForComplaint(activeWardOfficer, 7), false);

    const deptOfficer = makeOfficer({
      assigned_ward: null,
      department: 'Waste Management',
      assignments: [
        {
          id: 'a1',
          officer_id: 'off-1',
          ward_number: 11,
          department: null,
          department_id: 'dept-drain',
          created_at: '2026-01-01T00:00:00Z',
        },
      ],
    });
    assert.equal(
      isOfficerAuthorizedForComplaint(deptOfficer, 2, null, 'waste management'),
      true
    );
    assert.equal(isOfficerAuthorizedForComplaint(deptOfficer, 11, null, null), true);
    assert.equal(isOfficerAuthorizedForComplaint(deptOfficer, 3, 'dept-drain', null), true);
    assert.equal(
      isOfficerAuthorizedForComplaint(deptOfficer, 3, 'dept-other', 'Roads & Infrastructure'),
      false
    );

    const inactiveOfficer = makeOfficer({ account_status: 'inactive', assigned_ward: 4 });
    assert.equal(isOfficerAuthorizedForComplaint(inactiveOfficer, 4), false);

    assert.equal(
      validateAssignmentInput({ officer: null, complaintWard: 4 }),
      'officerRequired'
    );
    assert.equal(
      validateAssignmentInput({ officer: inactiveOfficer, complaintWard: 4 }),
      'inactiveOfficer'
    );
    assert.equal(
      validateAssignmentInput({ officer: activeWardOfficer, complaintWard: 9 }),
      'outOfScope'
    );
    assert.equal(
      validateAssignmentInput({ officer: activeWardOfficer, complaintWard: 4 }),
      'ok'
    );
  });

  it('validates documented reasons, resolution summaries, and progress notes', () => {
    assert.equal(validateRejectionReason('   '), 'required');
    assert.equal(validateRejectionReason('short'), 'tooShort');
    assert.equal(validateRejectionReason('Duplicate entry submitted for Ward 4.'), 'ok');

    assert.equal(validateReturnReason(''), 'required');
    assert.equal(validateReturnReason('no pic'), 'tooShort');
    assert.equal(validateReturnReason('Please attach site verification photo.'), 'ok');

    assert.equal(validateResolutionSummary('done'), 'tooShort');
    assert.equal(validateResolutionSummary('Pothole filled and compacted along Milan Chowk.'), 'ok');

    assert.equal(validateOfficerProgressNote('ok'), 'tooShort');
    assert.equal(validateOfficerProgressNote('Inspection scheduled tomorrow morning.'), 'ok');
  });

  it('validates department forms and builds slugs cleanly', () => {
    assert.equal(slugifyDepartment('Roads & Infrastructure'), 'roads-infrastructure');
    assert.deepEqual(
      validateDepartmentForm({ nameEn: 'Roads', nameNe: 'सडक' }),
      {}
    );
    const bad = validateDepartmentForm({ nameEn: '', nameNe: 'अ' });
    assert.equal(bad.nameEn, 'required');
    assert.equal(bad.nameNe, 'tooShort');
  });

  it('aggregates all 19 wards accurately without inventing names', () => {
    const officers = [
      makeOfficer({ id: 'o1', assigned_ward: 4 }),
      makeOfficer({
        id: 'o2',
        assigned_ward: null,
        assignments: [
          {
            id: 'a1',
            officer_id: 'o2',
            ward_number: 4,
            department: null,
            department_id: null,
            created_at: '2026-01-01T00:00:00Z',
          },
          {
            id: 'a2',
            officer_id: 'o2',
            ward_number: 19,
            department: null,
            department_id: null,
            created_at: '2026-01-01T00:00:00Z',
          },
        ],
      }),
    ];
    const rows = buildWardSummaryRows({ '4': 12, '19': 3 }, officers);
    assert.equal(rows.length, 19);
    assert.equal(rows[3].wardNumber, 4);
    assert.equal(rows[3].complaintCount, 12);
    assert.equal(rows[3].officerCount, 2);
    assert.equal(rows[18].wardNumber, 19);
    assert.equal(rows[18].complaintCount, 3);
    assert.equal(rows[18].officerCount, 1);
    assert.equal(rows[0].complaintCount, 0);
  });

  it('maps database errors safely without leaking internals', () => {
    assert.equal(
      mapManagementErrorCode({ message: 'Cannot assign complaint to an inactive or pending Officer' }),
      'inactive_officer'
    );
    assert.equal(
      mapManagementErrorCode({ message: 'Officer is not authorized for this ward or department' }),
      'out_of_scope'
    );
    assert.equal(
      mapManagementErrorCode({ message: 'A documented reason is required when rejecting a complaint' }),
      'reason_required'
    );
    assert.equal(mapManagementErrorCode({ code: '42501', message: 'RLS denied' }), 'unauthorized');
    assert.equal(mapManagementErrorCode({ code: '23505' }), 'conflict');
  });
});
