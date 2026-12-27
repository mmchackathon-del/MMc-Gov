import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

  const loadProfileForSession = useCallback(async (nextSession: Session | null) => {
    if (!nextSession?.user) {
      setSession(null);
      setProfile(null);
      setErrorCode(null);
      setStatus(isSupabaseConfigured ? 'guest' : 'unconfigured');
      return;
    }

    setSession(nextSession);
    setStatus('loading');
    setErrorCode(null);

    const res = await fetchUserProfile(nextSession.user.id);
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

    setProfile(res.data);
    setErrorCode(null);
    setStatus('authenticated');
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus('unconfigured');
      return;
    }

    let mounted = true;

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!mounted) return;
        if (error) {
          setSession(null);
          setProfile(null);
          setErrorCode('session_expired');
          setStatus('session_expired');
          return;
        }
        await loadProfileForSession(data.session);
      } catch {
        if (!mounted) return;
        setSession(null);
        setProfile(null);
        setErrorCode('network_error');
        setStatus('guest');
      }
    };

    init();

    const { data: subscriptionData } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT') {
        setSession(null);
        setProfile(null);
        setErrorCode(null);
        setIsPasswordRecovery(false);
        setStatus('guest');
        return;
      }

      if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        void loadProfileForSession(nextSession);
      }
    });

    return () => {
      mounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, [loadProfileForSession]);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return null;
    const res = await fetchUserProfile(session.user.id);
    if (res.ok && res.data) {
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
    await signOutAccount();
    setSession(null);
    setProfile(null);
    setErrorCode(null);
    setIsPasswordRecovery(false);
    setStatus(isSupabaseConfigured ? 'guest' : 'unconfigured');
  }, []);

  const role: UserRole = status === 'authenticated' && profile ? profile.role : 'guest';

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
