import * as React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useUserLookup } from '@/features/user/hooks/useUserLookup';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useUserLookup (UC-USER-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not fetch when WorkspaceId is empty or both criteria are provided', () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');

    const { result: emptyWs } = renderHook(
      () =>
        useUserLookup({
          workspaceId: '00000000-0000-0000-0000-000000000000',
          userEmail: 'a@congty.vn',
        }),
      { wrapper: createWrapper() }
    );
    expect(emptyWs.current.isValidParams).toBe(false);

    const { result: bothCriteria } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
          userEmail: 'a@congty.vn',
        }),
      { wrapper: createWrapper() }
    );
    expect(bothCriteria.current.isValidParams).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns foundUser on 200 hit and notFound=true when data is null (UC-USER-02.A1)', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: {
              userId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
              displayName: 'Lê Văn C',
              email: 'c@congty.vn',
              isWorkspaceMember: false,
            },
            message: 'success',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: null, message: 'success' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    const { result: hitResult } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userEmail: 'c@congty.vn',
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(hitResult.current.isSuccess).toBe(true));
    expect(hitResult.current.foundUser?.displayName).toBe('Lê Văn C');
    expect(hitResult.current.notFound).toBe(false);

    const { result: missResult } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userEmail: 'missing@congty.vn',
        }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(missResult.current.isSuccess).toBe(true));
    expect(missResult.current.foundUser).toBeNull();
    expect(missResult.current.notFound).toBe(true);
  });

  it('maps 403 / 404 / 400 lookup errors to Gate 0 BA messages', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: 403, detail: 'Invalid User Lookup' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: 404, detail: 'Workspace not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ status: 400, detail: 'User not belong in the Workspace' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      );

    const { result: r403 } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userEmail: 'x@congty.vn',
        }),
      { wrapper: createWrapper() }
    );
    await waitFor(() => expect(r403.current.isError).toBe(true));
    expect(r403.current.errorMessage).toBe(
      'Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID).'
    );

    const { result: r404 } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userEmail: 'x@congty.vn',
        }),
      { wrapper: createWrapper() }
    );
    await waitFor(() => expect(r404.current.isError).toBe(true));
    expect(r404.current.errorMessage).toBe('Không tìm thấy không gian làm việc.');

    const { result: r400 } = renderHook(
      () =>
        useUserLookup({
          workspaceId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          userEmail: 'x@congty.vn',
        }),
      { wrapper: createWrapper() }
    );
    await waitFor(() => expect(r400.current.isError).toBe(true));
    expect(r400.current.errorMessage).toBe(
      'Bạn không có quyền tra cứu thành viên trong không gian làm việc này.'
    );
  });
});
