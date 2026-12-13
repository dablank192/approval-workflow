import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionProvider } from '@/features/auth/hooks/useAuthSession';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';

function renderRegisterFlow() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <AuthSessionProvider>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/register']}>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </AuthSessionProvider>
  );
}

describe('RegisterForm (UC-AUTH-01)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows Vietnamese client validation errors when fields are empty', async () => {
    const user = userEvent.setup();
    renderRegisterFlow();

    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    expect(screen.getByText('Vui lòng nhập tên hiển thị.')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập email.')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập mật khẩu.')).toBeInTheDocument();
  });

  it('navigates to /login with success banner after 201 registration', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: { userId: '11111111-1111-1111-1111-111111111111' },
          message: 'Account created successfully',
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderRegisterFlow();

    await user.type(screen.getByLabelText(/Tên hiển thị/), 'Nguyễn Văn A');
    await user.type(screen.getByLabelText(/Email/), 'user@congty.vn');
    await user.type(screen.getByLabelText('Mật khẩu *'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    await waitFor(() => {
      expect(
        screen.getByText('Tạo tài khoản thành công. Vui lòng đăng nhập để tiếp tục.')
      ).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/auth/register',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      })
    );
  });

  it('maps 406 duplicate email and preserves form data', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ status: 406, detail: 'Email is invalid or duplicate' }),
        { status: 406, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderRegisterFlow();

    await user.type(screen.getByLabelText(/Tên hiển thị/), 'Nguyễn Văn A');
    const emailInput = screen.getByLabelText(/Email/);
    await user.type(emailInput, 'dup@congty.vn');
    await user.type(screen.getByLabelText('Mật khẩu *'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    await waitFor(() => {
      expect(
        screen.getByText('Email này đã được sử dụng. Vui lòng dùng email khác.')
      ).toBeInTheDocument();
    });

    expect(emailInput).toHaveValue('dup@congty.vn');
    expect(emailInput).toHaveFocus();
  });

  it('maps 500 DB constraint error to BA message', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 500, detail: 'Unknown System Error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    renderRegisterFlow();

    await user.type(screen.getByLabelText(/Tên hiển thị/), 'A'.repeat(205));
    await user.type(screen.getByLabelText(/Email/), 'long@congty.vn');
    await user.type(screen.getByLabelText('Mật khẩu *'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Đăng ký' }));

    await waitFor(() => {
      expect(
        screen.getByText('Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau.')
      ).toBeInTheDocument();
    });
  });
});
