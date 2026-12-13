import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceMembersPage } from '@/features/workspaces/pages/WorkspaceMembersPage';
import { renderWithProviders } from '@/test/test-utils';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const WS_ID = '11111111-1111-1111-1111-111111111111';
const OWNER_ID = 'aaaa1111-1111-1111-1111-111111111111';
const MEMBER_ID = 'bbbb2222-2222-2222-2222-222222222222';
const CANDIDATE_ID = 'cccc3333-3333-3333-3333-333333333333';

describe('WorkspaceMembersPage (UC-WS-05 & UC-WS-04 + UC-USER-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('hides Add Member action for Member role and filters roles purely client-side (OBS-WS-04)', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        return jsonResponse({
          data: { id: MEMBER_ID, email: 'member@congty.vn', displayName: 'Thành Viên' },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: WS_ID, name: 'Phòng Kỹ thuật', roleInWorkspace: 'M' }],
          message: 'success',
        });
      }
      if (url.includes('/api/v1/workspace/members')) {
        expect(url).not.toContain('Roles=');
        return jsonResponse({
          data: [
            { userId: OWNER_ID, roles: 'O', status: 0, joinedAt: '2026-12-13T10:00:00Z' },
            { userId: MEMBER_ID, roles: 'M', status: 0, joinedAt: '2026-12-13T11:00:00Z' },
          ],
          message: 'Success',
        });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/members" element={<WorkspaceMembersPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/members`] }
    );

    expect(await screen.findByText('Danh sách thành viên (2)')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Thêm thành viên' })).not.toBeInTheDocument();
    expect(screen.getAllByText('Bạn').length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /Chủ sở hữu/ }));
    expect(screen.getAllByText(OWNER_ID).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(MEMBER_ID)).not.toBeInTheDocument();
    expect(
      fetchMock.mock.calls.filter(([req]) => String(req).includes('/api/v1/workspace/members'))
    ).toHaveLength(1);
  });

  it('allows Owner to lookup user (UC-USER-02), assign Admin/Member role (BR-WS-05), and add member (UC-WS-04)', async () => {
    const user = userEvent.setup();
    let memberAdded = false;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        return jsonResponse({
          data: { id: OWNER_ID, email: 'owner@congty.vn', displayName: 'Chủ Sở Hữu' },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: WS_ID, name: 'Phòng Kỹ thuật', roleInWorkspace: 'O' }],
          message: 'success',
        });
      }
      if (url.includes('/api/v1/workspace/members')) {
        return jsonResponse({
          data: memberAdded
            ? [
                { userId: OWNER_ID, roles: 'O', status: 0, joinedAt: '2026-12-13T10:00:00Z' },
                { userId: CANDIDATE_ID, roles: 'A', status: 0, joinedAt: '2026-12-13T12:00:00Z' },
              ]
            : [{ userId: OWNER_ID, roles: 'O', status: 0, joinedAt: '2026-12-13T10:00:00Z' }],
          message: 'Success',
        });
      }
      if (url.includes('/api/v1/user/lookup')) {
        return jsonResponse({
          data: {
            userId: CANDIDATE_ID,
            displayName: 'Trần Thị Bình',
            email: 'binh@congty.vn',
            isWorkspaceMember: false,
          },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace/new-member') && init?.method === 'POST') {
        expect(JSON.parse(String(init.body))).toEqual({
          workspaceId: WS_ID,
          newMemberId: CANDIDATE_ID,
          roles: 'A',
        });
        memberAdded = true;
        return jsonResponse({ data: { userId: CANDIDATE_ID }, message: 'Member added successfully' }, 201);
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/members" element={<WorkspaceMembersPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/members`] }
    );

    const addBtn = await screen.findByRole('button', { name: 'Thêm thành viên' });
    await user.click(addBtn);

    expect(screen.queryByRole('radio', { name: /Chủ sở hữu/ })).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Email người dùng'), 'binh@congty.vn');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));

    expect(await screen.findByText('Trần Thị Bình')).toBeInTheDocument();
    expect(screen.getByText('Sẵn sàng thêm')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /Quản trị viên/ }));
    await user.click(screen.getByRole('button', { name: 'Thêm vào workspace' }));

    expect(await screen.findByText('Đã thêm thành viên vào workspace.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Danh sách thành viên (2)')).toBeInTheDocument();
    });
  });

  it('blocks submit when lookup user is already a member and maps 403 Member already exised safely', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        return jsonResponse({
          data: { id: OWNER_ID, email: 'owner@congty.vn', displayName: 'Chủ Sở Hữu' },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: WS_ID, name: 'Phòng Kỹ thuật', roleInWorkspace: 'O' }],
          message: 'success',
        });
      }
      if (url.includes('/api/v1/workspace/members')) {
        return jsonResponse({
          data: [{ userId: OWNER_ID, roles: 'O', status: 0, joinedAt: '2026-12-13T10:00:00Z' }],
          message: 'Success',
        });
      }
      if (url.includes('/api/v1/user/lookup')) {
        return jsonResponse({
          data: {
            userId: CANDIDATE_ID,
            displayName: 'Đã Tham Gia',
            email: 'existing@congty.vn',
            isWorkspaceMember: true,
          },
          message: 'success',
        });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/members" element={<WorkspaceMembersPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/members`] }
    );

    await user.click(await screen.findByRole('button', { name: 'Thêm thành viên' }));
    await user.type(screen.getByLabelText('Email người dùng'), 'existing@congty.vn');
    await user.click(screen.getByRole('button', { name: 'Tìm kiếm' }));

    expect(await screen.findByText('Đã là thành viên')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thêm vào workspace' })).toBeDisabled();
  });

  it('shows Gate 0 404 User Not Found message when user has no access to members list (UC-WS-05.E1)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/user/me')) {
        return jsonResponse({
          data: { id: OWNER_ID, email: 'owner@congty.vn', displayName: 'Chủ Sở Hữu' },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({ data: [], message: 'success' });
      }
      if (url.includes('/api/v1/workspace/members')) {
        return jsonResponse({ status: 404, detail: 'User Not Found' }, 404);
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/members" element={<WorkspaceMembersPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/members`] }
    );

    expect(
      await screen.findByText('Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên.')
    ).toBeInTheDocument();
  });
});
