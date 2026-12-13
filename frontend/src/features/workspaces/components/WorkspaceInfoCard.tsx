import type { WorkspaceGetResult } from '@/api/generated/model';
import { CopyButton } from '@/components/common/CopyButton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatDateTimeVi } from '@/lib/format';

interface WorkspaceInfoCardProps {
  workspace: WorkspaceGetResult;
}

export function WorkspaceInfoCard({ workspace }: WorkspaceInfoCardProps) {
  const name = workspace.name?.trim() || '—';
  const workspaceId = workspace.workspaceId?.trim() || '—';
  const createdBy = workspace.createdBy?.trim() || '—';
  const createdAt = formatDateTimeVi(workspace.createdAt);
  const updatedAt = formatDateTimeVi(workspace.updatedAt);

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" className="text-base">
          Thông tin workspace
        </CardTitle>
        <CardDescription>
          Thông tin định danh và dấu thời gian cập nhật của không gian làm việc.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Separator />
        <dl className="divide-y divide-slate-100">
          <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-medium text-slate-500">Tên workspace</dt>
            <dd className="break-words text-sm font-medium text-slate-900 sm:col-span-2">
              {name}
            </dd>
          </div>

          <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-medium text-slate-500">Mã Workspace (ID)</dt>
            <dd className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <span className="break-all font-mono text-sm tabular-nums text-slate-800">
                {workspaceId}
              </span>
              {workspace.workspaceId && (
                <CopyButton
                  value={workspace.workspaceId}
                  ariaLabel="Sao chép mã Workspace"
                />
              )}
            </dd>
          </div>

          <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-medium text-slate-500">Mã người tạo</dt>
            <dd className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <span className="break-all font-mono text-sm tabular-nums text-slate-800">
                {createdBy}
              </span>
              {workspace.createdBy && (
                <CopyButton
                  value={workspace.createdBy}
                  ariaLabel="Sao chép mã người tạo"
                />
              )}
            </dd>
          </div>

          <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-medium text-slate-500">Ngày tạo</dt>
            <dd className="text-sm tabular-nums text-slate-900 sm:col-span-2">{createdAt}</dd>
          </div>

          <div className="grid gap-1 py-3 sm:grid-cols-3 sm:items-center sm:gap-4">
            <dt className="text-xs font-medium text-slate-500">Cập nhật lần cuối</dt>
            <dd className="text-sm tabular-nums text-slate-900 sm:col-span-2">{updatedAt}</dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
