import { expect, test } from '@playwright/test';

const SCRATCH_DIR =
  'C:/Users/Administrator/.gemini/antigravity/brain/bec88466-6e5e-47a2-bcf1-5d5fc0d71f7e/scratch';

test.describe('Auth & User E2E (Real Backend Integration)', () => {
  test('full register -> duplicate check -> login -> profile -> mobile drawer -> logout -> user lookup API', async ({
    page,
  }) => {
    const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const email = `e2e.${uniqueSuffix}@congty.vn`;
    const displayName = 'Nguyễn E2E Tester';
    const password = 'Password123!';

    // 1. UC-AUTH-01: Client validation & successful registration
    await page.goto('/register');
    await page.screenshot({ path: `${SCRATCH_DIR}/01-register.png`, fullPage: true });
    await page.getByRole('button', { name: 'Đăng ký' }).click();
    await expect(page.getByText('Vui lòng nhập tên hiển thị.')).toBeVisible();
    await expect(page.getByText('Vui lòng nhập email.')).toBeVisible();
    await expect(page.getByText('Vui lòng nhập mật khẩu.')).toBeVisible();

    await page.getByLabel(/Tên hiển thị/).fill(displayName);
    await page.getByLabel(/Email/).fill(email);
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng ký' }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByText('Tạo tài khoản thành công. Vui lòng đăng nhập để tiếp tục.')
    ).toBeVisible();

    // 2. UC-AUTH-01.E1: Duplicate email -> 406 mapped BA message
    await page.getByRole('link', { name: 'Đăng ký tài khoản' }).click();
    await expect(page).toHaveURL(/\/register$/);
    await page.getByLabel(/Tên hiển thị/).fill(displayName);
    await page.getByLabel(/Email/).fill(email.toUpperCase());
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng ký' }).click();

    await expect(
      page.getByText('Email này đã được sử dụng. Vui lòng dùng email khác.')
    ).toBeVisible();

    // 3. UC-AUTH-02.E1: Wrong password -> 401 mapped BA message
    await page.getByRole('link', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();

    await page.getByLabel(/Email/).fill(email);
    await page.getByLabel('Mật khẩu *').fill('WrongPassword!');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    await expect(page.getByText('Email hoặc mật khẩu không chính xác.')).toBeVisible();

    // 4. UC-AUTH-02 Main + UC-USER-01 Main: Valid login -> Home onboarding + F5 persistence
    await page.getByLabel('Mật khẩu *').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText(`Xin chào, ${displayName}`)).toBeVisible();

    await page.reload();
    await expect(page.getByText(`Xin chào, ${displayName}`)).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/02-home-desktop.png`, fullPage: true });

    // 5. UC-USER-01 Profile screen + responsive mobile drawer check
    await page.getByRole('link', { name: 'Hồ sơ cá nhân', exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByRole('heading', { name: 'Hồ sơ cá nhân' })).toBeVisible();
    await expect(page.getByText(email).first()).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/03-profile-desktop.png`, fullPage: true });

    await page.setViewportSize({ width: 390, height: 844 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
    await page.screenshot({ path: `${SCRATCH_DIR}/04-profile-mobile.png`, fullPage: true });

    await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
    await expect(page.getByRole('button', { name: 'Đóng menu điều hướng' })).toBeVisible();
    await page.getByRole('button', { name: 'Đóng menu điều hướng' }).click();
    await page.setViewportSize({ width: 1280, height: 800 });

    // 6. UC-USER-02 Real backend integration check via authenticated session cookie
    const createWsRes = await page.request.post('/api/v1/workspace/new', {
      data: { workspaceName: `E2E WS ${uniqueSuffix}` },
    });
    expect(createWsRes.status()).toBe(201);
    const wsJson = (await createWsRes.json()) as { data: { workspaceId: string } };
    const workspaceId = wsJson.data.workspaceId;

    const lookupHitRes = await page.request.get(
      `/api/v1/user/lookup?WorkspaceId=${workspaceId}&UserEmail=${encodeURIComponent(email)}`
    );
    expect(lookupHitRes.status()).toBe(200);
    const lookupHitJson = (await lookupHitRes.json()) as {
      data: { displayName: string; email: string; isWorkspaceMember: boolean } | null;
    };
    expect(lookupHitJson.data?.displayName).toBe(displayName);
    expect(lookupHitJson.data?.isWorkspaceMember).toBe(true);

    const lookupMissRes = await page.request.get(
      `/api/v1/user/lookup?WorkspaceId=${workspaceId}&UserEmail=${encodeURIComponent(`missing.${uniqueSuffix}@congty.vn`)}`
    );
    expect(lookupMissRes.status()).toBe(200);
    const lookupMissJson = (await lookupMissRes.json()) as { data: unknown };
    expect(lookupMissJson.data).toBeNull();

    const lookup403Res = await page.request.get(`/api/v1/user/lookup?WorkspaceId=${workspaceId}`);
    expect(lookup403Res.status()).toBe(403);

    const lookup404Res = await page.request.get(
      `/api/v1/user/lookup?WorkspaceId=00000000-0000-0000-0000-000000000001&UserEmail=${encodeURIComponent(email)}`
    );
    expect(lookup404Res.status()).toBe(404);

    // 7. UC-AUTH-03 Logout via AccountMenu + AuthGuard blocks protected route afterward
    await page.getByRole('button', { name: 'Mở menu tài khoản' }).click();
    await page.getByRole('menuitem', { name: 'Đăng xuất' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
    await page.screenshot({ path: `${SCRATCH_DIR}/05-login.png`, fullPage: true });

    await page.goto('/profile');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
  });
});
