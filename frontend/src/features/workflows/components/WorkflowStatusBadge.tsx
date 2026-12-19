import type { WorkflowStatus } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';
import { getWorkflowStatusMeta } from '@/features/workflows/constants/workflow-status';

export function WorkflowStatusBadge({ status }: { status?: WorkflowStatus | null }) {
  const meta = getWorkflowStatusMeta(status);
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
