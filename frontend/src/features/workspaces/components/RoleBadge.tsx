import type { MemberStatus } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';
import {
  getMemberStatusMeta,
  getRoleMeta,
} from '@/features/workspaces/constants/workspace-roles';

export function RoleBadge({
  role,
  prefix,
}: {
  role?: string | null;
  prefix?: string;
}) {
  const meta = getRoleMeta(role);
  return (
    <Badge variant={meta.variant}>
      {prefix ? `${prefix}: ${meta.label}` : meta.label}
    </Badge>
  );
}

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const meta = getMemberStatusMeta(status);
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
