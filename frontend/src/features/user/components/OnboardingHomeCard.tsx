import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CurrentUserGetResult } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface OnboardingHomeCardProps {
  user: CurrentUserGetResult;
}

const workflowSteps = [
  { label: 'Workspace', detail: 'Tổ chức nhóm & phân quyền thành viên' },
  { label: 'Workflow', detail: 'Thiết lập các bước phê duyệt tuần tự' },
  { label: 'Gửi yêu cầu', detail: 'Khởi tạo và trình duyệt yêu cầu' },
  { label: 'Phê duyệt', detail: 'Xử lý hộp thư phê duyệt tập trung' },
];

export function OnboardingHomeCard({ user }: OnboardingHomeCardProps) {
  const displayName = user.displayName?.trim() || 'bạn';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card>
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="text-xl">Xin chào, {displayName}</CardTitle>
          <CardDescription>
            Phiên làm việc của bạn đã sẵn sàng trên hệ thống Approval Workflow.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Quy trình phê duyệt trên hệ thống
            </h2>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.label}
                  className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold tabular-nums text-white">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-900">{step.label}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-md border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm leading-6 text-indigo-950">
            Hiện tại phân hệ xác thực và hồ sơ cá nhân đã hoạt động. Các phân hệ quản trị
            Workspace, Quy trình, Yêu cầu và Hộp thư phê duyệt sẽ được mở ở các đợt tiếp theo.
          </div>

          <div>
            <Button asChild>
              <Link to="/profile">
                <span>Xem hồ sơ cá nhân</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
