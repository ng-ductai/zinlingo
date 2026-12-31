import { validate, summarize } from './progress.mjs';
const byId = id => document.getElementById(id);
const picker = byId('snapshot');
const scope = byId('scope');
let snapshot;

function draw() {
  const result = summarize(snapshot.groups, scope.value);
  const percent = result.percent === null ? '—' :
    result.percent.toLocaleString('vi-VN',{maximumFractionDigits:1}) + '%';
  byId('metric').textContent = percent;
  byId('stats').textContent = result.done + '/' + result.total +
    ' đã xong · ' + result.blocked + ' bị chặn · ' + snapshot.date;
  const rows = byId('groups');
  rows.replaceChildren();
  for (const group of result.rows) {
    const line = document.createElement('div');
    const name = document.createElement('span');
    name.textContent = group.module + ' · ' + group.scope;
    const bar = document.createElement('progress');
    bar.max = group.total;
    bar.value = group.done;
    bar.setAttribute('aria-label',group.module);
    const count = document.createElement('span');
    count.textContent = group.done + '/' + group.total;
    line.append(name,bar,count);
    rows.append(line);
  }
  byId('results').hidden = false;
}

scope.onchange = draw;
picker.onchange = async () => {
  const file = picker.files[0];
  if (!file) return;
  byId('results').hidden = true;
  byId('feedback').textContent = '';
  try {
    if (file.size > 512000) throw Error();
    snapshot = validate(JSON.parse(await file.text()));
    scope.value = '';
    draw();
  } catch {
    byId('feedback').textContent = 'Không đọc được dữ liệu. Chọn tệp JSON tổng hợp đúng định dạng.';
  }
};
