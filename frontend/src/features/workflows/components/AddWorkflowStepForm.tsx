import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { GetAllMemberResult } from '@/api/generated/model';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAddWorkflowStepMutation } from '@/features/workflows/hooks/useWorkflows';
import {
  type AddWorkflowStepFormValues,
  WORKFLOW_NAME_MAX_LENGTH,
  addWorkflowStepSchema,
} from '@/features/workflows/schemas/workflow-schemas';
import { getRoleMeta } from '@/features/workspaces/constants/workspace-roles';
import { mapWorkflowError } from '@/lib/api-error';
import { cn } from '@/lib/utils';

interface AddWorkflowStepFormProps {
  workflowId: string;
  workspaceId: string;
  nextStepOrder: number;
  activeMembers: GetAllMemberResult[];
  membersLoading: boolean;
  currentUserId?: string | null;
  onStepAdded?: (message: string) => void;
}

export function AddWorkflowStepForm({
  workflowId,
  workspaceId,
  nextStepOrder,
  activeMembers,
  membersLoading,
  currentUserId,
  onStepAdded,
}: AddWorkflowStepFormProps) {
  const idPrefix = React.useId();
  const stepNameId = `${idPrefix}-step-name`;
  const approverId = `${idPrefix}-approver`;

  const [serverError, setServerError] = React.useState<string | null>(null);
  const addStepMutation = useAddWorkflowStepMutation(workflowId, workspaceId);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<AddWorkflowStepFormValues>({
    resolver: zodResolver(addWorkflowStepSchema),
    defaultValues: {
      name: '',
      approvedUserId: '',
    },
  });

  const currentStepName = watch('name') ?? '';
  const charCount = currentStepName.trim().length;
  const exceedsMaxHint = charCount > WORKFLOW_NAME_MAX_LENGTH;

  const onSubmit = async (values: AddWorkflowStepFormValues) => {
    setServerError(null);
    try {
      await addStepMutation.mutateAsync({
        data: {
          workflowId,
          approvedUserId: values.approvedUserId,
          name: values.name.trim(),
        },
      });
      reset({ name: '', approvedUserId: '' });
      onStepAdded?.('Đã thêm bước phê duyệt vào quy trình.');
    } catch (error) {
      setServerError(mapWorkflowError('workflowStepAdd', error));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
    >
      <div>
        <h3 className="text-sm font-semibold text-slate-900">
          Thêm bước phê duyệt mới (Bước #{nextStepOrder})
        </h3>
        <p className="mt-0.5 text-xs text-slate-600">
          Lưu ý: Hệ thống hiện chưa hỗ trợ sửa hoặc xóa bước sau khi đã thêm.
        </p>
      </div>

      {serverError && (
        <Alert variant="error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={stepNameId}>
            Tên bước phê duyệt <span className="text-red-700">*</span>
          </Label>
          <Input
            id={stepNameId}
            type="text"
            placeholder="Ví dụ: Trưởng bộ phận duyệt"
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? `${stepNameId}-error` : `${stepNameId}-hint`}
            disabled={addStepMutation.isPending}
            {...register('name')}
          />
          <div className="flex items-start justify-between gap-2 text-xs">
            {errors.name ? (
              <p id={`${stepNameId}-error`} role="alert" className="font-medium text-red-700">
                {errors.name.message}
              </p>
            ) : (
              <p
                id={`${stepNameId}-hint`}
                className={cn(exceedsMaxHint ? 'font-medium text-amber-800' : 'text-slate-600')}
              >
                Tối đa {WORKFLOW_NAME_MAX_LENGTH} ký tự.
              </p>
            )}
            <span
              className={cn(
                'shrink-0 font-mono tabular-nums',
                exceedsMaxHint ? 'font-medium text-amber-800' : 'text-slate-500'
              )}
            >
              {charCount}/{WORKFLOW_NAME_MAX_LENGTH}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={approverId}>
            Người phê duyệt <span className="text-red-700">*</span>
          </Label>
          <select
            id={approverId}
            aria-invalid={errors.approvedUserId ? 'true' : undefined}
            aria-describedby={errors.approvedUserId ? `${approverId}-error` : `${approverId}-hint`}
            disabled={addStepMutation.isPending || membersLoading}
            className={cn(
              'flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-150 focus-visible:border-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-indigo-700/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 aria-invalid:border-red-600 aria-invalid:focus-visible:outline-red-600/20'
            )}
            {...register('approvedUserId')}
          >
            <option value="">
              {membersLoading ? 'Đang tải danh sách thành viên...' : '-- Chọn thành viên Active --'}
            </option>
            {activeMembers.map((member) => {
              const roleLabel = getRoleMeta(member.roles).label;
              const isMe = Boolean(currentUserId && member.userId === currentUserId);
              return (
                <option key={member.userId} value={member.userId}>
                  {member.userId} · {roleLabel}
                  {isMe ? ' (Bạn)' : ''}
                </option>
              );
            })}
          </select>
          {errors.approvedUserId ? (
            <p id={`${approverId}-error`} role="alert" className="text-xs font-medium text-red-700">
              {errors.approvedUserId.message}
            </p>
          ) : (
            <p id={`${approverId}-hint`} className="text-xs text-slate-600">
              Hiển thị các thành viên đang hoạt động trong workspace theo Mã người dùng (User ID).
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={addStepMutation.isPending || membersLoading}>
          {addStepMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang thêm bước...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm bước #{nextStepOrder}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
