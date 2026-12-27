import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAccessRoute,
  getDefaultRouteForRole,
  mapAuthErrorCode,
  parseAccountStatus,
  parseDatabaseRole,
  sanitizeInternalRoute,
  validateLoginForm,
  validateProfileEditForm,
  validateRegistrationForm,
} from './authLogic';

test('parseDatabaseRole accepts only citizen, officer, admin', () => {
  assert.equal(parseDatabaseRole('citizen'), 'citizen');
  assert.equal(parseDatabaseRole(' OFFICER '), 'officer');
  assert.equal(parseDatabaseRole('admin'), 'admin');
  assert.equal(parseDatabaseRole('guest'), null);
  assert.equal(parseDatabaseRole('superadmin'), null);
  assert.equal(parseDatabaseRole('ward_4_officer'), null);
  assert.equal(parseDatabaseRole(null), null);
});

test('parseAccountStatus validates allowed statuses and defaults missing legacy values to active', () => {
  assert.equal(parseAccountStatus('active'), 'active');
  assert.equal(parseAccountStatus(' PENDING_APPROVAL '), 'pending_approval');
  assert.equal(parseAccountStatus('inactive'), 'inactive');
  assert.equal(parseAccountStatus(undefined), 'active');
  assert.equal(parseAccountStatus(null), 'active');
  assert.equal(parseAccountStatus('suspended'), null);
  assert.equal(parseAccountStatus('admin'), null);
});

test('Guest can browse all 8 public pages but cannot access protected dashboards', () => {
  const publicPages = [
    'home',
    'city',
    'services',
    'explore',
    'civic-connect',
    'news',
    'development',
    'about',
  ] as const;
  for (const page of publicPages) {
    assert.deepEqual(canAccessRoute(page, 'guest'), { allowed: true });
  }

  assert.deepEqual(canAccessRoute('dashboard', 'guest'), {
    allowed: false,
    reason: 'auth_required',
  });
  assert.deepEqual(canAccessRoute('complaint-new', 'guest'), {
    allowed: false,
    reason: 'auth_required',
  });
  assert.deepEqual(canAccessRoute('officer', 'guest'), {
    allowed: false,
    reason: 'auth_required',
  });
  assert.deepEqual(canAccessRoute('admin', 'guest'), {
    allowed: false,
    reason: 'auth_required',
  });
});

test('Role-based access matrix isolates Citizen, Officer, and Admin routes', () => {
  // Citizen
  assert.equal(canAccessRoute('dashboard', 'citizen').allowed, true);
  assert.equal(canAccessRoute('complaint-new', 'citizen').allowed, true);
  assert.deepEqual(canAccessRoute('officer', 'citizen'), { allowed: false, reason: 'forbidden' });
  assert.deepEqual(canAccessRoute('admin', 'citizen'), { allowed: false, reason: 'forbidden' });

  // Officer
  assert.equal(canAccessRoute('officer', 'officer').allowed, true);
  assert.equal(canAccessRoute('profile', 'officer').allowed, true);
  assert.deepEqual(canAccessRoute('admin', 'officer'), { allowed: false, reason: 'forbidden' });
  assert.deepEqual(canAccessRoute('dashboard', 'officer'), { allowed: false, reason: 'forbidden' });

  // Admin
  assert.equal(canAccessRoute('admin', 'admin').allowed, true);
  assert.equal(canAccessRoute('dashboard', 'admin').allowed, true);
  assert.deepEqual(canAccessRoute('officer', 'admin'), { allowed: false, reason: 'forbidden' });
});

test('getDefaultRouteForRole routes each role safely', () => {
  assert.equal(getDefaultRouteForRole('guest'), 'home');
  assert.equal(getDefaultRouteForRole('citizen'), 'dashboard');
  assert.equal(getDefaultRouteForRole('officer'), 'officer');
  assert.equal(getDefaultRouteForRole('admin'), 'admin');
});

test('sanitizeInternalRoute rejects external or invalid redirect values', () => {
  assert.equal(sanitizeInternalRoute('#/dashboard'), 'dashboard');
  assert.equal(sanitizeInternalRoute('complaint-new'), 'complaint-new');
  assert.equal(sanitizeInternalRoute('https://evil.example/steal'), null);
  assert.equal(sanitizeInternalRoute('javascript:alert(1)'), null);
});

test('registration and login validation reject bad inputs clearly', () => {
  assert.equal(validateLoginForm('', '').email, 'required');
  assert.equal(validateLoginForm('not-an-email', 'secret').email, 'invalid');
  assert.deepEqual(validateLoginForm('citizen@example.com', 'password123'), {});

  const regErrors = validateRegistrationForm({
    fullName: 'A',
    email: 'bad',
    password: 'short',
    confirmPassword: 'different',
  });
  assert.equal(regErrors.fullName, 'tooShort');
  assert.equal(regErrors.email, 'invalid');
  assert.equal(regErrors.password, 'tooShort');
  assert.equal(regErrors.confirmPassword, 'mismatch');

  assert.equal(validateProfileEditForm({ fullName: 'Sita Thapa', phone: 'abc' }).phone, 'invalid');
  assert.deepEqual(validateProfileEditForm({ fullName: 'Sita Thapa', phone: '+977 9800000000' }), {});
});

test('mapAuthErrorCode returns safe codes without leaking internal messages', () => {
  assert.equal(mapAuthErrorCode({ message: 'Invalid login credentials' }), 'invalid_credentials');
  assert.equal(mapAuthErrorCode({ message: 'Email not confirmed' }), 'email_not_confirmed');
  assert.equal(mapAuthErrorCode({ status: 429, message: 'rate limit' }), 'rate_limited');
  assert.equal(mapAuthErrorCode({ message: 'Provider is not enabled' }), 'oauth_unavailable');
  assert.equal(mapAuthErrorCode({ message: 'internal pg stack trace' }), 'generic');
});
