import * as React from 'react';
import { Users } from 'lucide-react';
import type { GetAllMemberResult } from '@/api/generated/model';
import { CopyButton } from '@/components/common/CopyButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  MemberStatusBadge,
  RoleBadge,
} from '@/features/workspaces/components/RoleBadge';
import { MEMBER_ROLES } from '@/features/workspaces/constants/workspace-roles';
import { formatDateTimeVi, shortenUuid } from '@/lib/format';
import { cn } from '@/lib/utils';

type RoleFilter = 'ALL' | typeof MEMBER_ROLES.OWNER | typeof MEMBER_ROLES.ADMIN | typeof MEMBER_ROLES.MEMBER;

interface MemberListTableProps {
  members: GetAllMemberResult[];
  currentUserId?: string | null;
}

export function MemberListTable({ members, currentUserId }: MemberListTableProps) {
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>('ALL');

  const counts = React.useMemo(() => {
    return {
      ALL: members.length,
      [MEMBER_ROLES.OWNER]: members.filter((m) => m.roles === MEMBER_ROLES.OWNER).length,
      [MEMBER_ROLES.ADMIN]: members.filter((m) => m.roles === MEMBER_ROLES.ADMIN).length,
      [MEMBER_ROLES.MEMBER]: members.filter((m) => m.roles === MEMBER_ROLES.MEMBER).length,
    };
  }, [members]);

  const filteredMembers = React.useMemo(() => {
    if (roleFilter === 'ALL') return members;
    return members.filter((m) => m.roles === roleFilter);
  }, [members, roleFilter]);

  const filterOptions: { value: RoleFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'Tất cả', count: counts.ALL },
    { value: MEMBER_ROLES.OWNER, label: 'Chủ sở hữu', count: counts[MEMBER_ROLES.OWNER] },
    { value: MEMBER_ROLES.ADMIN, label: 'Quản trị viên', count: counts[MEMBER_ROLES.ADMIN] },
    { value: MEMBER_ROLES.MEMBER, label: 'Thành viên', count: counts[MEMBER_ROLES.MEMBER] },
  ];

  return (
    <Card>
      <CardHeader className="space-y-3 border-b border-slate-100">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle as="h2" className="text-base">
              Danh sách thành viên ({members.length})
            </CardTitle>
            <CardDescription className="mt-1">
              Hiển thị theo Mã người dùng (User ID) từ hệ thống. Bộ lọc vai trò bên dưới lọc trực
              tiếp trên danh sách hiện có.
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc thành viên theo vai trò">
          {filterOptions.map((option) => {
            const selected = roleFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setRoleFilter(option.value)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700',
                  selected
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                )}
              >
                <span>{option.label}</span>
                <span className="font-mono tabular-nums text-slate-500">({option.count})</span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {filteredMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Users className="h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900">
              Không có thành viên nào thuộc vai trò đã chọn.
            </p>
            {roleFilter !== 'ALL' && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setRoleFilter('ALL')}
              >
                Hiển thị tất cả
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-4">Mã người dùng (User ID)</th>
                    <th className="px-4 py-2.5">Vai trò</th>
                    <th className="px-4 py-2.5">Trạng thái</th>
                    <th className="py-2.5 pl-4 text-right">Ngày tham gia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map((member) => {
                    const isCurrentUser = Boolean(currentUserId && member.userId === currentUserId);
                    return (
                      <tr key={member.userId} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="font-mono text-xs tabular-nums text-slate-800"
                              title={member.userId}
                            >
                              {member.userId}
                            </span>
                            {isCurrentUser && <Badge variant="indigo">Bạn</Badge>}
                            <CopyButton
                              value={member.userId}
                              ariaLabel={`Sao chép mã người dùng ${shortenUuid(member.userId)}`}
                              idleLabel="Sao chép"
                              className="h-7 px-2 text-xs"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <RoleBadge role={member.roles} />
                        </td>
                        <td className="px-4 py-3">
                          <MemberStatusBadge status={member.status} />
                        </td>
                        <td className="py-3 pl-4 text-right text-xs tabular-nums text-slate-600">
                          {formatDateTimeVi(member.joinedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile responsive list */}
            <div className="space-y-3 md:hidden">
              {filteredMembers.map((member) => {
                const isCurrentUser = Boolean(currentUserId && member.userId === currentUserId);
                return (
                  <div
                    key={member.userId}
                    className="space-y-2.5 rounded-md border border-slate-200 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="text-xs font-medium text-slate-500">
                          Mã người dùng (User ID)
                        </div>
                        <div className="break-all font-mono text-xs tabular-nums text-slate-900">
                          {member.userId}
                        </div>
                      </div>
                      <CopyButton
                        value={member.userId}
                        ariaLabel={`Sao chép mã người dùng ${shortenUuid(member.userId)}`}
                        idleLabel="Sao chép"
                        className="h-7 px-2 text-xs"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <RoleBadge role={member.roles} />
                      <MemberStatusBadge status={member.status} />
                      {isCurrentUser && <Badge variant="indigo">Bạn</Badge>}
                    </div>
                    <div className="text-xs tabular-nums text-slate-500">
                      Tham gia: {formatDateTimeVi(member.joinedAt)}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
