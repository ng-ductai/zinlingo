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
    await click('Nghe chép chính tả');
    const slots = page.locator('.dt-slots input');
    await slots.first().click();
    await slots.first().dispatchEvent('keydown', { key: ' ', isComposing: true });
    assert(await slots.first().evaluate((el) => el === document.activeElement));
    await page.keyboard.type('Good ');
    assert(await slots.nth(1).evaluate((el) => el === document.activeElement));
    await page.keyboard.press('Backspace');
    assert(await slots.first().evaluate((el) => el === document.activeElement));
    await page.keyboard.type(' morning');
    await click('Độ dài');
    await click('Từng từ');
    await click('Thử thách');
    const text = page.locator('.dictation textarea');
    assert.equal(await text.inputValue(), 'Good morning');
    await page.evaluate(() => {
      const events = [];
      window.dictationEvents = events;
      window.speechSynthesis.cancel = () => events.push('stop');
      window.speechSynthesis.speak = (utterance) => events.push(utterance.text);
    });
    await click('▷ Nghe lại');
    await click('▷ Nghe lại');
    assert.deepEqual(await page.evaluate(() => window.dictationEvents), [
      'stop',
      'Good morning, Anna.',
      'stop',
      'Good morning, Anna.',
    ]);
    assert.equal(await text.inputValue(), 'Good morning');
    await click('☆ Đánh dấu khó');
    await click('Câu sau →');
    await click('← Câu trước');
    assert.equal(await text.inputValue(), 'Good morning');
    await text.fill('Good Anna');
    await click('Chấm bài');
    await page.locator('.dt-token').getByText('Thiếu', { exact: true }).waitFor();
    await click('Màu từ loại');
    await page.locator('.dt-token').getByText('/ɡʊd/', { exact: true }).waitFor();
    await fit();
    await page
      .locator('.dt-token')
      .filter({ hasText: 'buổi sáng' })
      .locator('summary')
      .click();
    await click('Thêm thẻ');
    await page.getByText('Đã thêm vào Ôn tập').waitFor();
    await fit();
    await click('★ Câu khó');
    assert.equal(await page.locator('.dictation option').count(), 1);
    await click('★ Đánh dấu khó');
    await page.getByText('Chưa có câu phù hợp.').waitFor();
    await page
      .locator('nav')
      .getByRole('button', { name: 'Ôn tập', exact: true })
      .click();
    const deck = page.getByRole('region', { name: 'Thẻ từ bài nghe' });
    await deck.getByText('morning', { exact: true }).waitFor();
    assert.doesNotMatch(await deck.textContent(), /buổi sáng|Anna/);
    await deck.locator('select').selectOption('vi');
    await deck.getByText('buổi sáng', { exact: true }).waitFor();
    assert.doesNotMatch(await deck.textContent(), /morning|Anna/);
    await click('Lật thẻ');
    await deck.getByText('Good morning, Anna.').waitFor();
    await fit();
    await deck.getByRole('button', { name: 'Nhớ', exact: true }).click();
    await deck.getByText(/Lần ôn tiếp theo/).waitFor();
    await click('Cài đặt');
    const rate = page.getByRole('combobox', { name: 'Tốc độ đọc' });
    await rate.selectOption({ label: '1.25×' });
    await page.getByRole('dialog').getByText('Đã lưu', { exact: true }).waitFor();
    await fit();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await click('Cài đặt');
    await rate.waitFor();
    assert.equal(await rate.inputValue(), '1.25');
    await click('Khôi phục mặc định');
    await page.getByRole('dialog').getByText('Đã lưu', { exact: true }).waitFor();
    assert.equal(await rate.inputValue(), '');
    assert.deepEqual(errs, []);
    console.log(width, 'PASS');
    await page.close();
  }
} finally {
  await browser.close();
}
