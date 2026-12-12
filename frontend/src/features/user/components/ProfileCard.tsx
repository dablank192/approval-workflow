import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import type { CurrentUserGetResult } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { LogoutButton } from '@/features/auth/components/LogoutButton';

interface ProfileCardProps {
  user: CurrentUserGetResult;
}

function getInitials(displayName?: string | null, email?: string | null): string {
  const source = (displayName ?? email ?? 'N').trim();
  if (!source) return 'N';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileCard({ user }: ProfileCardProps) {
  const [copied, setCopied] = React.useState(false);

  const displayName = user.displayName?.trim() || '—';
  const email = user.email?.trim() || '—';
  const userId = user.id?.trim() || '—';
  const initials = getInitials(user.displayName, user.email);

  const handleCopyId = async () => {
    if (!user.id || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(user.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-slate-600">
          Thông tin định danh tài khoản và trạng thái phiên làm việc hiện tại.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4 space-y-0">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <CardTitle as="h2" className="truncate text-base" title={displayName}>
              {displayName}
            </CardTitle>
            <CardDescription className="truncate" title={email}>
              {email}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <Separator />
          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-medium text-slate-500">Tên hiển thị</dt>
              <dd className="mt-1 break-words text-sm font-medium text-slate-900">{displayName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-1 break-words text-sm text-slate-900">{email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Mã người dùng (User ID)</dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span className="break-all font-mono text-sm tabular-nums text-slate-800">
                  {userId}
                </span>
                {user.id && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopyId()}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sao chép ID</span>
                      </>
                    )}
                  </Button>
                )}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Phiên đăng nhập</CardTitle>
          <CardDescription>
            Phiên làm việc có hiệu lực tối đa 30 phút kể từ lần đăng nhập gần nhất.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LogoutButton label="Đăng xuất khỏi thiết bị này" />
        </CardContent>
      </Card>
    </div>
  );
}
