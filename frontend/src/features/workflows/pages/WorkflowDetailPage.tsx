import * as React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  Play,
  PowerOff,
} from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CopyButton } from '@/components/common/CopyButton';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import {
  ActivateWorkflowDialog,
  DeactivateWorkflowDialog,
} from '@/features/workflows/components/WorkflowActionDialogs';
import { WorkflowStatusBadge } from '@/features/workflows/components/WorkflowStatusBadge';
import { WorkflowStepsCard } from '@/features/workflows/components/WorkflowStepsCard';
import { WORKFLOW_STATUS } from '@/features/workflows/constants/workflow-status';
import { useWorkflowDetailQuery } from '@/features/workflows/hooks/useWorkflows';
import { canManageMembers } from '@/features/workspaces/constants/workspace-roles';
import {
  useWorkspaceMembersQuery,
  useWorkspaceMembership,
} from '@/features/workspaces/hooks/useWorkspaces';
import { ApiError, mapWorkflowError } from '@/lib/api-error';

interface WorkflowDetailRouteState {
  justCreated?: boolean;
}

export function WorkflowDetailPage() {
  const { workspaceId = '', workflowId = '' } = useParams<{
    workspaceId: string;
    workflowId: string;
  }>();
  const location = useLocation();
  const routeState = (location.state as WorkflowDetailRouteState | null) ?? null;

  const { user } = useCurrentUserQuery();
  const { workflow, isLoading, isError, error, refetch } = useWorkflowDetailQuery(workflowId);
  const resolvedWorkspaceId = workflow?.workspaceId?.trim() || workspaceId;
  const { membership } = useWorkspaceMembership(resolvedWorkspaceId);
  const { members, isLoading: membersLoading } = useWorkspaceMembersQuery(resolvedWorkspaceId);

  const [activateOpen, setActivateOpen] = React.useState(false);
  const [deactivateOpen, setDeactivateOpen] = React.useState(false);
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(
    routeState?.justCreated ? 'Tạo quy trình phê duyệt thành công.' : null
  );

  React.useEffect(() => {
    if (routeState?.justCreated) {
      setBannerMessage('Tạo quy trình phê duyệt thành công.');
    }
  }, [routeState?.justCreated]);

  const canToggleStatus = canManageMembers(membership?.roleInWorkspace);
  const workflowName = workflow?.name?.trim() || 'Chi tiết quy trình';
  const workflowDescription = workflow?.description?.trim() || '—';
  const steps = workflow?.steps ?? [];
  const isDraft = workflow?.status === WORKFLOW_STATUS.DRAFT;
  const isActive = workflow?.status === WORKFLOW_STATUS.ACTIVE;
  const isInactive = workflow?.status === WORKFLOW_STATUS.INACTIVE;
  const isNotFoundOrForbidden =
    error instanceof ApiError && (error.status === 404 || error.status === 400);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-4 border-b border-slate-200 pb-4">
        <div>
          <Link
            to={`/workspaces/${resolvedWorkspaceId}/workflows`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Danh sách quy trình</span>
          </Link>
        </div>

        <div className="flex flex-col gap-3 sm:min-h-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <h1
              className="min-w-0 truncate text-xl font-semibold tracking-tight text-slate-900"
              title={workflowName}
            >
              {workflowName}
            </h1>
            {workflow && <WorkflowStatusBadge status={workflow.status} />}
          </div>

          {!isLoading && !isError && workflow && canToggleStatus && (
            <div className="shrink-0">
              {isDraft && (
                <div className="flex flex-col items-start gap-1 sm:items-end">
                  <Button
                    type="button"
                    disabled={steps.length === 0}
                    onClick={() => setActivateOpen(true)}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Kích hoạt quy trình</span>
                  </Button>
                  {steps.length === 0 && (
                    <span className="text-xs text-slate-600">
                      Cần thêm ít nhất 1 bước phê duyệt trước khi kích hoạt.
                    </span>
                  )}
                </div>
              )}

              {isActive && (
                <Button
                  type="button"
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                  onClick={() => setDeactivateOpen(true)}
                >
                  <PowerOff className="h-4 w-4" aria-hidden="true" />
                  <span>Vô hiệu hóa quy trình</span>
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {bannerMessage && !isError && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{bannerMessage}</span>
        </Alert>
      )}

      {isLoading && (
        <div aria-label="Đang tải chi tiết quy trình" className="space-y-6">
          <Card>
            <CardHeader className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-2/3" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="space-y-2">
              <Skeleton className="h-5 w-56" />
              <Skeleton className="h-4 w-80" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </CardContent>
          </Card>
        </div>
      )}

      {isError && (
        <Card>
          <CardContent className="space-y-4 pt-6">
            <Alert variant="error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{mapWorkflowError('workflowDetail', error)}</span>
            </Alert>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to={`/workspaces/${resolvedWorkspaceId}/workflows`}>
                  Quay lại danh sách quy trình
                </Link>
              </Button>
              {!isNotFoundOrForbidden && (
                <Button type="button" onClick={() => void refetch()}>
                  Thử lại
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && workflow && (
        <>
          {isDraft && !canToggleStatus && steps.length > 0 && (
            <Alert variant="info">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Chỉ Chủ sở hữu hoặc Quản trị viên của workspace mới có quyền kích hoạt quy trình
                này.
              </span>
            </Alert>
          )}

          {isInactive && (
            <Alert variant="warning">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Quy trình đã ngừng hoạt động và không thể kích hoạt lại.</span>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle as="h2" className="text-base">
                Thông tin quy trình
              </CardTitle>
              <CardDescription>
                Mô tả phạm vi áp dụng và mã định danh của quy trình phê duyệt.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Separator />
              <dl className="divide-y divide-slate-100">
                <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-start sm:gap-4">
                  <dt className="text-xs font-medium text-slate-500">Mô tả</dt>
                  <dd className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-900 sm:col-span-2">
                    {workflowDescription}
                  </dd>
                </div>

                <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
                  <dt className="text-xs font-medium text-slate-500">Mã quy trình (ID)</dt>
                  <dd className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                    <span className="break-all font-mono text-sm tabular-nums text-slate-800">
                      {workflow.workflowId ?? '—'}
                    </span>
                    {workflow.workflowId && (
                      <CopyButton
                        value={workflow.workflowId}
                        ariaLabel="Sao chép mã quy trình"
                      />
                    )}
                  </dd>
                </div>

                <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
                  <dt className="text-xs font-medium text-slate-500">Trạng thái</dt>
                  <dd className="sm:col-span-2">
                    <WorkflowStatusBadge status={workflow.status} />
                  </dd>
                </div>

                <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
                  <dt className="text-xs font-medium text-slate-500">Số bước phê duyệt</dt>
                  <dd className="text-sm font-medium tabular-nums text-slate-900 sm:col-span-2">
                    {steps.length} bước
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <WorkflowStepsCard
            workflowId={workflow.workflowId ?? workflowId}
            workspaceId={resolvedWorkspaceId}
            status={workflow.status}
            steps={steps}
            members={members}
            membersLoading={membersLoading}
            currentUserId={user?.id}
            onStepAdded={(message) => setBannerMessage(message)}
          />

          {canToggleStatus && (
            <>
              <ActivateWorkflowDialog
                open={activateOpen}
                onOpenChange={setActivateOpen}
                workflowId={workflow.workflowId ?? workflowId}
                workspaceId={resolvedWorkspaceId}
                workflowName={workflowName}
                onSuccess={(message) => setBannerMessage(message)}
              />
              <DeactivateWorkflowDialog
                open={deactivateOpen}
                onOpenChange={setDeactivateOpen}
                workflowId={workflow.workflowId ?? workflowId}
                workspaceId={resolvedWorkspaceId}
                workflowName={workflowName}
                onSuccess={(message) => setBannerMessage(message)}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
