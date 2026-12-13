import * as React from 'react';
import { Building2, Check, ChevronsUpDown, LayoutGrid, Plus } from 'lucide-react';
import { useMatch, useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog';
import { getRoleMeta } from '@/features/workspaces/constants/workspace-roles';
import { useMyWorkspacesQuery } from '@/features/workspaces/hooks/useWorkspaces';

interface WorkspaceSwitcherProps {
  onNavigate?: () => void;
}

export function WorkspaceSwitcher({ onNavigate }: WorkspaceSwitcherProps) {
  const navigate = useNavigate();
  const detailMatch = useMatch('/workspaces/:workspaceId/*');
  const activeWorkspaceId = detailMatch?.params.workspaceId;

  const { workspaces, isLoading, isError } = useMyWorkspacesQuery();
  const [createOpen, setCreateOpen] = React.useState(false);

  const activeWorkspace = activeWorkspaceId
    ? workspaces.find((item) => item.workspaceId === activeWorkspaceId) ?? null
    : null;

  const handleSelectWorkspace = (workspaceId: string) => {
    navigate(`/workspaces/${workspaceId}`);
    onNavigate?.();
  };

  if (isLoading) {
    return (
      <div className="space-y-1.5 px-1 py-0.5" aria-label="Đang tải danh sách workspace">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-full rounded-md" />
      </div>
    );
  }

  const triggerTitle = activeWorkspace?.name?.trim() || 'Chọn workspace';
  const triggerSubtitle = activeWorkspace
    ? getRoleMeta(activeWorkspace.roleInWorkspace).label
    : isError
      ? 'Không tải được danh sách'
      : workspaces.length > 0
        ? `${workspaces.length} workspace khả dụng`
        : 'Chưa có workspace';

  return (
    <>
      <div className="space-y-1.5">
        <div className="px-2 text-xs font-medium text-slate-500">Không gian làm việc</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Chuyển không gian làm việc"
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-2 text-left transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Building2 className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                <span className="min-w-0">
                  <span
                    className="block truncate text-sm font-medium leading-4 text-slate-900"
                    title={triggerTitle}
                  >
                    {triggerTitle}
                  </span>
                  <span className="mt-0.5 block truncate text-xs leading-4 text-slate-500">
                    {triggerSubtitle}
                  </span>
                </span>
              </span>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel className="text-xs font-medium text-slate-500">
              Workspace của tôi
            </DropdownMenuLabel>
            <div className="max-h-60 overflow-y-auto">
              {workspaces.length === 0 ? (
                <div className="px-2.5 py-2 text-xs text-slate-500">
                  Bạn chưa tham gia workspace nào.
                </div>
              ) : (
                workspaces.map((ws) => {
                  const id = ws.workspaceId ?? '';
                  const name = ws.name?.trim() || 'Workspace chưa đặt tên';
                  const isSelected = Boolean(id && id === activeWorkspaceId);
                  return (
                    <DropdownMenuItem
                      key={id || name}
                      disabled={!id}
                      onSelect={() => {
                        if (id) handleSelectWorkspace(id);
                      }}
                      className="justify-between gap-2"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-900" title={name}>
                          {name}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {getRoleMeta(ws.roleInWorkspace).label}
                        </span>
                      </span>
                      {isSelected && (
                        <Check className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
                      )}
                    </DropdownMenuItem>
                  );
                })
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                setCreateOpen(true);
              }}
            >
              <Plus className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Tạo workspace mới</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                navigate('/workspaces');
                onNavigate?.();
              }}
            >
              <LayoutGrid className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Tất cả workspace</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CreateWorkspaceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(newId) => {
          handleSelectWorkspace(newId);
        }}
      />
    </>
  );
}
