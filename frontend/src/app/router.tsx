import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { GuestGuard } from '@/features/auth/components/GuestGuard';
import { useCurrentUserQuery } from '@/features/auth/hooks/useAuthSession';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { AccountMenu } from '@/features/user/components/AccountMenu';
import { HomePage } from '@/features/user/pages/HomePage';
import { ProfilePage } from '@/features/user/pages/ProfilePage';
import { AppShell } from '@/layouts/AppShell';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Tổng quan',
  '/profile': 'Hồ sơ cá nhân',
};

function ProtectedAppLayout() {
  const location = useLocation();
  const { user } = useCurrentUserQuery();
  const title = ROUTE_TITLES[location.pathname] ?? 'Approval Workflow';

  if (!user) return null;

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
