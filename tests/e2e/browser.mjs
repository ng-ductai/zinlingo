import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://localhost:3000');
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
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth
      ),
      true
    );
    assert.deepEqual(errors, []);
    await page.close();
  }
  const admin = await browser.newPage();
  await admin.goto('http://localhost:3001');
  await admin.getByLabel('Tài khoản').fill('admin');
  await admin.getByLabel('Mật khẩu').fill(process.env.ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Đăng nhập' }).click();
  await admin.getByText('Kho từ vựng').waitFor();
} finally {
  await browser.close();
}
