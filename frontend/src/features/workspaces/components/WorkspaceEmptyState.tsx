import * as React from 'react';
import { Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { WorkspaceCreateForm } from '@/features/workspaces/components/WorkspaceCreateForm';

interface WorkspaceEmptyStateProps {
  onCreated?: (workspaceId: string) => void;
}

export function WorkspaceEmptyState({ onCreated }: WorkspaceEmptyStateProps) {
  const navigate = useNavigate();
  const inputId = React.useId();

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mx-auto max-w-lg space-y-6 py-2">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Bạn chưa tham gia workspace nào
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Tạo không gian làm việc đầu tiên để tổ chức thành viên và quy trình phê duyệt, hoặc
              chờ Quản trị viên thêm tài khoản của bạn vào nhóm hiện có.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <WorkspaceCreateForm
              inputId={inputId}
              submitLabel="Tạo workspace đầu tiên"
              autoFocus={false}
              onSuccess={(workspaceId) => {
                if (onCreated) {
                  onCreated(workspaceId);
                } else {
                  navigate(`/workspaces/${workspaceId}`, {
                    state: { justCreated: true },
                  });
                }
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
