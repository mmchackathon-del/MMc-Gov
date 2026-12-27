import type { PageRoute, PublicPageRoute } from '../types/civic';
import type { DatabaseRole, UserRole } from '../types/phase3';

const PUBLIC_ROUTES: ReadonlySet<PageRoute> = new Set<PublicPageRoute>([
  'home',
  'city',
  'services',
  'explore',
  'civic-connect',
  'news',
  'development',
  'about',
]);

const AUTH_ROUTES: ReadonlySet<PageRoute> = new Set<PageRoute>([
  'login',
  'register',
  'forgot-password',
  'reset-password',
]);

const ALLOWED_DB_ROLES: ReadonlySet<string> = new Set<DatabaseRole>([
  'citizen',
  'officer',
  'admin',
]);

/**
 * Validates that a role string returned from the database is strictly one of the
 * three authenticated database roles. Never trusts client-provided roles.
 */
export function parseDatabaseRole(raw: unknown): DatabaseRole | null {
  if (typeof raw !== 'string') return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_DB_ROLES.has(normalized) ? (normalized as DatabaseRole) : null;
}

const ALLOWED_ACCOUNT_STATUSES = new Set(['active', 'pending_approval', 'inactive'] as const);

export function parseAccountStatus(
  raw: unknown
): 'active' | 'pending_approval' | 'inactive' | null {
  if (raw === undefined || raw === null) return 'active';
  if (typeof raw !== 'string') return null;
  const normalized = raw.trim().toLowerCase();
  return ALLOWED_ACCOUNT_STATUSES.has(normalized as 'active' | 'pending_approval' | 'inactive')
    ? (normalized as 'active' | 'pending_approval' | 'inactive')
    : null;
}

export function isPublicRoute(route: PageRoute): boolean {
  return PUBLIC_ROUTES.has(route);
}

export function isAuthRoute(route: PageRoute): boolean {
  return AUTH_ROUTES.has(route);
}

/**
 * Authorizes a route strictly by the verified role loaded from Supabase.
 * Note: UI checks are UX guards only — Supabase RLS enforces real authorization.
 */
export function canAccessRoute(
  route: PageRoute,
  role: UserRole
): { allowed: boolean; reason?: 'auth_required' | 'forbidden' } {
  if (isPublicRoute(route) || isAuthRoute(route)) {
    return { allowed: true };
  }

  if (role === 'guest') {
    return { allowed: false, reason: 'auth_required' };
  }

  switch (route) {
    case 'dashboard':
    case 'complaint-new':
    case 'complaint-detail':
    case 'profile':
      // Citizens (and Admins who may also file/review own profile) can access Citizen workspace
      if (role === 'citizen' || role === 'admin') {
        return { allowed: true };
      }
      // Officers can edit their profile, but their operational view is #/officer
      if (role === 'officer' && route === 'profile') {
        return { allowed: true };
      }
      return { allowed: false, reason: 'forbidden' };
    case 'officer':
      return role === 'officer' ? { allowed: true } : { allowed: false, reason: 'forbidden' };
    case 'admin':
      return role === 'admin' ? { allowed: true } : { allowed: false, reason: 'forbidden' };
    default:
      return { allowed: false, reason: 'forbidden' };
  }
}

export function getDefaultRouteForRole(role: UserRole): PageRoute {
  switch (role) {
    case 'admin':
      return 'admin';
    case 'officer':
      return 'officer';
    case 'citizen':
      return 'dashboard';
    default:
      return 'home';
  }
}

/**
 * Sanitizes redirect hash targets so only safe internal app routes are honored.
 */
export function sanitizeInternalRoute(raw: string | null | undefined): PageRoute | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^#\/?/, '').split('?')[0].toLowerCase();
  const valid: PageRoute[] = [
    'home',
    'city',
    'services',
    'explore',
    'civic-connect',
    'news',
    'development',
    'about',
    'dashboard',
    'complaint-new',
    'profile',
    'officer',
    'admin',
  ];
  return valid.includes(cleaned as PageRoute) ? (cleaned as PageRoute) : null;
}

export interface AuthFormErrors {
  fullName?: 'required' | 'tooShort' | 'tooLong';
  email?: 'required' | 'invalid';
  password?: 'required' | 'tooShort';
  confirmPassword?: 'mismatch';
  phone?: 'invalid';
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,22}$/;

export function validateEmail(email: string): 'required' | 'invalid' | null {
  const trimmed = email.trim();
  if (!trimmed) return 'required';
  if (trimmed.length > 254 || !EMAIL_RE.test(trimmed)) return 'invalid';
  return null;
}

export function validateLoginForm(email: string, password: string): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  if (!password) errors.password = 'required';
  return errors;
}

export function validateRegistrationForm(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const name = input.fullName.trim();
  if (!name) errors.fullName = 'required';
  else if (name.length < 2) errors.fullName = 'tooShort';
  else if (name.length > 120) errors.fullName = 'tooLong';

  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;

  if (!input.password) errors.password = 'required';
  else if (input.password.length < 8) errors.password = 'tooShort';

  if (input.password !== input.confirmPassword) errors.confirmPassword = 'mismatch';
  return errors;
}

export function validateProfileEditForm(input: {
  fullName: string;
  phone: string;
}): AuthFormErrors {
  const errors: AuthFormErrors = {};
  const name = input.fullName.trim();
  if (!name) errors.fullName = 'required';
  else if (name.length < 2) errors.fullName = 'tooShort';
  else if (name.length > 120) errors.fullName = 'tooLong';

  const phone = input.phone.trim();
  if (phone && !PHONE_RE.test(phone)) {
    errors.phone = 'invalid';
  }
  return errors;
}

export function validatePasswordResetForm(password: string, confirmPassword: string): AuthFormErrors {
  const errors: AuthFormErrors = {};
  if (!password) errors.password = 'required';
  else if (password.length < 8) errors.password = 'tooShort';
  if (password !== confirmPassword) errors.confirmPassword = 'mismatch';
  return errors;
}

/**
 * Maps Supabase Auth errors to safe, plain-language codes without leaking internals.
 */
export type SafeAuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'email_taken'
  | 'weak_password'
  | 'rate_limited'
  | 'network_error'
  | 'session_expired'
  | 'oauth_unavailable'
  | 'generic';

export function mapAuthErrorCode(error: { message?: string; status?: number } | null | undefined): SafeAuthErrorCode {
  const msg = (error?.message ?? '').toLowerCase();
  if (msg.includes('invalid login credentials') || msg.includes('invalid_credentials')) {
    return 'invalid_credentials';
  }
  if (msg.includes('email not confirmed')) {
    return 'email_not_confirmed';
  }
  if (msg.includes('already registered') || msg.includes('user already exists')) {
    return 'email_taken';
  }
  if (msg.includes('password') && (msg.includes('weak') || msg.includes('short') || msg.includes('characters'))) {
    return 'weak_password';
  }
  if (error?.status === 429 || msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'rate_limited';
  }
  if (msg.includes('fetch') || msg.includes('network') || msg.includes('failed to fetch')) {
    return 'network_error';
  }
  if (msg.includes('jwt expired') || msg.includes('session expired') || msg.includes('refresh token')) {
    return 'session_expired';
  }
  if (msg.includes('provider is not enabled') || msg.includes('unsupported provider')) {
    return 'oauth_unavailable';
  }
  return 'generic';
}
