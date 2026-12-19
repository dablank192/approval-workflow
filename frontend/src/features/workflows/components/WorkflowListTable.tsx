import * as React from 'react';
import { ArrowRight, GitBranch, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WorkflowGetResult } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { WorkflowStatusBadge } from '@/features/workflows/components/WorkflowStatusBadge';
import {
  WORKFLOW_STATUS,
  normalizeWorkflowNumber,
} from '@/features/workflows/constants/workflow-status';
import { cn } from '@/lib/utils';

type StatusFilter = 'ALL' | 0 | 1 | 2;

interface WorkflowListTableProps {
  workspaceId: string;
  workflows: WorkflowGetResult[];
}

export function WorkflowListTable({ workspaceId, workflows }: WorkflowListTableProps) {
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [searchTerm, setSearchTerm] = React.useState('');

  const counts = React.useMemo(() => {
    return {
      ALL: workflows.length,
      [WORKFLOW_STATUS.DRAFT]: workflows.filter((w) => w.status === WORKFLOW_STATUS.DRAFT).length,
      [WORKFLOW_STATUS.ACTIVE]: workflows.filter((w) => w.status === WORKFLOW_STATUS.ACTIVE).length,
      [WORKFLOW_STATUS.INACTIVE]: workflows.filter((w) => w.status === WORKFLOW_STATUS.INACTIVE)
        .length,
    };
  }, [workflows]);

  const filteredWorkflows = React.useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return workflows.filter((wf) => {
      if (statusFilter !== 'ALL' && wf.status !== statusFilter) {
        return false;
      }
      if (!keyword) return true;
      const name = (wf.workflowName ?? '').toLowerCase();
      const desc = (wf.description ?? '').toLowerCase();
      return name.includes(keyword) || desc.includes(keyword);
    });
  }, [workflows, statusFilter, searchTerm]);

  const filterOptions: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'ALL', label: 'Tất cả', count: counts.ALL },
    { value: WORKFLOW_STATUS.DRAFT, label: 'Nháp', count: counts[WORKFLOW_STATUS.DRAFT] },
    { value: WORKFLOW_STATUS.ACTIVE, label: 'Hoạt động', count: counts[WORKFLOW_STATUS.ACTIVE] },
    {
      value: WORKFLOW_STATUS.INACTIVE,
      label: 'Ngưng hoạt động',
      count: counts[WORKFLOW_STATUS.INACTIVE],
    },
  ];

  const hasActiveFilter = statusFilter !== 'ALL' || searchTerm.trim().length > 0;

  return (
    <Card>
      <CardHeader className="space-y-3 border-b border-slate-100">
        <div>
          <CardTitle as="h2" className="text-base">
            Quy trình phê duyệt ({workflows.length})
          </CardTitle>
          <CardDescription className="mt-1">
            Danh sách quy trình trong workspace (mới nhất trước). Bộ lọc trạng thái và tìm kiếm hoạt
            động trực tiếp trên trang.
          </CardDescription>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc quy trình theo trạng thái">
            {filterOptions.map((option) => {
              const selected = statusFilter === option.value;
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(option.value)}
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

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo tên hoặc mô tả..."
              aria-label="Tìm quy trình theo tên hoặc mô tả"
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {filteredWorkflows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <GitBranch className="h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-900">
              Không tìm thấy quy trình phù hợp với bộ lọc.
            </p>
            {hasActiveFilter && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setStatusFilter('ALL');
                  setSearchTerm('');
                }}
              >
                Xóa bộ lọc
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
                    <th className="py-2.5 pr-4">Tên quy trình & Mô tả</th>
                    <th className="px-4 py-2.5">Trạng thái</th>
                    <th className="px-4 py-2.5">Số bước</th>
                    <th className="py-2.5 pl-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredWorkflows.map((wf) => {
                    const wfId = wf.workflowId ?? '';
                    const name = wf.workflowName?.trim() || 'Quy trình chưa đặt tên';
                    const description = wf.description?.trim() || '—';
                    const stepCount = normalizeWorkflowNumber(wf.stepCount);
                    const detailUrl = `/workspaces/${workspaceId}/workflows/${wfId}`;

                    return (
                      <tr key={wfId || name} className="hover:bg-slate-50/70">
                        <td className="max-w-md py-3 pr-4">
                          <div className="min-w-0">
                            {wfId ? (
                              <Link
                                to={detailUrl}
                                className="block truncate font-medium text-slate-900 hover:text-indigo-800 hover:underline"
                                title={name}
                              >
                                {name}
                              </Link>
                            ) : (
                              <span className="block truncate font-medium text-slate-900">
                                {name}
                              </span>
                            )}
                            <p className="mt-0.5 truncate text-xs text-slate-600" title={description}>
                              {description}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <WorkflowStatusBadge status={wf.status} />
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'text-xs font-medium tabular-nums',
                              stepCount === 0 && wf.status === WORKFLOW_STATUS.DRAFT
                                ? 'text-amber-800'
                                : 'text-slate-700'
                            )}
                          >
                            {stepCount} bước
                          </span>
                        </td>
                        <td className="py-3 pl-4 text-right">
                          {wfId && (
                            <Button asChild variant="outline" size="sm">
                              <Link to={detailUrl}>
                                <span>Chi tiết</span>
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </Link>
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile responsive list */}
            <div className="space-y-3 md:hidden">
              {filteredWorkflows.map((wf) => {
                const wfId = wf.workflowId ?? '';
                const name = wf.workflowName?.trim() || 'Quy trình chưa đặt tên';
                const description = wf.description?.trim() || '—';
                const stepCount = normalizeWorkflowNumber(wf.stepCount);
                const detailUrl = `/workspaces/${workspaceId}/workflows/${wfId}`;

                return (
                  <div
                    key={wfId || name}
                    className="space-y-2.5 rounded-md border border-slate-200 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-slate-900" title={name}>
                          {name}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{description}</p>
                      </div>
                      <WorkflowStatusBadge status={wf.status} />
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={cn(
                          'text-xs font-medium tabular-nums',
                          stepCount === 0 && wf.status === WORKFLOW_STATUS.DRAFT
                            ? 'text-amber-800'
                            : 'text-slate-600'
                        )}
                      >
                        {stepCount} bước phê duyệt
                      </span>
                      {wfId && (
                        <Button asChild variant="outline" size="sm">
                          <Link to={detailUrl}>
                            <span>Chi tiết</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </Button>
                      )}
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
