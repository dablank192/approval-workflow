import { ListOrdered } from 'lucide-react';
import type {
  GetAllMemberResult,
  WorkflowStatus,
  WorkflowStepDetailGetResult,
} from '@/api/generated/model';
import { CopyButton } from '@/components/common/CopyButton';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AddWorkflowStepForm } from '@/features/workflows/components/AddWorkflowStepForm';
import {
  WORKFLOW_STATUS,
  normalizeWorkflowNumber,
} from '@/features/workflows/constants/workflow-status';
import { RoleBadge } from '@/features/workspaces/components/RoleBadge';
import { shortenUuid } from '@/lib/format';

interface WorkflowStepsCardProps {
  workflowId: string;
  workspaceId: string;
  status?: WorkflowStatus | null;
  steps: WorkflowStepDetailGetResult[];
  members: GetAllMemberResult[];
  membersLoading: boolean;
  currentUserId?: string | null;
  onStepAdded?: (message: string) => void;
}

export function WorkflowStepsCard({
  workflowId,
  workspaceId,
  status,
  steps,
  members,
  membersLoading,
  currentUserId,
  onStepAdded,
}: WorkflowStepsCardProps) {
  const sortedSteps = [...steps].sort(
    (a, b) => normalizeWorkflowNumber(a.stepOrder) - normalizeWorkflowNumber(b.stepOrder)
  );

  const memberMap = new Map(members.map((m) => [m.userId, m]));
  const activeMembers = members.filter((m) => m.status === 0);
  const isDraft = status === WORKFLOW_STATUS.DRAFT;
  const maxStepOrder = sortedSteps.reduce(
    (max, item) => Math.max(max, normalizeWorkflowNumber(item.stepOrder)),
    0
  );
  const nextStepOrder = maxStepOrder + 1;

  return (
    <Card>
      <CardHeader className="border-b border-slate-100">
        <CardTitle as="h2" className="text-base">
          Các bước phê duyệt tuần tự ({sortedSteps.length})
        </CardTitle>
        <CardDescription>
          Yêu cầu gửi theo quy trình này sẽ đi qua từng bước lần lượt từ bước 1 đến hết.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        {sortedSteps.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50/50 px-4 py-8 text-center">
            <ListOrdered className="h-7 w-7 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900">
              Quy trình chưa có bước phê duyệt nào.
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {isDraft
                ? 'Thêm ít nhất 1 bước phê duyệt ở biểu mẫu bên dưới để đủ điều kiện kích hoạt.'
                : 'Không thể thêm bước mới cho quy trình này.'}
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-slate-100 rounded-md border border-slate-200">
            {sortedSteps.map((step) => {
              const order = normalizeWorkflowNumber(step.stepOrder);
              const stepName = step.stepName?.trim() || 'Bước chưa đặt tên';
              const approverId = step.approvalUserId?.trim() || '';
              const memberInfo = approverId ? memberMap.get(approverId) : undefined;
              const isMe = Boolean(currentUserId && approverId === currentUserId);

              return (
                <li
                  key={step.workflowStepId ?? `${order}-${stepName}`}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold tabular-nums text-white">
                      {order}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="break-words text-sm font-semibold text-slate-900">
                        {stepName}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span>Người duyệt:</span>
                        <span
                          className="break-all font-mono tabular-nums text-slate-800"
                          title={approverId || undefined}
                        >
                          {approverId || '—'}
                        </span>
                        {memberInfo && <RoleBadge role={memberInfo.roles} />}
                        {isMe && <Badge variant="indigo">Bạn</Badge>}
                      </div>
                    </div>
                  </div>
                  {approverId && (
                    <div className="shrink-0 pl-10 sm:pl-0">
                      <CopyButton
                        value={approverId}
                        ariaLabel={`Sao chép mã người duyệt ${shortenUuid(approverId)}`}
                        idleLabel="Sao chép"
                        className="h-7 px-2 text-xs"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}

        {isDraft && (
          <AddWorkflowStepForm
            workflowId={workflowId}
            workspaceId={workspaceId}
            nextStepOrder={nextStepOrder}
            activeMembers={activeMembers}
            membersLoading={membersLoading}
            currentUserId={currentUserId}
            onStepAdded={onStepAdded}
          />
        )}
      </CardContent>
    </Card>
  );
}
