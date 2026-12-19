import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WorkflowDetailPage } from '@/features/workflows/pages/WorkflowDetailPage';
import { renderWithProviders } from '@/test/test-utils';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const WS_ID = '11111111-1111-1111-1111-111111111111';
const WF_ID = 'aaaa1111-1111-1111-1111-111111111111';
const OWNER_ID = '22222222-2222-2222-2222-222222222222';
const MEMBER_ID = '33333333-3333-3333-3333-333333333333';

describe('WorkflowDetailPage (UC-WF-06, UC-WF-02, UC-WF-03, UC-WF-04)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('allows Owner to add step inline, activate Draft workflow, and deactivate Active workflow', async () => {
    const user = userEvent.setup();
    let status: 0 | 1 | 2 = 0;
    let steps: {
      workflowStepId: string;
      stepName: string;
      stepOrder: number;
      approvalUserId: string;
    }[] = [];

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
          data: [
            { userId: OWNER_ID, roles: 'O', status: 0, joinedAt: '2026-12-13T10:00:00Z' },
            { userId: MEMBER_ID, roles: 'M', status: 0, joinedAt: '2026-12-13T11:00:00Z' },
          ],
          message: 'Success',
        });
      }
      if (url.endsWith(`/api/v1/workflow/${WF_ID}/detail`)) {
        return jsonResponse({
          data: {
            workflowId: WF_ID,
            workspaceId: WS_ID,
            name: 'Duyệt mua sắm',
            description: 'Mua laptop và thiết bị',
            status,
            steps,
          },
          message: 'Success',
        });
      }
      if (url.endsWith('/api/v1/workflow/step/new') && init?.method === 'POST') {
        expect(JSON.parse(String(init.body))).toEqual({
          workflowId: WF_ID,
          approvedUserId: MEMBER_ID,
          name: 'Trưởng nhóm duyệt',
        });
        steps = [
          {
            workflowStepId: 'step-1',
            stepName: 'Trưởng nhóm duyệt',
            stepOrder: 1,
            approvalUserId: MEMBER_ID,
          },
        ];
        return jsonResponse(
          { data: { workflowId: WF_ID, workflowStepId: 'step-1', workflowStep: 1 }, message: 'Success' },
          201
        );
      }
      if (url.endsWith(`/api/v1/workflow/${WF_ID}/activate`) && init?.method === 'POST') {
        status = 1;
        return jsonResponse({ data: { message: 'Workflow activated' }, message: 'Success' });
      }
      if (url.endsWith(`/api/v1/workflow/${WF_ID}/deactive`) && init?.method === 'POST') {
        status = 2;
        return jsonResponse({ data: { message: 'Workflow Deactivated' }, message: 'Success' });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route
          path="/workspaces/:workspaceId/workflows/:workflowId"
          element={<WorkflowDetailPage />}
        />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows/${WF_ID}`] }
    );

    expect(await screen.findByRole('heading', { name: 'Duyệt mua sắm' })).toBeInTheDocument();
    expect(screen.getByText('Quy trình chưa có bước phê duyệt nào.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kích hoạt quy trình' })).toBeDisabled();

    // Add Step #1 inline
    await user.type(screen.getByLabelText(/Tên bước phê duyệt/), 'Trưởng nhóm duyệt');
    await user.selectOptions(screen.getByLabelText(/Người phê duyệt/), MEMBER_ID);
    await user.click(screen.getByRole('button', { name: 'Thêm bước #1' }));

    expect(await screen.findByText('Đã thêm bước phê duyệt vào quy trình.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Trưởng nhóm duyệt')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Kích hoạt quy trình' })).toBeEnabled();
    });

    // Activate Draft -> Active
    await user.click(screen.getByRole('button', { name: 'Kích hoạt quy trình' }));
    const confirmActivateBtns = screen.getAllByRole('button', { name: 'Kích hoạt quy trình' });
    await user.click(confirmActivateBtns[confirmActivateBtns.length - 1]);

    expect(await screen.findByText('Đã kích hoạt quy trình phê duyệt.')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Thêm bước #/ })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Vô hiệu hóa quy trình' })).toBeInTheDocument();
    });

    // Deactivate Active -> Inactive
    await user.click(screen.getByRole('button', { name: 'Vô hiệu hóa quy trình' }));
    const confirmDeactivateBtns = screen.getAllByRole('button', { name: 'Vô hiệu hóa quy trình' });
    await user.click(confirmDeactivateBtns[confirmDeactivateBtns.length - 1]);

    expect(await screen.findByText('Đã vô hiệu hóa quy trình phê duyệt.')).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByText('Quy trình đã ngừng hoạt động và không thể kích hoạt lại.')
      ).toBeInTheDocument();
    });
  });

  it('hides Activate/Deactivate for Member role while still allowing Draft step addition (BR-WF-02 & BR-WF-03)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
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
        return jsonResponse({
          data: [{ userId: MEMBER_ID, roles: 'M', status: 0, joinedAt: '2026-12-13T11:00:00Z' }],
          message: 'Success',
        });
      }
      if (url.endsWith(`/api/v1/workflow/${WF_ID}/detail`)) {
        return jsonResponse({
          data: {
            workflowId: WF_ID,
            workspaceId: WS_ID,
            name: 'Quy trình Member tạo',
            description: 'Mô tả',
            status: 0,
            steps: [
              {
                workflowStepId: 'step-1',
                stepName: 'Bước 1',
                stepOrder: 1,
                approvalUserId: MEMBER_ID,
              },
            ],
          },
          message: 'Success',
        });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route
          path="/workspaces/:workspaceId/workflows/:workflowId"
          element={<WorkflowDetailPage />}
        />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows/${WF_ID}`] }
    );

    expect(await screen.findByRole('heading', { name: 'Quy trình Member tạo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thêm bước #2' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Kích hoạt quy trình' })).not.toBeInTheDocument();
    expect(
      screen.getByText(
        'Chỉ Chủ sở hữu hoặc Quản trị viên của workspace mới có quyền kích hoạt quy trình này.'
      )
    ).toBeInTheDocument();
  });

  it('shows Gate 0 404 message when workflow does not exist (UC-WF-06.E1)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith(`/api/v1/workflow/${WF_ID}/detail`)) {
        return jsonResponse({ status: 404, detail: 'Workflow not found' }, 404);
      }
      if (url.endsWith('/api/v1/workspace')) {
        return jsonResponse({ data: [], message: 'success' });
      }
      if (url.includes('/api/v1/workspace/members')) {
        return jsonResponse({ data: [], message: 'Success' });
      }
      return jsonResponse({}, 404);
    });

    renderWithProviders(
      <Routes>
        <Route
          path="/workspaces/:workspaceId/workflows/:workflowId"
          element={<WorkflowDetailPage />}
        />
      </Routes>,
      { initialEntries: [`/workspaces/${WS_ID}/workflows/${WF_ID}`] }
    );

    expect(await screen.findByText('Không tìm thấy quy trình phê duyệt.')).toBeInTheDocument();
  });
});
