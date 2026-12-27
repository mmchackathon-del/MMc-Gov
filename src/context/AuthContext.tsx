import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchUserProfile,
  signOutAccount,
  type AuthActionResult,
} from '../services/authService';
import type { AuthStatus, UserProfile, UserRole } from '../types/phase3';

interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  profile: UserProfile | null;
  role: UserRole;
  isConfigured: boolean;
  errorCode: string | null;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  refreshProfile: () => Promise<AuthActionResult<UserProfile> | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured'
  );
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const requestSeqRef = useRef(0);
  const profileRef = useRef<UserProfile | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const loadProfileForSession = useCallback(
    async (
      nextSession: Session | null,
      options?: { silent?: boolean; retryOnMissing?: boolean }
    ) => {
      const reqId = ++requestSeqRef.current;

      if (!nextSession?.user) {
        if (!mountedRef.current || reqId !== requestSeqRef.current) return;
        setSession(null);
        setProfile(null);
        setErrorCode(null);
        setStatus(isSupabaseConfigured ? 'guest' : 'unconfigured');
        return;
      }

      setSession(nextSession);
      const shouldStayMounted =
        options?.silent && profileRef.current?.id === nextSession.user.id;
      if (!shouldStayMounted) {
        setStatus('loading');
        setErrorCode(null);
      }

      let res = await fetchUserProfile(nextSession.user.id);

      // Brief single retry on brand-new signups if profile read returns missing transiently
      if (!res.ok && res.errorCode === 'profile_missing' && options?.retryOnMissing) {
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        if (!mountedRef.current || reqId !== requestSeqRef.current) return;
        res = await fetchUserProfile(nextSession.user.id);
      }

      if (!mountedRef.current || reqId !== requestSeqRef.current) return;

      if (!res.ok || !res.data) {
        setProfile(null);
        if (res.errorCode === 'session_expired') {
          setErrorCode('session_expired');
          setStatus('session_expired');
        } else {
          setErrorCode(res.errorCode ?? 'profile_missing');
          setStatus('profile_error');
        }
        return;
      }

      if (res.data.account_status && res.data.account_status !== 'active') {
        setProfile(res.data);
        setErrorCode('account_inactive');
        setStatus('profile_error');
        return;
      }

      setProfile(res.data);
      setErrorCode(null);
      setStatus('authenticated');
    },
    []
  );

  useEffect(() => {
    mountedRef.current = true;
    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus('unconfigured');
      return;
    }

    let timerId: number | null = null;

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mountedRef.current) return;
        if (error) {
          setSession(null);
          setProfile(null);
          setErrorCode('session_expired');
          setStatus('session_expired');
          return;
        }
        await loadProfileForSession(data.session, { retryOnMissing: false });
      } catch {
        if (!mountedRef.current) return;
        setSession(null);
        setProfile(null);
        setErrorCode('network_error');
        setStatus('guest');
      }
    };

    void init();

    // Never await Supabase DB queries synchronously inside onAuthStateChange
    // to prevent auth-lock deadlocks in @supabase/supabase-js v2.
    const { data: subscriptionData } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mountedRef.current) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT') {
        requestSeqRef.current += 1;
        setSession(null);
        setProfile(null);
        setErrorCode(null);
        setIsPasswordRecovery(false);
        setStatus('guest');
        return;
      }

      if (
        event === 'TOKEN_REFRESHED' ||
        event === 'SIGNED_IN' ||
        event === 'USER_UPDATED' ||
        event === 'PASSWORD_RECOVERY'
      ) {
        if (timerId !== null) {
          window.clearTimeout(timerId);
        }
        const isSilentRefresh = event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED';
        const isNewSignIn = event === 'SIGNED_IN';
        timerId = window.setTimeout(() => {
          if (!mountedRef.current) return;
          void loadProfileForSession(nextSession, {
            silent: isSilentRefresh,
            retryOnMissing: isNewSignIn,
          });
        }, 0);
      }
    });

    return () => {
      mountedRef.current = false;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      subscriptionData.subscription.unsubscribe();
    };
  }, [loadProfileForSession]);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return null;
    const reqId = ++requestSeqRef.current;
    const res = await fetchUserProfile(session.user.id);
    if (!mountedRef.current || reqId !== requestSeqRef.current) return res;

    if (res.ok && res.data) {
      if (res.data.account_status && res.data.account_status !== 'active') {
        setProfile(res.data);
        setErrorCode('account_inactive');
        setStatus('profile_error');
        return { ok: false, errorCode: 'account_inactive' as const };
      }
      setProfile(res.data);
      setErrorCode(null);
      setStatus('authenticated');
    } else {
      setProfile(null);
      setErrorCode(res.errorCode ?? 'profile_missing');
      setStatus('profile_error');
    }
    return res;
  }, [session]);

  const logout = useCallback(async () => {
    requestSeqRef.current += 1;
    await signOutAccount();
    setSession(null);
    setProfile(null);
    setErrorCode(null);
    setIsPasswordRecovery(false);
    setStatus(isSupabaseConfigured ? 'guest' : 'unconfigured');
  }, []);

  const role: UserRole =
    status === 'authenticated' &&
    profile &&
    (!profile.account_status || profile.account_status === 'active')
      ? profile.role
      : 'guest';

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      profile,
      role,
      isConfigured: isSupabaseConfigured,
      errorCode,
      isPasswordRecovery,
      clearPasswordRecovery: () => setIsPasswordRecovery(false),
      refreshProfile,
      logout,
    }),
    [status, session, profile, role, errorCode, isPasswordRecovery, refreshProfile, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
