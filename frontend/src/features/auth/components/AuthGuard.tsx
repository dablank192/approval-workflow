import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAuthSessionFlags,
  useClearClientSession,
  useCurrentUserQuery,
} from '@/features/auth/hooks/useAuthSession';
import { mapAuthUserError } from '@/lib/api-error';

function AppShellBootstrapSkeleton() {
  return (
    <div
      className="min-h-screen bg-canvas"
      aria-busy="true"
      aria-label="Đang kiểm tra phiên đăng nhập"
    >
      <div className="fixed inset-y-0 left-0 hidden w-60 border-r border-slate-200 bg-rail p-4 md:block">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="mt-6 h-14 w-full" />
        <div className="mt-6 space-y-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="md:pl-60">
        <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-8 w-32" />
        </div>
        <div className="p-6">
          <Skeleton className="h-44 max-w-2xl rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { sessionExpired } = useAuthSessionFlags();
  const clearClientSession = useClearClientSession();
  const { user, isLoading, isError, error, isUnauthorized, refetch } = useCurrentUserQuery();

  if (isLoading) {
    return <AppShellBootstrapSkeleton />;
  }

  if (isUnauthorized) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
          sessionExpired,
        }}
      />
    );
  }

  if (isError || !user) {
    const message = mapAuthUserError('userMe', error);
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Không thể xác thực phiên làm việc</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Thử lại
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  clearClientSession();
                  navigate('/login', { replace: true });
                }}
              >
                Quay lại đăng nhập
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
