import * as React from 'react';
import { ChevronDown, Loader2, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePostApiV1AuthLogout } from '@/api/generated/auth-logout/auth-logout';
import type { CurrentUserGetResult } from '@/api/generated/model';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useClearClientSession } from '@/features/auth/hooks/useAuthSession';
import { mapAuthUserError } from '@/lib/api-error';

interface AccountMenuProps {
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

export function AccountMenu({ user }: AccountMenuProps) {
  const navigate = useNavigate();
  const clearClientSession = useClearClientSession();
  const logoutMutation = usePostApiV1AuthLogout();
  const [logoutError, setLogoutError] = React.useState<string | null>(null);

  const displayName = user.displayName?.trim() || 'Người dùng';
  const email = user.email?.trim() || '—';
  const initials = getInitials(user.displayName, user.email);

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logoutMutation.mutateAsync();
      clearClientSession();
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(mapAuthUserError('logout', error));
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex max-w-[220px] cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left text-sm transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          aria-label="Mở menu tài khoản"
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white"
          >
            {initials}
          </span>
          <span className="truncate font-medium text-slate-800" title={displayName}>
            {displayName}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-0.5">
            <span className="truncate font-medium text-slate-900" title={displayName}>
              {displayName}
            </span>
            <span className="truncate text-xs text-slate-600" title={email}>
              {email}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/profile')}>
          <User className="h-4 w-4 text-slate-600" aria-hidden="true" />
          <span>Hồ sơ cá nhân</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {logoutError && (
          <div role="alert" className="px-2.5 py-1.5 text-xs font-medium text-red-700">
            {logoutError}
          </div>
        )}
        <DropdownMenuItem
          disabled={logoutMutation.isPending}
          onSelect={(event) => {
            event.preventDefault();
            void handleLogout();
          }}
          className="text-red-700 focus:bg-red-50 focus:text-red-800"
        >
          {logoutMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
