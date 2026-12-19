import type { WorkflowStatus } from '@/api/generated/model';

export const WORKFLOW_STATUS = {
  DRAFT: 0,
  ACTIVE: 1,
  INACTIVE: 2,
} as const;

export type WorkflowStatusCode = (typeof WORKFLOW_STATUS)[keyof typeof WORKFLOW_STATUS];

export function normalizeWorkflowNumber(value?: number | string | null): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

export function getWorkflowStatusMeta(status?: WorkflowStatus | null): {
  code: number | null;
  label: string;
  variant: 'warning' | 'success' | 'neutral';
} {
  switch (status) {
    case WORKFLOW_STATUS.DRAFT:
      return { code: 0, label: 'Nháp', variant: 'warning' };
    case WORKFLOW_STATUS.ACTIVE:
      return { code: 1, label: 'Hoạt động', variant: 'success' };
    case WORKFLOW_STATUS.INACTIVE:
      return { code: 2, label: 'Ngưng hoạt động', variant: 'neutral' };
    default:
      return { code: null, label: 'Không xác định', variant: 'neutral' };
  }
}
