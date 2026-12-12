import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionProvider } from '@/features/auth/hooks/useAuthSession';
import { LoginPage } from '@/features/auth/pages/LoginPage';

function renderLoginFlow(initialEntry: string | { pathname: string; state?: unknown } = '/login') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AuthSessionProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Trang chủ đã đăng nhập</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </AuthSessionProvider>
  );
}

describe('LoginForm (UC-AUTH-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows session-expired banner when redirected from 401', () => {
    renderLoginFlow({ pathname: '/login', state: { sessionExpired: true } });
    expect(
      screen.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
    ).toBeInTheDocument();
  });

  it('toggles password visibility and validates required fields', async () => {
    const user = userEvent.setup();
    renderLoginFlow();

    const passwordInput = screen.getByLabelText('Mật khẩu *');
    expect(passwordInput).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(screen.getByText('Vui lòng nhập email.')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập mật khẩu.')).toBeInTheDocument();
  });

  it('shows BA error on 401 invalid credentials and stays on /login', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ status: 401, detail: 'Invalid Username or Password' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderLoginFlow();

    const emailInput = screen.getByLabelText(/Email/);
    await user.type(emailInput, 'wrong@congty.vn');
    await user.type(screen.getByLabelText('Mật khẩu *'), 'badpass');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    await waitFor(() => {
      expect(screen.getByText('Email hoặc mật khẩu không chính xác.')).toBeInTheDocument();
    });
    expect(emailInput).toHaveValue('wrong@congty.vn');
  });

  it('disables submit while pending and navigates to / on 200', async () => {
    const user = userEvent.setup();
    let resolveLogin!: (value: Response) => void;
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    renderLoginFlow();

    await user.type(screen.getByLabelText(/Email/), 'ok@congty.vn');
    await user.type(screen.getByLabelText('Mật khẩu *'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));

    const pendingBtn = await screen.findByRole('button', { name: 'Đang đăng nhập...' });
    expect(pendingBtn).toBeDisabled();

    resolveLogin(
      new Response(
        JSON.stringify({
          data: { userId: '11111111-1111-1111-1111-111111111111' },
          message: 'success',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    await waitFor(() => {
      expect(screen.getByText('Trang chủ đã đăng nhập')).toBeInTheDocument();
    });
  });
});
