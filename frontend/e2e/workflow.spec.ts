import { expect, test } from '@playwright/test';

test.describe('Workflow E2E (Real Backend Integration)', () => {
  test('full workflow lifecycle: empty -> create -> duplicate error -> add steps -> activate -> deactivate -> member permissions -> 404', async ({
    page,
  }) => {
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const ownerEmail = `wf.owner.${suffix}@congty.vn`;
    const memberEmail = `wf.member.${suffix}@congty.vn`;
    const password = 'Password123!';
    const wsName = `WS Workflow ${suffix}`;
    const wfName = `Duyệt mua sắm ${suffix}`;
    const memberWfName = `Quy trình Member ${suffix}`;

    // Register Owner & Member via API so test stays focused on Workflow UI
    const regOwner = await page.request.post('/api/v1/auth/register', {
      data: { displayName: 'Nguyễn WF Owner', email: ownerEmail, password },
    });
    expect(regOwner.status()).toBe(201);
    const ownerJson = (await regOwner.json()) as { data: { userId: string } };
    const ownerId = ownerJson.data.userId;

    const regMember = await page.request.post('/api/v1/auth/register', {
      data: { displayName: 'Trần WF Member', email: memberEmail, password },
    });
    expect(regMember.status()).toBe(201);
    const memberJson = (await regMember.json()) as { data: { userId: string } };
    const memberId = memberJson.data.userId;

    // Login as Owner via UI
    await page.goto('/login');
    await page.getByLabel(/Email/).fill(ownerEmail);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/$/);

    // Create Workspace & add Member via authenticated session
    const wsRes = await page.request.post('/api/v1/workspace/new', {
      data: { workspaceName: wsName },
    });
    expect(wsRes.status()).toBe(201);
    const wsId = ((await wsRes.json()) as { data: { workspaceId: string } }).data.workspaceId;

    const addMemRes = await page.request.post('/api/v1/workspace/new-member', {
      data: { workspaceId: wsId, newMemberId: memberId, roles: 'M' },
    });
    expect(addMemRes.status()).toBe(201);

    // 1. UC-WF-05.A1 Empty state on /workspaces/:wsId/workflows
    await page.goto(`/workspaces/${wsId}/workflows`);
    await expect(page.getByText('Workspace này chưa có quy trình phê duyệt')).toBeVisible();

    // 2. UC-WF-01 Create first workflow inline -> auto redirects to detail
    await page.getByLabel(/Tên quy trình/).fill(wfName);
    await page.getByLabel(/Mô tả/).fill('Quy trình duyệt mua thiết bị cho phòng ban');
    await page.getByRole('button', { name: 'Tạo quy trình đầu tiên' }).click();

    await expect(page).toHaveURL(new RegExp(`/workspaces/${wsId}/workflows/[0-9a-f-]+$`));
    const wfId = page.url().split('/').pop()!;
    await expect(page.getByText('Tạo quy trình phê duyệt thành công.')).toBeVisible();
    await expect(page.getByRole('heading', { name: wfName })).toBeVisible();
    await expect(page.getByText('Quy trình chưa có bước phê duyệt nào.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Kích hoạt quy trình' })).toBeDisabled();

    // 3. UC-WF-02 Add Step #1 (Owner) & Step #2 (Member) inline
    await page.getByLabel(/Tên bước phê duyệt/).fill('Trưởng nhóm xác nhận');
    await page.getByLabel(/Người phê duyệt/).selectOption(ownerId);
    await page.getByRole('button', { name: 'Thêm bước #1' }).click();
    await expect(page.getByText('Đã thêm bước phê duyệt vào quy trình.')).toBeVisible();
    await expect(page.getByText('Trưởng nhóm xác nhận')).toBeVisible();

    await page.getByLabel(/Tên bước phê duyệt/).fill('Thành viên kiểm tra chéo');
    await page.getByLabel(/Người phê duyệt/).selectOption(memberId);
    await page.getByRole('button', { name: 'Thêm bước #2' }).click();
    await expect(page.getByText('Thành viên kiểm tra chéo')).toBeVisible();
    await expect(page.getByText('Các bước phê duyệt tuần tự (2)')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Kích hoạt quy trình' })).toBeEnabled();

    // Mobile responsive check (390x844) on detail page
    await page.setViewportSize({ width: 390, height: 844 });
    const detailOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(detailOverflow).toBe(false);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 4. UC-WF-03 Activate workflow (Draft -> Active)
    await page.getByRole('button', { name: 'Kích hoạt quy trình' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Kích hoạt quy trình' }).click();
    await expect(page.getByText('Đã kích hoạt quy trình phê duyệt.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Thêm bước #/ })).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Vô hiệu hóa quy trình' })).toBeVisible();

    // 5. UC-WF-05 List & UC-WF-01.E1 duplicate name check via dialog
    await page.getByRole('link', { name: 'Danh sách quy trình' }).click();
    await expect(page).toHaveURL(new RegExp(`/workspaces/${wsId}/workflows$`));
    await expect(page.getByText('Quy trình phê duyệt (1)')).toBeVisible();

    await page.getByRole('button', { name: 'Tạo quy trình' }).click();
    await page.getByRole('dialog').getByLabel(/Tên quy trình/).fill(wfName);
    await page.getByRole('dialog').getByLabel(/Mô tả/).fill('Trùng tên');
    await page.getByRole('dialog').getByRole('button', { name: 'Tạo quy trình' }).click();
    await expect(
      page.getByText(
        'Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này.'
      )
    ).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Hủy' }).click();

    // 6. UC-WF-04 Deactivate workflow (Active -> Inactive)
    await page.goto(`/workspaces/${wsId}/workflows/${wfId}`);
    await page.getByRole('button', { name: 'Vô hiệu hóa quy trình' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Vô hiệu hóa quy trình' }).click();
    await expect(page.getByText('Đã vô hiệu hóa quy trình phê duyệt.')).toBeVisible();
    await expect(
      page.getByText('Quy trình đã ngừng hoạt động và không thể kích hoạt lại.')
    ).toBeVisible();

    // 7. UC-WF-06.E1 Unknown workflow -> 404 BA message
    await page.goto(`/workspaces/${wsId}/workflows/00000000-0000-0000-0000-000000000099`);
    await expect(page.getByText('Không tìm thấy quy trình phê duyệt.')).toBeVisible();

    // 8. Member permissions (BR-WF-02 & BR-WF-03): can create & add step, cannot see Activate
    await page.getByRole('button', { name: 'Mở menu tài khoản' }).click();
    await page.getByRole('menuitem', { name: 'Đăng xuất' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel(/Email/).fill(memberEmail);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto(`/workspaces/${wsId}/workflows`);
    await page.getByRole('button', { name: 'Tạo quy trình' }).click();
    await page.getByRole('dialog').getByLabel(/Tên quy trình/).fill(memberWfName);
    await page.getByRole('dialog').getByLabel(/Mô tả/).fill('Member tạo quy trình nháp');
    await page.getByRole('dialog').getByRole('button', { name: 'Tạo quy trình' }).click();

    await expect(page.getByRole('heading', { name: memberWfName })).toBeVisible();
    await page.getByLabel(/Tên bước phê duyệt/).fill('Bước Member thêm');
    await page.getByLabel(/Người phê duyệt/).selectOption(ownerId);
    await page.getByRole('button', { name: 'Thêm bước #1' }).click();
    await expect(page.getByText('Bước Member thêm')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Kích hoạt quy trình' })).not.toBeVisible();
    await expect(
      page.getByText(
        'Chỉ Chủ sở hữu hoặc Quản trị viên của workspace mới có quyền kích hoạt quy trình này.'
      )
    ).toBeVisible();
  });
});
