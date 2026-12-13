import * as React from 'react';
import { AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import { AddMemberDialog } from '@/features/workspaces/components/AddMemberDialog';
import { MemberListTable } from '@/features/workspaces/components/MemberListTable';
import { WorkspaceHeader } from '@/features/workspaces/components/WorkspaceHeader';
import { canManageMembers } from '@/features/workspaces/constants/workspace-roles';
import {
  useWorkspaceMembersQuery,
  useWorkspaceMembership,
} from '@/features/workspaces/hooks/useWorkspaces';
import { ApiError, mapWorkspaceError } from '@/lib/api-error';

export function WorkspaceMembersPage() {
  const { workspaceId = '' } = useParams<{ workspaceId: string }>();
  const { user } = useCurrentUserQuery();
  const { membership } = useWorkspaceMembership(workspaceId);
  const { members, isLoading, isError, error, refetch } = useWorkspaceMembersQuery(workspaceId);

  const [addOpen, setAddOpen] = React.useState(false);
  const [successBanner, setSuccessBanner] = React.useState<string | null>(null);

  const allowAddMember = canManageMembers(membership?.roleInWorkspace);
  const isNotFound = error instanceof ApiError && error.status === 404;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <WorkspaceHeader
        workspaceId={workspaceId}
        workspaceName={membership?.name}
        roleInWorkspace={membership?.roleInWorkspace}
        actions={
          allowAddMember && !isError ? (
            <Button type="button" onClick={() => setAddOpen(true)}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm thành viên</span>
            </Button>
          ) : null
        }
      />

      {successBanner && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{successBanner}</span>
        </Alert>
      )}

      {isLoading && (
        <Card aria-label="Đang tải danh sách thành viên">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-80" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-10 w-full" />
            ))}
          </CardContent>
        </Card>
      )}

      {isError && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{mapWorkspaceError('workspaceMembers', error)}</span>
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

      {!isLoading && !isError && (
        <MemberListTable members={members} currentUserId={user?.id} />
      )}

      {allowAddMember && (
        <AddMemberDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          workspaceId={workspaceId}
          workspaceName={membership?.name}
          onMemberAdded={(message) => setSuccessBanner(message)}
        />
      )}
    </div>
  );
}
