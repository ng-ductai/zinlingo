import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const browser = await chromium.launch();
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(5000);
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.route('https://fonts.googleapis.com/**', (r) => r.abort());
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).first().click();
    const course = () => click('Giáo trình');
    const fit = async () =>
      assert(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
      );
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await click('Đăng nhập');
    await click('Tạo tài khoản');
    await page.locator('[name=username]').fill('ui_' + randomUUID().slice(0, 8));
    await page.locator('[name=password]').fill(randomUUID());
    await click('Tạo tài khoản');
    await page.locator('.ac-card').first().waitFor();
    await fit();
    await click('Hồ sơ học tập');
    await click('Lưu hồ sơ');
    await page.locator('.ac-card').first().click();
    await page.locator('.ac-row button').first().click();
    await click('rất vui được gặp bạn');
    await page.getByText('✓ Chính xác').waitFor();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await course();
    await page.locator('.ac-hero button').click();
    await click('is');
    await click('Câu tiếp →');
    await page.locator('input[name=text]').fill('Good morning Anna');
    await click('Kiểm tra');
    await page.getByText('Đã hoàn thành · 3/3').waitFor();
    await fit();
    await click('Quay lại');
    await page
      .locator('.ac-card')
      .first()
      .getByText('33%', { exact: false })
      .first()
      .waitFor();
    await click('Lịch sử');
    await click('Học lại');
    await click('rất vui được gặp bạn');
    await click('Câu tiếp →');
    await click('are');
    await click('Câu tiếp →');
    await page.locator('input[name=text]').fill('incorrect');
    await click('Kiểm tra');
    await page.getByText('Đã hoàn thành · 1/3').waitFor();
    await click('Quay lại');
    assert.equal(await page.locator('.ac-log').count(), 2);
    await click('Học theo lộ trình');
    assert.equal(
      await page.locator('.ac-card progress').first().getAttribute('value'),
      '33'
    );
    await fit();
    assert.deepEqual(errs, []);
    console.log(width, 'PASS');
    await page.close();
  }
} finally {
  await browser.close();
}
