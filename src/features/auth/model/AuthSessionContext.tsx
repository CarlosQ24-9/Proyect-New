import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import type { Session, User as SupabaseUser } from '@supabase/supabase-js';

import { userApi } from '@entities/user/api/userApi';
import { supabase } from '@shared/api/supabase';

interface AuthSessionContextValue {
  error: string | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
  session: Session | null;
  signOut: () => Promise<void>;
  user: SupabaseUser | null;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error(sessionError.message);
      }

      setSession(data.session ?? null);
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'No se pudo validar la sesión.');
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
      setError(null);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, [refresh]);

  const signOut = useCallback(async () => {
    await userApi.signOut();
    setSession(null);
  }, []);

  const value = useMemo<AuthSessionContextValue>(
    () => ({
      error,
      isLoading,
      refresh,
      session,
      signOut,
      user: session?.user ?? null,
    }),
    [error, isLoading, refresh, session, signOut],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) {
    throw new Error('useAuthSession debe usarse dentro de AuthSessionProvider.');
  }

  return context;
}
