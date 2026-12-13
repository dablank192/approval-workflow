import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkspaceHeader } from '@/features/workspaces/components/WorkspaceHeader';
import { WorkspaceInfoCard } from '@/features/workspaces/components/WorkspaceInfoCard';
import {
  useWorkspaceDetailQuery,
  useWorkspaceMembership,
} from '@/features/workspaces/hooks/useWorkspaces';
import { ApiError, mapWorkspaceError } from '@/lib/api-error';

interface DetailRouteState {
  justCreated?: boolean;
}

export function WorkspaceDetailPage() {
  const { workspaceId = '' } = useParams<{ workspaceId: string }>();
  const location = useLocation();
  const routeState = (location.state as DetailRouteState | null) ?? null;

  const { membership } = useWorkspaceMembership(workspaceId);
  const { workspace, isLoading, isError, error, refetch } = useWorkspaceDetailQuery(workspaceId);

  const resolvedName = workspace?.name ?? membership?.name ?? null;
  const isNotFound = error instanceof ApiError && error.status === 404;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <WorkspaceHeader
        workspaceId={workspaceId}
        workspaceName={resolvedName}
        roleInWorkspace={membership?.roleInWorkspace}
      />

      {routeState?.justCreated && !isError && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Tạo workspace thành công.</span>
        </Alert>
      )}

      {isLoading && (
        <Card aria-label="Đang tải thông tin workspace">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[0, 1, 2, 3, 4].map((row) => (
              <Skeleton key={row} className="h-6 w-full" />
            ))}
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{mapWorkspaceError('workspaceDetail', error)}</span>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/workspaces">Quay lại danh sách workspace</Link>
              </Button>
              {!isNotFound && (
                <Button type="button" onClick={() => void refetch()}>
                  Thử lại
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && workspace && <WorkspaceInfoCard workspace={workspace} />}
    </div>
  );
}
