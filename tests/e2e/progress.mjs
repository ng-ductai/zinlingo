import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto('http://127.0.0.1:' + process.env.ZIN_PORT + '/');
  const picker = page.locator('#snapshot');
  await picker.setInputFiles('docs/runbooks/progress.example.json');
  await page.getByText('50%', { exact: true }).waitFor();
  await page.selectOption('#scope', 'Production');
  assert.equal(await page.locator('#groups div').count(), 1);
  assert.match(await page.locator('#stats').innerText(), /1\/2/);
  await picker.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.getByText(/Không đọc được/).waitFor();
  assert.equal(await page.locator('#results').isVisible(), false);
} finally {
  await browser.close();
}
