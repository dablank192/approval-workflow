import { GitBranch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { WorkflowCreateForm } from '@/features/workflows/components/WorkflowCreateForm';

interface WorkflowEmptyStateProps {
  workspaceId: string;
}

export function WorkflowEmptyState({ workspaceId }: WorkflowEmptyStateProps) {
  const navigate = useNavigate();

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mx-auto max-w-lg space-y-6 py-2">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700">
              <GitBranch className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Workspace này chưa có quy trình phê duyệt
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Tạo quy trình đầu tiên ở trạng thái Nháp, sau đó thêm các bước duyệt tuần tự và kích
              hoạt để bắt đầu tiếp nhận yêu cầu.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <WorkflowCreateForm
              workspaceId={workspaceId}
              submitLabel="Tạo quy trình đầu tiên"
              autoFocus={false}
              onSuccess={(workflowId) => {
                navigate(`/workspaces/${workspaceId}/workflows/${workflowId}`, {
                  state: { justCreated: true },
                });
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
