import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useMatch,
} from 'react-router-dom';
import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { GuestGuard } from '@/features/auth/components/GuestGuard';
import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { AccountMenu } from '@/features/user/components/AccountMenu';
import { HomePage } from '@/features/user/pages/HomePage';
import { ProfilePage } from '@/features/user/pages/ProfilePage';
import { WorkflowDetailPage } from '@/features/workflows/pages/WorkflowDetailPage';
import { WorkflowListPage } from '@/features/workflows/pages/WorkflowListPage';
import { useWorkspaceMembership } from '@/features/workspaces/hooks/useWorkspaces';
import { WorkspaceDetailPage } from '@/features/workspaces/pages/WorkspaceDetailPage';
import { WorkspaceListPage } from '@/features/workspaces/pages/WorkspaceListPage';
import { WorkspaceMembersPage } from '@/features/workspaces/pages/WorkspaceMembersPage';
import { AppShell } from '@/layouts/AppShell';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Tổng quan',
  '/workspaces': 'Không gian làm việc',
  '/profile': 'Hồ sơ cá nhân',
};

function ProtectedAppLayout() {
  const location = useLocation();
  const detailMatch = useMatch('/workspaces/:workspaceId');
  const membersMatch = useMatch('/workspaces/:workspaceId/members');
  const workflowsMatch = useMatch('/workspaces/:workspaceId/workflows');
  const workflowDetailMatch = useMatch('/workspaces/:workspaceId/workflows/:workflowId');
  const activeWorkspaceId =
    workflowDetailMatch?.params.workspaceId ??
    workflowsMatch?.params.workspaceId ??
    membersMatch?.params.workspaceId ??
    detailMatch?.params.workspaceId;

  const { user } = useCurrentUserQuery();
  const { membership } = useWorkspaceMembership(activeWorkspaceId);

  if (!user) return null;

  const workspaceLabel = membership?.name?.trim();
  let title = ROUTE_TITLES[location.pathname] ?? 'Approval Workflow';
  if (workflowDetailMatch) {
    title = workspaceLabel ? `Chi tiết quy trình · ${workspaceLabel}` : 'Chi tiết quy trình';
  } else if (workflowsMatch) {
    title = workspaceLabel ? `Quy trình · ${workspaceLabel}` : 'Quy trình phê duyệt';
  } else if (membersMatch) {
    title = workspaceLabel ? `Thành viên · ${workspaceLabel}` : 'Thành viên workspace';
  } else if (detailMatch) {
    title = workspaceLabel ? `Workspace · ${workspaceLabel}` : 'Chi tiết workspace';
  }

  return (
    <AppShell title={title} accountMenu={<AccountMenu user={user} />}>
      <Outlet />
    </AppShell>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestGuard>
            <LoginPage />
          </GuestGuard>
        }
      />
      <Route
        path="/register"
        element={
          <GuestGuard>
            <RegisterPage />
          </GuestGuard>
        }
      />

      <Route
        element={
          <AuthGuard>
            <ProtectedAppLayout />
          </AuthGuard>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/workspaces" element={<WorkspaceListPage />} />
        <Route path="/workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
        <Route path="/workspaces/:workspaceId/workflows" element={<WorkflowListPage />} />
        <Route
          path="/workspaces/:workspaceId/workflows/:workflowId"
          element={<WorkflowDetailPage />}
        />
        <Route path="/workspaces/:workspaceId/members" element={<WorkspaceMembersPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
