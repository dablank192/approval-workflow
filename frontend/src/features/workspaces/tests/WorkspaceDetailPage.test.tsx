import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkspaceDetailPage } from '@/features/workspaces/pages/WorkspaceDetailPage';
import { renderWithProviders } from '@/test/test-utils';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('WorkspaceDetailPage (UC-WS-03)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders workspace detail metadata via GET without request body', async () => {
    const wsId = '11111111-1111-1111-1111-111111111111';
    const creatorId = '99999999-9999-9999-9999-999999999999';

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith(`/api/v1/workspace/${wsId}`)) {
        return jsonResponse({
          data: {
            workspaceId: wsId,
            name: 'Phòng Kỹ thuật',
            createdBy: creatorId,
            createdAt: '2026-12-13T14:20:00Z',
            updatedAt: '2026-12-13T15:00:00Z',
          },
          message: 'success',
        });
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: wsId, name: 'Phòng Kỹ thuật', roleInWorkspace: 'O' }],
          message: 'success',
        });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
      </Routes>,
      { initialEntries: [{ pathname: `/workspaces/${wsId}`, state: { justCreated: true } }] }
    );

    expect(await screen.findByRole('heading', { name: 'Phòng Kỹ thuật' })).toBeInTheDocument();
    expect(screen.getByText('Tạo workspace thành công.')).toBeInTheDocument();
    expect(screen.getByText(wsId)).toBeInTheDocument();
    expect(screen.getByText(creatorId)).toBeInTheDocument();
    expect(screen.getByText('Vai trò: Chủ sở hữu')).toBeInTheDocument();

    const detailCall = fetchMock.mock.calls.find(([req]) =>
      String(req).endsWith(`/api/v1/workspace/${wsId}`)
    );
    expect(detailCall?.[1]?.body).toBeUndefined();
  });

  it('shows Gate 0 404 message when workspace does not exist or user is not a member', async () => {
    const missingId = 'aaaaaaaa-0000-0000-0000-000000000000';

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith(`/api/v1/workspace/${missingId}`)) {
        return jsonResponse({ status: 404, detail: 'Workspace not found' }, 404);
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({ data: [], message: 'success' });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${missingId}`] }
    );

    expect(
      await screen.findByText('Không tìm thấy workspace hoặc bạn không có quyền truy cập.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quay lại danh sách workspace' })).toBeInTheDocument();
  });
});
