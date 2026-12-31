import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const { version } = await (
      await page.request.get('http://localhost:3000/api/v1/version')
    ).json();
    assert.match(version, /^\d+\.\d+\.\d+$/);
    assert.equal(
      (await (await page.request.get('http://localhost:3000/version.json')).json())
        .version,
      version
    );
    await page.route('**/version.json', (route) =>
      route.fulfill({ json: { version: '99999.0.0' } })
    );
    await page.goto('http://localhost:3000');
    await page.getByText('Zinlingo v' + version, { exact: true }).waitFor();
    await page.getByText(/Có bản mới/).waitFor();
    const click = (name) => page.getByRole('button', { name }).click();
    await click('Thử sức với 6 câu');
    for (const name of ['has', 'came', 'since', 'would', 'had I seen', 'susceptible']) {
      await page.getByRole('button', { name, exact: true }).click();
    }
    await page.getByText('6/6 · C2').waitFor();
    await page.keyboard.press('Escape');
    await click(/Bắt đầu học/);
    await click('Lật thẻ');
    await click(/Tốt/);
    await page.keyboard.press('Escape');
    await click(/^VI$/);
    await page.getByRole('button', { name: /Daily routines/ }).waitFor();
    await click(/Quick quiz/);
    await page.getByRole('dialog').locator('fieldset button').first().click();
    await page.getByRole('button', { name: /Next/ }).click();
    await page.keyboard.press('Escape');
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true
    );
    assert.deepEqual(errors, []);
    await page.close();
  }
  const admin = await browser.newPage();
  await admin.goto('http://localhost:3001');
  const adminBuild = await (
    await admin.request.get('http://localhost:3001/version.json')
  ).json();
  await admin
    .getByText('Zinlingo Admin v' + adminBuild.version, { exact: true })
    .waitFor();
  await admin.getByLabel('Tài khoản').fill('admin');
  await admin.getByLabel('Mật khẩu').fill(process.env.ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Đăng nhập' }).click();
  await admin.getByText('Kho từ vựng').waitFor();
  await admin.getByText(/Quản trị tính năng ·/).click();
  await admin.getByRole('heading', { name: 'Nhật ký cấu hình' }).waitFor();
  const media = admin.getByRole('checkbox', { name: 'Zinlingo Media', exact: true });
  await media.uncheck();
  const save = admin.getByRole('button', { name: 'Lưu cấu hình', exact: true });
  const commit = async () => {
    const response = admin.waitForResponse(
      (r) => r.url().endsWith('/admin/controls') && r.request().method() === 'PUT'
    );
    await save.click();
    const result = await response;
    assert.equal(result.status(), 200);
    const { version } = await result.json();
    await admin
      .getByText('Phạm vi toàn hệ thống · Phiên bản ' + version, { exact: true })
      .waitFor();
  };
  await commit();
  await admin
    .getByText(/Tính năng và thông báo ·/)
    .first()
    .waitFor();
  await media.check();
  await commit();
  await admin.reload();
  await admin.getByText(/Quản trị tính năng ·/).click();
  assert.equal(await media.isChecked(), true);
  const org = 'QA-' + Date.now();
  await admin.getByLabel('Tên tổ chức', { exact: true }).fill(org);
  await admin.getByLabel('Tên chi nhánh', { exact: true }).fill('Central');
  await admin.getByRole('button', { name: 'Tạo chi nhánh', exact: true }).click();
  await admin.getByText(org + ' / Central · Quản trị hệ thống', { exact: true }).click();
  const branch = admin.locator('details').filter({ hasText: org + ' / Central' });
  const role = branch.getByRole('combobox', { name: 'Vai trò', exact: true });
  await role.selectOption('BRANCH_MANAGER');
  assert.equal(await role.inputValue(), 'BRANCH_MANAGER');
  await branch.getByPlaceholder('Tên lớp').fill('Morning');
  await branch.getByRole('button', { name: 'Tạo lớp', exact: true }).click();
  await branch.getByRole('heading', { name: /Morning · 0 học viên/ }).waitFor();
  const choice = branch.getByRole('combobox', { name: 'Giao bài', exact: true });
  await choice.selectOption({ index: 1 });
  await branch.getByRole('button', { name: 'Giao bài', exact: true }).click();
  await branch.getByText(/Kết quả · 0\/0/).waitFor();
  await branch.getByRole('button', { name: 'Báo cáo học tập', exact: true }).click();
  await branch.getByText('Lớp chưa có học viên.', { exact: true }).waitFor();
  const [file] = await Promise.all([
    admin.waitForEvent('download'),
    branch.getByRole('button', { name: 'Xuất Excel cả lớp' }).click(),
  ]);
  admin.once('dialog', dialog => dialog.accept());
  await branch.getByRole('button', { name: 'Tạm ngưng chi nhánh' }).click();
  await branch.getByRole('button', { name: 'Kích hoạt lại' }).waitFor();
  assert.equal(await branch.getByPlaceholder('Tên lớp').count(), 0);
  await branch.getByRole('button', { name: 'Kích hoạt lại' }).click();
  await branch.getByRole('heading', { name: /Morning · 0 học viên/ }).waitFor();
  await branch.getByLabel('Đổi tên chi nhánh').fill('North');
  await branch.getByLabel('Múi giờ IANA').fill('Asia/Bangkok');
  await branch.getByRole('button', { name: 'Lưu hồ sơ' }).click();
  await admin.getByText(org + ' / North · Quản trị hệ thống', { exact: true }).waitFor();
  await checkIsolation(browser, admin, org);
  assert.match(file.suggestedFilename(), /^Zinlingo-Morning-.*\.xlsx$/);
  const bytes = await (await import('node:fs/promises')).readFile(await file.path());
  assert.equal(bytes.subarray(0, 2).toString(), 'PK');
  for (let i = 1; i <= 4; i++)
    assert.ok(bytes.includes(Buffer.from('xl/worksheets/sheet' + i + '.xml')));
} finally {
  await browser.close();
}

async function checkIsolation(browser, admin, org) {
  const learner = await browser.newPage();
  await learner.goto('http://localhost:3000');
  const username = 'scope_' + Date.now();
  const request = async (page, path, body, expected = body ? 201 : 200) => {
    const result = await page.evaluate(async ({ path, body }) => {
      const response = await fetch('/api/' + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return { status: response.status, data: await response.json() };
    }, { path, body });
    assert.equal(result.status, expected, path);
    return result.data;
  };
  await request(learner, 'register', { username, password: crypto.randomUUID().replaceAll('-', '').slice(0, 20) });
  const access = 'v1/access';
  const first = (await request(admin, access)).branches.find(b => b.organization === org);
  const second = await request(admin, access + '/branches', { organization: org + '-2', name: 'North' });
  const grant = b => request(admin, access + '/roles', {
    branchId: b.id, version: b.version, username, role: 'STUDENT',
  });
  const visible = async () => (await request(learner, access)).branches.map(b => b.id).sort();
  await grant(first);
  assert.deepEqual(await visible(), [first.id]);
  await grant(second);
  const both = [first.id, second.id].sort();
  assert.deepEqual(await visible(), both);
  const pause = { kind: 'status', id: first.id, version: first.version + 1, suspended: true };
  await request(learner, access + '/profile', pause, 403);
  await request(admin, access + '/profile', pause);
  assert.deepEqual(await visible(), [second.id]);
  await request(admin, access + '/profile', { ...pause, version: pause.version + 1, suspended: false });
  assert.deepEqual(await visible(), both);
  await learner.close();
}
