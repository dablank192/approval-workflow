import * as React from 'react';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getGetApiV1UserMeQueryKey } from '@/api/generated/current-user-get/current-user-get';
import { ApiError } from '@/lib/api-error';
import {
  AuthSessionProvider,
  useAuthSessionFlags,
} from '@/features/auth/hooks/useAuthSession';

const USER_ME_KEY = getGetApiV1UserMeQueryKey()[0];

function QueryClientBoundary({ children }: { children: React.ReactNode }) {
  const { markSessionExpired } = useAuthSessionFlags();

  const [queryClient] = React.useState(() => {
    const client = new QueryClient({
      queryCache: new QueryCache({
        onError: (error, query) => {
          if (error instanceof ApiError && error.status === 401) {
            markSessionExpired();
            if (query.queryKey[0] !== USER_ME_KEY) {
              client.setQueryData(getGetApiV1UserMeQueryKey(), undefined);
              client.removeQueries({ predicate: (q) => q.queryKey[0] !== USER_ME_KEY });
              void client.invalidateQueries({ queryKey: getGetApiV1UserMeQueryKey() });
            }
          }
        },
      }),
      mutationCache: new MutationCache({
        onError: (error, _variables, _context, mutation) => {
          const key = mutation.options.mutationKey?.[0];
          if (key === 'authLogin' || key === 'authRegister') {
            return;
          }
          if (error instanceof ApiError && error.status === 401) {
            markSessionExpired();
            client.setQueryData(getGetApiV1UserMeQueryKey(), undefined);
            client.removeQueries({ predicate: (q) => q.queryKey[0] !== USER_ME_KEY });
            void client.invalidateQueries({ queryKey: getGetApiV1UserMeQueryKey() });
          }
        },
      }),
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
          retry: (failureCount, error) => {
            if (error instanceof ApiError && error.status < 500) {
              return false;
            }
            return failureCount < 1;
          },
        },
      },
    });
    return client;
  });

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthSessionProvider>
      <QueryClientBoundary>{children}</QueryClientBoundary>
    </AuthSessionProvider>
  );
}
