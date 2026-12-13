import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceListPage } from '@/features/workspaces/pages/WorkspaceListPage';
import { renderWithProviders } from '@/test/test-utils';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('WorkspaceListPage (UC-WS-01 & UC-WS-02)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows empty state with embedded create form and creates first workspace (UC-WS-02.A1 & UC-WS-01)', async () => {
    const user = userEvent.setup();
    const createdId = 'aaaaaaaa-1111-2222-3333-444444444444';

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/workspace') && (!init?.method || init.method === 'GET')) {
        return jsonResponse({ data: [], message: 'success' });
      }
      if (url.endsWith('/api/v1/workspace/new') && init?.method === 'POST') {
        expect(JSON.parse(String(init.body))).toEqual({ workspaceName: 'Phòng Kỹ thuật' });
        return jsonResponse({ data: { workspaceId: createdId }, message: 'Workspace created successfully' }, 201);
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces" element={<WorkspaceListPage />} />
        <Route path="/workspaces/:workspaceId" element={<div>Đã mở workspace {createdId}</div>} />
      </Routes>,
      { initialEntries: ['/workspaces'] }
    );

    expect(await screen.findByText('Bạn chưa tham gia workspace nào')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tạo workspace đầu tiên' }));
    expect(await screen.findByText('Vui lòng nhập tên workspace.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Tên workspace/), 'Phòng Kỹ thuật');
    await user.click(screen.getByRole('button', { name: 'Tạo workspace đầu tiên' }));

    await waitFor(() => {
      expect(screen.getByText(`Đã mở workspace ${createdId}`)).toBeInTheDocument();
    });
    expect(
      fetchMock.mock.calls.filter(([req, init]) =>
        String(req).endsWith('/api/v1/workspace/new') && init?.method === 'POST'
      )
    ).toHaveLength(1);
    expect(
      fetchMock.mock.calls.filter(([req]) => String(req).endsWith('/api/v1/workspace')).length
    ).toBeGreaterThanOrEqual(2);
  });

  it('lists workspaces with Vietnamese role labels and supports client-side search filter', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({
        data: [
          { workspaceId: '11111111-1111-1111-1111-111111111111', name: 'Phòng Kỹ thuật', roleInWorkspace: 'O' },
          { workspaceId: '22222222-2222-2222-2222-222222222222', name: 'Phòng Kế toán', roleInWorkspace: 'A' },
          { workspaceId: '33333333-3333-3333-3333-333333333333', name: 'Dự án Alpha', roleInWorkspace: 'M' },
        ],
        message: 'success',
      })
    );

    renderWithProviders(<WorkspaceListPage />, { initialEntries: ['/workspaces'] });

    expect(await screen.findByText('Phòng Kỹ thuật')).toBeInTheDocument();
    expect(screen.getByText('Chủ sở hữu')).toBeInTheDocument();
    expect(screen.getByText('Quản trị viên')).toBeInTheDocument();
    expect(screen.getAllByText('Thành viên').length).toBeGreaterThanOrEqual(4);

    await user.type(screen.getByLabelText('Tìm nhanh theo tên workspace'), 'Alpha');
    expect(screen.getByText('Dự án Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Phòng Kỹ thuật')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Tìm nhanh theo tên workspace'), 'ZZZ');
    expect(screen.getByText('Không tìm thấy workspace khớp với từ khóa.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect(screen.getByText('Phòng Kỹ thuật')).toBeInTheDocument();
  });

  it('shows Gate 0 error message and retry action when loading fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse({ status: 500, detail: 'Unknown System Error' }, 500)
    );

    renderWithProviders(<WorkspaceListPage />, { initialEntries: ['/workspaces'] });

    expect(
      await screen.findByText('Không thể tải danh sách workspace. Vui lòng thử lại.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tải lại' })).toBeInTheDocument();
  });
});
