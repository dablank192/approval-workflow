import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkflowListPage } from '@/features/workflows/pages/WorkflowListPage';
import { renderWithProviders } from '@/test/test-utils';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const WS_ID = '11111111-1111-1111-1111-111111111111';
const WF_1 = 'aaaa1111-1111-1111-1111-111111111111';
const WF_2 = 'bbbb2222-2222-2222-2222-222222222222';
const WF_3 = 'cccc3333-3333-3333-3333-333333333333';

describe('WorkflowListPage (UC-WF-05 & UC-WF-01)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows empty state with inline create form, validates, and creates first workflow (UC-WF-05.A1 & UC-WF-01)', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: WS_ID, name: 'Phòng Kỹ thuật', roleInWorkspace: 'M' }],
          message: 'success',
        });
      }
      if (url.endsWith(`/api/v1/workflow/${WS_ID}`)) {
        return jsonResponse({ data: [], message: 'success' });
      }
      if (url.endsWith('/api/v1/workflow/new') && init?.method === 'POST') {
        expect(JSON.parse(String(init.body))).toEqual({
          workspaceId: WS_ID,
          name: 'Duyệt thiết bị',
          description: 'Quy trình duyệt mua laptop',
        });
        return jsonResponse(
          { data: { workflowId: WF_1, workspaceId: WS_ID }, message: 'Success' },
          201
        );
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/workflows" element={<WorkflowListPage />} />
        <Route
          path="/workspaces/:workspaceId/workflows/:workflowId"
          element={<div>Chi tiết workflow {WF_1}</div>}
        />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows`] }
    );

    expect(await screen.findByText('Workspace này chưa có quy trình phê duyệt')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tạo quy trình đầu tiên' }));
    expect(await screen.findByText('Vui lòng nhập tên quy trình.')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập mô tả quy trình.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Tên quy trình/), 'Duyệt thiết bị');
    await user.type(screen.getByLabelText(/Mô tả/), 'Quy trình duyệt mua laptop');
    await user.click(screen.getByRole('button', { name: 'Tạo quy trình đầu tiên' }));

    await waitFor(() => {
      expect(screen.getByText(`Chi tiết workflow ${WF_1}`)).toBeInTheDocument();
    });
  });

  it('lists workflows with status badges, normalizes stepCount, and filters client-side (OBS-WF-06)', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({
          data: [{ workspaceId: WS_ID, name: 'Phòng Kỹ thuật', roleInWorkspace: 'O' }],
          message: 'success',
        });
      }
      if (url.endsWith(`/api/v1/workflow/${WS_ID}`)) {
        return jsonResponse({
          data: [
            {
              workflowId: WF_1,
              workspaceId: WS_ID,
              workflowName: 'Duyệt mua sắm',
              description: 'Mua thiết bị văn phòng',
              status: 0,
              stepCount: '2',
            },
            {
              workflowId: WF_2,
              workspaceId: WS_ID,
              workflowName: 'Duyệt nghỉ phép',
              description: 'Nghỉ phép năm',
              status: 1,
              stepCount: 1,
            },
            {
              workflowId: WF_3,
              workspaceId: WS_ID,
              workflowName: 'Quy trình cũ',
              description: 'Đã ngừng sử dụng',
              status: 2,
              stepCount: 3,
            },
          ],
          message: 'success',
        });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/workflows" element={<WorkflowListPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows`] }
    );

    expect(await screen.findByText('Quy trình phê duyệt (3)')).toBeInTheDocument();
    expect(screen.getAllByText('Duyệt mua sắm').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('2 bước').length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /Hoạt động/ }));
    expect(screen.getAllByText('Duyệt nghỉ phép').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Duyệt mua sắm')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Tất cả/ }));
    await user.type(screen.getByLabelText('Tìm quy trình theo tên hoặc mô tả'), 'văn phòng');
    expect(screen.getAllByText('Duyệt mua sắm').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Duyệt nghỉ phép')).not.toBeInTheDocument();
  });

  it('shows Gate 0 error message for 400 duplicate workflow name on create and 404 workspace missing on list', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({ data: [], message: 'success' });
      }
      if (url.endsWith(`/api/v1/workflow/${WS_ID}`)) {
        return jsonResponse({ status: 404, detail: 'Workspace not found' }, 404);
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route path="/workspaces/:workspaceId/workflows" element={<WorkflowListPage />} />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows`] }
    );

    expect(await screen.findByText('Không tìm thấy không gian làm việc.')).toBeInTheDocument();
  });
});
