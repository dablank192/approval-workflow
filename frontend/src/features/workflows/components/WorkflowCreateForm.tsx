import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useCreateWorkflowMutation } from '@/features/workflows/hooks/useWorkflows';
import {
  type CreateWorkflowFormValues,
  WORKFLOW_NAME_MAX_LENGTH,
  createWorkflowSchema,
} from '@/features/workflows/schemas/workflow-schemas';
import { mapWorkflowError } from '@/lib/api-error';
import { cn } from '@/lib/utils';

interface WorkflowCreateFormProps {
  workspaceId: string;
  idPrefix?: string;
  submitLabel?: string;
  autoFocus?: boolean;
  onSuccess?: (workflowId: string) => void;
  onCancel?: () => void;
}

export function WorkflowCreateForm({
  workspaceId,
  idPrefix,
  submitLabel = 'Tạo quy trình',
  autoFocus = true,
  onSuccess,
  onCancel,
}: WorkflowCreateFormProps) {
  const generatedId = React.useId();
  const prefix = idPrefix ?? generatedId;
  const nameId = `${prefix}-name`;
  const descId = `${prefix}-description`;

  const [serverError, setServerError] = React.useState<string | null>(null);
  const createMutation = useCreateWorkflowMutation(workspaceId);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateWorkflowFormValues>({
    resolver: zodResolver(createWorkflowSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const currentName = watch('name') ?? '';
  const charCount = currentName.trim().length;
  const exceedsMaxHint = charCount > WORKFLOW_NAME_MAX_LENGTH;

  const onSubmit = async (values: CreateWorkflowFormValues) => {
    setServerError(null);
    try {
      const response = await createMutation.mutateAsync({
        data: {
          workspaceId,
          name: values.name.trim(),
          description: values.description.trim(),
        },
      });
      const createdWorkflowId = response.data?.workflowId;
      reset();
      if (createdWorkflowId) {
        onSuccess?.(createdWorkflowId);
      }
    } catch (error) {
      setServerError(mapWorkflowError('workflowCreate', error));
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
        <Label htmlFor={nameId}>
          Tên quy trình <span className="text-red-700">*</span>
        </Label>
        <Input
          id={nameId}
          type="text"
          autoFocus={autoFocus}
          placeholder="Ví dụ: Phê duyệt mua sắm thiết bị"
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? `${nameId}-error` : `${nameId}-hint`}
          disabled={createMutation.isPending}
          {...register('name')}
        />
        <div className="flex items-start justify-between gap-3 text-xs">
          {errors.name ? (
            <p id={`${nameId}-error`} role="alert" className="font-medium text-red-700">
              {errors.name.message}
            </p>
          ) : (
            <p
              id={`${nameId}-hint`}
              className={cn(exceedsMaxHint ? 'font-medium text-amber-800' : 'text-slate-600')}
            >
              {exceedsMaxHint
                ? `Tên đang vượt ${WORKFLOW_NAME_MAX_LENGTH} ký tự; hệ thống hỗ trợ tối đa ${WORKFLOW_NAME_MAX_LENGTH} ký tự.`
                : `Tên duy nhất trong workspace, tối đa ${WORKFLOW_NAME_MAX_LENGTH} ký tự.`}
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
        <Label htmlFor={descId}>
          Mô tả <span className="text-red-700">*</span>
        </Label>
        <Textarea
          id={descId}
          rows={3}
          placeholder="Mô tả ngắn mục đích và phạm vi áp dụng của quy trình..."
          aria-invalid={errors.description ? 'true' : undefined}
          aria-describedby={errors.description ? `${descId}-error` : undefined}
          disabled={createMutation.isPending}
          {...register('description')}
        />
        {errors.description && (
          <p id={`${descId}-error`} role="alert" className="text-xs font-medium text-red-700">
            {errors.description.message}
          </p>
        )}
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
