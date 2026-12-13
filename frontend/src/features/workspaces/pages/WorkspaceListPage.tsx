import * as React from 'react';
import { AlertCircle, ArrowRight, Plus, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog';
import { RoleBadge } from '@/features/workspaces/components/RoleBadge';
import { WorkspaceEmptyState } from '@/features/workspaces/components/WorkspaceEmptyState';
import { useMyWorkspacesQuery } from '@/features/workspaces/hooks/useWorkspaces';
import { mapWorkspaceError } from '@/lib/api-error';
import { shortenUuid } from '@/lib/format';

export function WorkspaceListPage() {
  const { workspaces, isLoading, isError, error, refetch } = useMyWorkspacesQuery();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredWorkspaces = React.useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return workspaces;
    return workspaces.filter((ws) => (ws.name ?? '').toLowerCase().includes(keyword));
  }, [workspaces, searchTerm]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Không gian làm việc của tôi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Chọn một workspace để xem thông tin tổng quan hoặc quản lý thành viên.
          </p>
        </div>

        {!isLoading && !isError && workspaces.length > 0 && (
          <Button type="button" onClick={() => setCreateOpen(true)} className="shrink-0">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo workspace</span>
          </Button>
        )}
      </div>

      {isLoading && (
        <div
          aria-label="Đang tải danh sách workspace"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2].map((item) => (
            <Card key={item}>
              <CardHeader className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-28" />
              </CardHeader>
              <CardFooter className="gap-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {isError && (
        <Alert variant="error" className="items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{mapWorkspaceError('workspaceList', error)}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            Tải lại
          </Button>
        </Alert>
      )}

      {!isLoading && !isError && workspaces.length === 0 && <WorkspaceEmptyState />}

      {!isLoading && !isError && workspaces.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm nhanh theo tên workspace..."
                aria-label="Tìm nhanh theo tên workspace"
                className="pl-9"
              />
            </div>
            <div className="text-xs font-medium tabular-nums text-slate-600">
              {filteredWorkspaces.length}/{workspaces.length} workspace
            </div>
          </div>

          {filteredWorkspaces.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm font-medium text-slate-900">
                  Không tìm thấy workspace khớp với từ khóa.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setSearchTerm('')}
                >
                  Xóa tìm kiếm
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredWorkspaces.map((ws) => {
                const id = ws.workspaceId ?? '';
                const name = ws.name?.trim() || 'Workspace chưa đặt tên';
                return (
                  <Card key={id || name} className="flex flex-col justify-between">
                    <CardHeader className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle
                          as="h2"
                          className="min-w-0 truncate text-base"
                          title={name}
                        >
                          {name}
                        </CardTitle>
                        <RoleBadge role={ws.roleInWorkspace} />
                      </div>
                      <CardDescription className="font-mono text-xs tabular-nums">
                        ID: {shortenUuid(id)}
                      </CardDescription>
                    </CardHeader>
                    <CardFooter className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      {id ? (
                        <>
                          <Button asChild variant="outline" size="sm" className="flex-1">
                            <Link to={`/workspaces/${id}`}>
                              <span>Tổng quan</span>
                            </Link>
                          </Button>
                          <Button asChild size="sm" className="flex-1">
                            <Link to={`/workspaces/${id}/members`}>
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Thành viên</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </Button>
                        </>
                      ) : null}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      <CreateWorkspaceDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
