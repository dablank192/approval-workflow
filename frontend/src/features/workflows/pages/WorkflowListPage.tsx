import * as React from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateWorkflowDialog } from '@/features/workflows/components/CreateWorkflowDialog';
import { WorkflowEmptyState } from '@/features/workflows/components/WorkflowEmptyState';
import { WorkflowListTable } from '@/features/workflows/components/WorkflowListTable';
import { useWorkspaceWorkflowsQuery } from '@/features/workflows/hooks/useWorkflows';
import { WorkspaceHeader } from '@/features/workspaces/components/WorkspaceHeader';
import { useWorkspaceMembership } from '@/features/workspaces/hooks/useWorkspaces';
import { ApiError, mapWorkflowError } from '@/lib/api-error';

export function WorkflowListPage() {
  const { workspaceId = '' } = useParams<{ workspaceId: string }>();
  const { membership } = useWorkspaceMembership(workspaceId);
  const { workflows, isLoading, isError, error, refetch } =
    useWorkspaceWorkflowsQuery(workspaceId);

  const [createOpen, setCreateOpen] = React.useState(false);
  const isClientAuthOrMissingError =
    error instanceof ApiError && (error.status === 404 || error.status === 400);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <WorkspaceHeader
        workspaceId={workspaceId}
        workspaceName={membership?.name}
        roleInWorkspace={membership?.roleInWorkspace}
        actions={
          !isLoading && !isError && workflows.length > 0 ? (
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tạo quy trình</span>
            </Button>
          ) : null
        }
      />

      {isLoading && (
        <Card aria-label="Đang tải danh sách quy trình">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-80" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-12 w-full" />
            ))}
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{mapWorkflowError('workflowList', error)}</span>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/workspaces">Quay lại danh sách workspace</Link>
              </Button>
              {!isClientAuthOrMissingError && (
                <Button type="button" onClick={() => void refetch()}>
                  Thử lại
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && workflows.length === 0 && (
        <WorkflowEmptyState workspaceId={workspaceId} />
      )}

      {!isLoading && !isError && workflows.length > 0 && (
        <WorkflowListTable workspaceId={workspaceId} workflows={workflows} />
      )}

      <CreateWorkflowDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        workspaceId={workspaceId}
      />
    </div>
  );
}
