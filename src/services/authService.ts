import { getSupabaseClient } from '../lib/supabase';
import type { UserProfile } from '../types/phase3';
import {
  mapAuthErrorCode,
  parseAccountStatus,
  parseDatabaseRole,
  type SafeAuthErrorCode,
} from '../utils/authLogic';

export interface AuthActionResult<T = void> {
  ok: boolean;
  data?: T;
  errorCode?:
    | SafeAuthErrorCode
    | 'unconfigured'
    | 'profile_missing'
    | 'profile_invalid'
    | 'account_inactive';
}

function validateProfileRow(row: Record<string, unknown> | null): UserProfile | null {
  if (!row) return null;
  const role = parseDatabaseRole(row.role);
  const accountStatus = parseAccountStatus(row.account_status);
  if (!role || !accountStatus || typeof row.id !== 'string' || typeof row.email !== 'string') {
    return null;
  }
  return {
    id: row.id,
    full_name: typeof row.full_name === 'string' && row.full_name.trim() ? row.full_name : 'Citizen',
    email: row.email,
    phone: typeof row.phone === 'string' ? row.phone : null,
    avatar_url: typeof row.avatar_url === 'string' ? row.avatar_url : null,
    role,
    account_status: accountStatus,
    assigned_ward: typeof row.assigned_ward === 'number' ? row.assigned_ward : null,
    department: typeof row.department === 'string' ? row.department : null,
    created_at: typeof row.created_at === 'string' ? row.created_at : '',
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : '',
  };
}

/**
 * Loads the authenticated user's profile and authoritative role directly from Postgres.
 * Never reads or trusts roles from localStorage, URL parameters, or client metadata.
 */
export async function fetchUserProfile(userId: string): Promise<AuthActionResult<UserProfile>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, full_name, email, phone, avatar_url, role, account_status, assigned_ward, department, created_at, updated_at'
    )
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  if (!data) {
    return { ok: false, errorCode: 'profile_missing' };
  }

  const profile = validateProfileRow(data as Record<string, unknown>);
  if (!profile) {
    return { ok: false, errorCode: 'profile_invalid' };
  }
  return { ok: true, data: profile };
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<AuthActionResult<{ userId: string }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  return { ok: true, data: { userId: data.user.id } };
}

/**
 * Registers a new Citizen account.
 * Note: Intentionally sends NO role field in user_metadata; the database trigger
 * `handle_new_user()` always assigns `role = 'citizen'`.
 */
export async function registerCitizen(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthActionResult<{ needsEmailConfirmation: boolean; userId: string | null }>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  // Use clean origin URL so Supabase implicit/PKCE tokens are never appended after a hash route
  const redirectTo = `${window.location.origin}/`;
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    options: {
      emailRedirectTo: redirectTo,
      data: {
        full_name: input.fullName.trim().slice(0, 120),
      },
    },
  });

  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }

  return {
    ok: true,
    data: {
      needsEmailConfirmation: !data.session,
      userId: data.user?.id ?? null,
    },
  };
}

export async function signInWithGoogleOAuth(): Promise<AuthActionResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
    },
  });

  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  return { ok: true };
}

export async function requestPasswordResetEmail(email: string): Promise<AuthActionResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  // Use clean origin URL; AuthContext catches PASSWORD_RECOVERY and routes to #/reset-password
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: `${window.location.origin}/`,
  });

  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  return { ok: true };
}

export async function updateAccountPassword(newPassword: string): Promise<AuthActionResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  return { ok: true };
}

/**
 * Updates only citizen-editable fields (`full_name`, `phone`).
 * Role, email, assigned_ward, and department are protected by DB trigger & RLS.
 */
export async function updateProfileSafeFields(
  userId: string,
  input: { fullName: string; phone: string }
): Promise<AuthActionResult<UserProfile>> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, errorCode: 'unconfigured' };

  const cleanName = input.fullName.trim().slice(0, 120);
  const cleanPhone = input.phone.trim() ? input.phone.trim().slice(0, 25) : null;

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: cleanName,
      phone: cleanPhone,
    })
    .eq('id', userId)
    .select(
      'id, full_name, email, phone, avatar_url, role, account_status, assigned_ward, department, created_at, updated_at'
    )
    .single();

  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  const profile = validateProfileRow(data as Record<string, unknown>);
  if (!profile) {
    return { ok: false, errorCode: 'profile_invalid' };
  }
  return { ok: true, data: profile };
}

export async function signOutAccount(): Promise<AuthActionResult> {
  const supabase = getSupabaseClient();
  if (!supabase) return { ok: true };

  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false, errorCode: mapAuthErrorCode(error) };
  }
  return { ok: true };
}
