import * as React from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getGetApiV1UserMeQueryKey, useGetApiV1UserMe } from '@/api/generated/current-user-get/current-user-get';
import type { CurrentUserGetResult } from '@/api/generated/model';
import { ApiError } from '@/lib/api-error';

interface AuthSessionContextValue {
  sessionExpired: boolean;
  markAuthenticated: () => void;
  markSessionExpired: () => void;
  clearSessionFlags: () => void;
}

const AuthSessionContext = React.createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const hasAuthenticatedRef = React.useRef(false);
  const [sessionExpired, setSessionExpired] = React.useState(false);

  const markAuthenticated = React.useCallback(() => {
    hasAuthenticatedRef.current = true;
    setSessionExpired(false);
  }, []);

  const markSessionExpired = React.useCallback(() => {
    if (hasAuthenticatedRef.current) {
      hasAuthenticatedRef.current = false;
      setSessionExpired(true);
    }
  }, []);

  const clearSessionFlags = React.useCallback(() => {
    hasAuthenticatedRef.current = false;
    setSessionExpired(false);
  }, []);

  const value = React.useMemo(
    () => ({
      sessionExpired,
      markAuthenticated,
      markSessionExpired,
      clearSessionFlags,
    }),
    [sessionExpired, markAuthenticated, markSessionExpired, clearSessionFlags]
  );

  return React.createElement(AuthSessionContext.Provider, { value }, children);
}

export function useAuthSessionFlags() {
  const ctx = React.useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error('useAuthSessionFlags must be used within AuthSessionProvider');
  }
  return ctx;
}

export function useCurrentUserQuery() {
  const { markAuthenticated } = useAuthSessionFlags();

  const query = useGetApiV1UserMe({
    query: {
      retry: false,
      staleTime: 60_000,
    },
  });

  React.useEffect(() => {
    if (query.isSuccess && !query.isError && query.data?.data) {
      markAuthenticated();
    }
  }, [query.isSuccess, query.isError, query.data, markAuthenticated]);

  const user: CurrentUserGetResult | null = query.isError ? null : (query.data?.data ?? null);
  const isUnauthorized =
    query.isError && query.error instanceof ApiError && query.error.status === 401;

  return {
    ...query,
    user,
    isUnauthorized,
    queryKey: getGetApiV1UserMeQueryKey(),
  };
}

export function useClearClientSession() {
  const queryClient = useQueryClient();
  const { clearSessionFlags } = useAuthSessionFlags();

  return React.useCallback(() => {
    clearSessionFlags();
    queryClient.clear();
  }, [clearSessionFlags, queryClient]);
}
