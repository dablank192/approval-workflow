import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { AppRoutes } from '@/app/router';

function renderApp(initialEntries = ['/profile']) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>
  );
}

describe('AuthGuard, Logout & AppRoutes (UC-USER-01 & UC-AUTH-03)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows bootstrap skeleton then redirects cold 401 quietly to /login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 401 }));

    renderApp(['/profile']);

    expect(screen.getByLabelText('Đang kiểm tra phiên đăng nhập')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument();
    });
    expect(
      screen.queryByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
    ).not.toBeInTheDocument();
  });

  it('renders 404 User Not Found error card with login fallback', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 404, detail: 'User Not Found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    renderApp(['/profile']);

    await waitFor(() => {
      expect(
        screen.getByText('Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại.')
      ).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Quay lại đăng nhập' })).toBeInTheDocument();
  });

  it('allows retrying on 500 error and loads user session', async () => {
    const user = userEvent.setup();
    let userMeAttempts = 0;
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        userMeAttempts += 1;
        if (userMeAttempts === 1) {
          return new Response(JSON.stringify({ status: 500, detail: 'Unknown System Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(
          JSON.stringify({
            data: {
              id: '22222222-2222-2222-2222-222222222222',
              email: 'admin@congty.vn',
              displayName: 'Trần Thị B',
            },
            message: 'success',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/v1/workspace')) {
        return new Response(JSON.stringify({ data: [], message: 'success' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('', { status: 404 });
    });

    renderApp(['/']);

    await waitFor(() => {
      expect(
        screen.getByText('Không thể tải thông tin tài khoản. Vui lòng thử lại.')
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Thử lại' }));

    await waitFor(() => {
      expect(screen.getByText('Xin chào, Trần Thị B')).toBeInTheDocument();
    });
    expect(userMeAttempts).toBe(2);
    expect(fetchMock).toHaveBeenCalled();
  });

  it('logs out via LogoutButton and returns to /login', async () => {
    const user = userEvent.setup();
    let loggedIn = true;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        if (!loggedIn) {
          return new Response('', { status: 401 });
        }
        return new Response(
          JSON.stringify({
            data: {
              id: '22222222-2222-2222-2222-222222222222',
              email: 'admin@congty.vn',
              displayName: 'Trần Thị B',
            },
            message: 'success',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/v1/auth/logout')) {
        loggedIn = false;
        return new Response(null, { status: 204 });
      }
      return new Response('', { status: 404 });
    });

    renderApp(['/profile']);

    const logoutBtn = await screen.findByRole('button', {
      name: 'Đăng xuất khỏi thiết bị này',
    });
    await user.click(logoutBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Đăng nhập' })).toBeInTheDocument();
    });
  });

  it('redirects to /login with session-expired banner when active session gets 401', async () => {
    const user = userEvent.setup();
    let expired = false;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        if (expired) {
          return new Response('', { status: 401 });
        }
        return new Response(
          JSON.stringify({
            data: {
              id: '22222222-2222-2222-2222-222222222222',
              email: 'admin@congty.vn',
              displayName: 'Trần Thị B',
            },
            message: 'success',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/v1/auth/logout')) {
        expired = true;
        return new Response('', { status: 401 });
      }
      return new Response('', { status: 404 });
    });

    renderApp(['/profile']);

    const logoutBtn = await screen.findByRole('button', {
      name: 'Đăng xuất khỏi thiết bị này',
    });
    await user.click(logoutBtn);

    await waitFor(() => {
      expect(
        screen.getByText('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
      ).toBeInTheDocument();
    });
  });
});
