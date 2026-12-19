import * as React from 'react';
import { Building2, CheckSquare, GitBranch, Home, Info, Menu, User, Users, X } from 'lucide-react';
import { NavLink, useMatch } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { WorkspaceSwitcher } from '@/features/workspaces/components/WorkspaceSwitcher';
import { cn } from '@/lib/utils';

interface AppShellProps {
  title: string;
  accountMenu: React.ReactNode;
  children: React.ReactNode;
}

const navItems = [
  { to: '/', label: 'Tổng quan', icon: Home, end: true },
  { to: '/workspaces', label: 'Không gian làm việc', icon: Building2, end: true },
  { to: '/profile', label: 'Hồ sơ cá nhân', icon: User, end: false },
];

export function AppShell({ title, accountMenu, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const workspaceMatch = useMatch('/workspaces/:workspaceId/*');
  const activeWorkspaceId = workspaceMatch?.params.workspaceId;

  React.useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150',
      isActive
        ? 'bg-indigo-50 text-indigo-900'
        : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
    );

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
        <div className="flex items-center gap-2.5 text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight">Approval Workflow</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Đóng menu điều hướng"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="border-b border-slate-200 px-3 py-3">
        <WorkspaceSwitcher onNavigate={() => setMobileOpen(false)} />
      </div>

      <nav aria-label="Điều hướng chính" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          <div className="px-2 pb-1 text-xs font-medium text-slate-500">Điều hướng</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {activeWorkspaceId && (
          <div className="space-y-1">
            <div className="px-2 pb-1 text-xs font-medium text-slate-500">Trong workspace</div>
            <NavLink
              to={`/workspaces/${activeWorkspaceId}`}
              end
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Thông tin chung</span>
            </NavLink>
            <NavLink
              to={`/workspaces/${activeWorkspaceId}/workflows`}
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <GitBranch className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Quy trình</span>
            </NavLink>
            <NavLink
              to={`/workspaces/${activeWorkspaceId}/members`}
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Thành viên</span>
            </NavLink>
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-slate-200 bg-rail md:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 transition-opacity duration-150"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-rail shadow-lg transition-transform duration-150 ease-out">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="truncate text-sm font-semibold text-slate-900" title={title}>
              {title}
            </span>
          </div>
          <div className="shrink-0">{accountMenu}</div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
