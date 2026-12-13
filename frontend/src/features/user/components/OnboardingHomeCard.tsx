import { AlertCircle, ArrowRight, Building2, Check, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CurrentUserGetResult } from '@/api/generated/model';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { RoleBadge } from '@/features/workspaces/components/RoleBadge';
import { WorkspaceEmptyState } from '@/features/workspaces/components/WorkspaceEmptyState';
import { useMyWorkspacesQuery } from '@/features/workspaces/hooks/useWorkspaces';
import { mapWorkspaceError } from '@/lib/api-error';

interface OnboardingHomeCardProps {
  user: CurrentUserGetResult;
}

const workflowSteps = [
  { label: 'Workspace', detail: 'Tổ chức nhóm & phân quyền thành viên', ready: true },
  { label: 'Workflow', detail: 'Thiết lập các bước phê duyệt tuần tự', ready: false },
  { label: 'Gửi yêu cầu', detail: 'Khởi tạo và trình duyệt yêu cầu', ready: false },
  { label: 'Phê duyệt', detail: 'Xử lý hộp thư phê duyệt tập trung', ready: false },
];

export function OnboardingHomeCard({ user }: OnboardingHomeCardProps) {
  const displayName = user.displayName?.trim() || 'bạn';
  const { workspaces, isLoading, isError, error, refetch } = useMyWorkspacesQuery();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card>
        <CardHeader className="border-b border-slate-100">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-xl">Xin chào, {displayName}</CardTitle>
              <CardDescription className="mt-1">
                Phiên làm việc của bạn đã sẵn sàng trên hệ thống Approval Workflow.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to="/profile">
                <span>Xem hồ sơ cá nhân</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="space-y-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Tiến độ phân hệ trên hệ thống
            </h2>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.label}
                  className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={
                        step.ready
                          ? 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white'
                          : 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold tabular-nums text-white'
                      }
                    >
                      {step.ready ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">{step.label}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <Card aria-label="Đang tải không gian làm việc">
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-72" />
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      )}

      {isError && (
        <Alert variant="error" className="items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{mapWorkspaceError('workspaceList', error)}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            Tải lại
          </Button>
        </Alert>
      )}

      {!isLoading && !isError && workspaces.length === 0 && <WorkspaceEmptyState />}

      {!isLoading && !isError && workspaces.length > 0 && (
        <Card>
          <CardHeader className="flex flex-col gap-3 border-b border-slate-100 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle as="h2" className="text-base">
                Không gian làm việc của bạn ({workspaces.length})
              </CardTitle>
              <CardDescription className="mt-1">
                Truy cập nhanh workspace đang tham gia hoặc quản lý danh sách thành viên.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link to="/workspaces">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Quản lý workspace</span>
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {workspaces.slice(0, 4).map((ws) => {
                const id = ws.workspaceId ?? '';
                const name = ws.name?.trim() || 'Workspace chưa đặt tên';
                return (
                  <div
                    key={id || name}
                    className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3.5"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                        <span
                          className="truncate text-sm font-semibold text-slate-900"
                          title={name}
                        >
                          {name}
                        </span>
                      </div>
                      <RoleBadge role={ws.roleInWorkspace} />
                    </div>
                    {id && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/workspaces/${id}`}>Mở</Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon" aria-label={`Thành viên ${name}`}>
                          <Link to={`/workspaces/${id}/members`}>
                            <Users className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
