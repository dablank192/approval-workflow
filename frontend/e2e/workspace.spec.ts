import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  'C:/Users/Administrator/.gemini/antigravity/brain/bec88466-6e5e-47a2-bcf1-5d5fc0d71f7e/scratch';

test.describe('Workspace E2E (Real Backend Integration)', () => {
  test('full workspace lifecycle: empty onboarding -> create -> detail -> switcher -> lookup & add member -> role permissions -> 404 handling', async ({
    page,
  }) => {
    const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const ownerEmail = `ws.owner.${uniqueSuffix}@congty.vn`;
    const memberEmail = `ws.member.${uniqueSuffix}@congty.vn`;
    const password = 'Password123!';
    const primaryWsName = `Phòng Kỹ thuật ${uniqueSuffix}`;
    const secondaryWsName = `Dự án Beta ${uniqueSuffix}`;

    // Register User B (future Member) directly so Owner can look them up later
    const regMemberRes = await page.request.post('/api/v1/auth/register', {
      data: {
        displayName: 'Trần Thành Viên',
        email: memberEmail,
        password,
      },
    });
    expect(regMemberRes.status()).toBe(201);

    // Register & login User A (Owner) through the UI
    await page.goto('/register');
    await page.getByLabel(/Tên hiển thị/).fill('Nguyễn Chủ Sở Hữu');
    await page.getByLabel(/Email/).fill(ownerEmail);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng ký' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await page.getByLabel(/Email/).fill(ownerEmail);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    // 1. Sync Check on Home (/): embedded empty onboarding (UC-WS-02.A1)
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText('Xin chào, Nguyễn Chủ Sở Hữu')).toBeVisible();
    await expect(page.getByText('Bạn chưa tham gia workspace nào')).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/ws-01-home-empty.png`, fullPage: true });

    // 2. Navigate to /workspaces & create first workspace directly from empty state (UC-WS-01)
    await page.getByRole('link', { name: 'Không gian làm việc', exact: true }).click();
    await expect(page).toHaveURL(/\/workspaces$/);
    await expect(page.getByRole('heading', { name: 'Không gian làm việc của tôi' })).toBeVisible();
    await page.getByLabel(/Tên workspace/).fill(primaryWsName);
    await page.getByRole('button', { name: 'Tạo workspace đầu tiên' }).click();

    // 3. UC-WS-03 Detail verification (no requestBody GET)
    await expect(page).toHaveURL(/\/workspaces\/[0-9a-f-]+$/);
    const primaryWsUrl = page.url();
    const primaryWsId = primaryWsUrl.split('/').pop()!;
    await expect(page.getByText('Tạo workspace thành công.')).toBeVisible();
    await expect(page.getByRole('heading', { name: primaryWsName })).toBeVisible();
    await expect(page.getByText('Vai trò: Chủ sở hữu')).toBeVisible();
    await expect(page.getByText(primaryWsId)).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/ws-02-detail-desktop.png`, fullPage: true });

    // 4. Create secondary workspace via AppShell WorkspaceSwitcher (UC-WS-02 + UC-WS-01)
    await page.getByRole('button', { name: 'Chuyển không gian làm việc' }).click();
    await page.getByRole('menuitem', { name: 'Tạo workspace mới' }).click();
    await page.getByLabel(/Tên workspace/).fill(secondaryWsName);
    await page.getByRole('button', { name: 'Tạo workspace' }).click();

    await expect(page.getByRole('heading', { name: secondaryWsName })).toBeVisible();
    await page.getByRole('button', { name: 'Chuyển không gian làm việc' }).click();
    await page.getByRole('menuitem', { name: new RegExp(primaryWsName) }).click();
    await expect(page).toHaveURL(new RegExp(`/workspaces/${primaryWsId}$`));

    // 5. UC-WS-05 Members tab + UC-WS-04 / UC-USER-02 Add Member flow
    await page
      .getByRole('navigation', { name: 'Điều hướng trong workspace' })
      .getByRole('link', { name: 'Thành viên' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/workspaces/${primaryWsId}/members$`));
    await expect(page.getByText('Danh sách thành viên (1)')).toBeVisible();
    await expect(page.getByText('Bạn').first()).toBeVisible();

    // Lookup miss + hit + add as Member (M)
    await page.getByRole('button', { name: 'Thêm thành viên' }).click();
    await page.getByLabel('Email người dùng').fill(`missing.${uniqueSuffix}@congty.vn`);
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await expect(page.getByText(/Không tìm thấy người dùng phù hợp/)).toBeVisible();

    await page.getByLabel('Email người dùng').fill(memberEmail);
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await expect(page.getByText('Trần Thành Viên')).toBeVisible();
    await expect(page.getByText('Sẵn sàng thêm')).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/ws-03-add-member-dialog.png`, fullPage: true });

    await page.getByRole('button', { name: 'Thêm vào workspace' }).click();
    await expect(page.getByText('Đã thêm thành viên vào workspace.')).toBeVisible();
    await expect(page.getByText('Danh sách thành viên (2)')).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/ws-04-members-desktop.png`, fullPage: true });

    // Responsive mobile verification on Members page (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    await page.screenshot({ path: `${SCRATCH_DIR}/ws-05-members-mobile.png`, fullPage: true });
    await page.setViewportSize({ width: 1280, height: 800 });

    // Re-open Add Member for same email -> shows "Đã là thành viên" and disables submit
    await page.getByRole('button', { name: 'Thêm thành viên' }).click();
    await page.getByLabel('Email người dùng').fill(memberEmail);
    await page.getByRole('button', { name: 'Tìm kiếm' }).click();
    await expect(page.getByText('Đã là thành viên')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm vào workspace' })).toBeDisabled();
    await page.getByRole('button', { name: 'Hủy' }).click();

    // 6. Client-side role filter check (OBS-WS-04)
    await page.getByRole('button', { name: /Chủ sở hữu/ }).click();
    await page.getByRole('button', { name: /Tất cả/ }).click();
    await expect(page.getByText('Danh sách thành viên (2)')).toBeVisible();

    // 7. UC-WS-03.E1: Unknown workspace ID -> 404 BA message
    await page.goto('/workspaces/00000000-0000-0000-0000-000000000099');
    await expect(
      page.getByText('Không tìm thấy workspace hoặc bạn không có quyền truy cập.')
    ).toBeVisible();

    // 8. Logout Owner -> Login Member -> verify Member cannot see "Thêm thành viên" (BR-WS-04)
    await page.getByRole('button', { name: 'Mở menu tài khoản' }).click();
    await page.getByRole('menuitem', { name: 'Đăng xuất' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel(/Email/).fill(memberEmail);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    await expect(page).toHaveURL(/\/$/);
    await page.getByRole('link', { name: 'Không gian làm việc', exact: true }).click();
    await expect(page.getByText(primaryWsName)).toBeVisible();

    await page.goto(`/workspaces/${primaryWsId}/members`);
    await expect(page.getByText('Danh sách thành viên (2)')).toBeVisible();
    await expect(page.getByText('Vai trò: Thành viên')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thêm thành viên' })).not.toBeVisible();
  });
});
