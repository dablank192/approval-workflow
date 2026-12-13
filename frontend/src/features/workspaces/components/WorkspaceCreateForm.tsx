import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateWorkspaceMutation } from '@/features/workspaces/hooks/useWorkspaces';
import {
  type CreateWorkspaceFormValues,
  WORKSPACE_NAME_MAX_LENGTH,
  createWorkspaceSchema,
} from '@/features/workspaces/schemas/workspace-schemas';
import { mapWorkspaceError } from '@/lib/api-error';
import { cn } from '@/lib/utils';

interface WorkspaceCreateFormProps {
  inputId?: string;
  submitLabel?: string;
  onSuccess?: (workspaceId: string, workspaceName: string) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}

export function WorkspaceCreateForm({
  inputId = 'workspace-name-input',
  submitLabel = 'Tạo workspace',
  onSuccess,
  onCancel,
  autoFocus = true,
}: WorkspaceCreateFormProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const createMutation = useCreateWorkspaceMutation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateWorkspaceFormValues>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: {
      workspaceName: '',
    },
  });

  const currentValue = watch('workspaceName') ?? '';
  const charCount = currentValue.trim().length;
  const exceedsMaxHint = charCount > WORKSPACE_NAME_MAX_LENGTH;

  const onSubmit = async (values: CreateWorkspaceFormValues) => {
    setServerError(null);
    const trimmedName = values.workspaceName.trim();
    try {
      const response = await createMutation.mutateAsync({
        data: {
          workspaceName: trimmedName,
        },
      });
      const createdId = response.data?.workspaceId;
      reset();
      if (createdId) {
        onSuccess?.(createdId, trimmedName);
      }
    } catch (error) {
      setServerError(mapWorkspaceError('workspaceCreate', error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <Alert variant="error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor={inputId}>
          Tên workspace <span className="text-red-700">*</span>
        </Label>
        <Input
          id={inputId}
          type="text"
          autoFocus={autoFocus}
          placeholder="Ví dụ: Phòng Kỹ thuật"
          aria-invalid={errors.workspaceName ? 'true' : undefined}
          aria-describedby={errors.workspaceName ? `${inputId}-error` : `${inputId}-hint`}
          disabled={createMutation.isPending}
          {...register('workspaceName')}
        />
        <div className="flex items-start justify-between gap-3 text-xs">
          {errors.workspaceName ? (
            <p id={`${inputId}-error`} role="alert" className="font-medium text-red-700">
              {errors.workspaceName.message}
            </p>
          ) : (
            <p
              id={`${inputId}-hint`}
              className={cn(exceedsMaxHint ? 'font-medium text-amber-800' : 'text-slate-600')}
            >
              {exceedsMaxHint
                ? `Tên đang vượt ${WORKSPACE_NAME_MAX_LENGTH} ký tự; hệ thống chỉ hỗ trợ tối đa ${WORKSPACE_NAME_MAX_LENGTH} ký tự.`
                : `Tối đa ${WORKSPACE_NAME_MAX_LENGTH} ký tự. Có thể trùng tên với workspace khác.`}
            </p>
          )}
          <span
            className={cn(
              'shrink-0 font-mono tabular-nums',
              exceedsMaxHint ? 'font-medium text-amber-800' : 'text-slate-500'
            )}
          >
            {charCount}/{WORKSPACE_NAME_MAX_LENGTH}
          </span>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={createMutation.isPending}
          >
            Hủy
          </Button>
        )}
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Đang tạo...</span>
            </>
          ) : (
            <span>{submitLabel}</span>
          )}
        </Button>
      </div>
    </form>
  );
}
