import * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { RoleBadge } from '@/features/workspaces/components/RoleBadge';
import { cn } from '@/lib/utils';

interface WorkspaceHeaderProps {
  workspaceId: string;
  workspaceName?: string | null;
  roleInWorkspace?: string | null;
  actions?: React.ReactNode;
}

export function WorkspaceHeader({
  workspaceId,
  workspaceName,
  roleInWorkspace,
  actions,
}: WorkspaceHeaderProps) {
  const displayName = workspaceName?.trim() || 'Không gian làm việc';

  return (
    <div className="space-y-4 border-b border-slate-200 pb-4">
      <div>
        <Link
          to="/workspaces"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Danh sách workspace</span>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:min-h-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h1
            className="min-w-0 truncate text-xl font-semibold tracking-tight text-slate-900"
            title={displayName}
          >
            {displayName}
          </h1>
          {roleInWorkspace && <RoleBadge role={roleInWorkspace} prefix="Vai trò" />}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      <nav aria-label="Điều hướng trong workspace" className="flex flex-wrap items-center gap-2 pt-1">
        <NavLink
          to={`/workspaces/${workspaceId}`}
          end
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-indigo-50 text-indigo-900'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )
          }
        >
          Tổng quan
        </NavLink>
        <NavLink
          to={`/workspaces/${workspaceId}/workflows`}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-indigo-50 text-indigo-900'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )
          }
        >
          Quy trình
        </NavLink>
        <NavLink
          to={`/workspaces/${workspaceId}/members`}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-indigo-50 text-indigo-900'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )
          }
        >
          Thành viên
        </NavLink>
      </nav>
    </div>
  );
}
