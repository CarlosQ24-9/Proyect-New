import { useAuthSession } from './AuthSessionContext';

export function useAuthStatus() {
  const { error, isLoading, refresh, user } = useAuthSession();

  return {
    error,
    identity: user?.id && user.email ? { id: user.id, email: user.email } : null,
    isLoading,
    refresh,
  };
}
