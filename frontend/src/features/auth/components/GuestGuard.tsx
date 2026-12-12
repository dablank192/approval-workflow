import * as React from 'react';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useCurrentUserQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-[420px] space-y-4">
          <Skeleton className="mx-auto h-8 w-44" />
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
