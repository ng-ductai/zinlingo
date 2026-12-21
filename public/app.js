const $ = (s) => document.querySelector(s),
  main = $('main'),
  modal = $('dialog'),
  card = $('article');
let db = guest();
const save = () => storeProgress(db);
const date = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() - n);
  return d.toDateString();
};
const day = () => (db.days[date()] ??= { seen: [], seconds: 0 });
const due = () => words.filter((w) => db.due[w.en]?.at <= Date.now());
const fav = () => words.filter((w) => db.fav.includes(w.en));
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const names = [t('Hôm nay'), t('Ôn tập'), t('Giáo trình'), t('Từ điển')],
  modes = ['Flashcard', t('Nghe chép'), t('Luyện nói'), t('Quiz nhanh')];
let page = 0,
  w,
  offset = 0,
  slot,
  queue,
  mode,
  score,
  total,
  lesson = -1;
function speak(s) {
  if (!window.speechSynthesis)
    return alert(t('Trình duyệt chưa hỗ trợ đọc văn bản.'));
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(s);
  u.lang = db.voice;
  u.rate = 0.86;
  u.onerror = (e) => {
    if (!['canceled', 'interrupted'].includes(e.error))
      alert(t('Hãy kiểm tra giọng tiếng Anh trên thiết bị.'));
  };
  speechSynthesis.speak(u);
}
const ipa = (x) => (db.ipa ? `<p>/${x.ipa}/</p>` : '');
$('#voice').value = db.voice;
$('#voice').onchange = (e) => {
  db.voice = e.target.value;
  save();
};
$('#ipa').onclick = () => {
  db.ipa = !db.ipa;
  save();
  render(page, lesson);
};
const paths = [
  'M4 5h16v14H4zM8 2h8M8 22h8',
  'M3 15v-4a9 9 0 0 1 18 0v4M3 12h4v8H5q-2 0-2-2zM21 12h-4v8h2q2 0 2-2z',
  'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v5M9 22h6',
  'M14 2L4 14h7l-1 8 10-13h-7z',
];
const icon = (i) =>
  `<span class="icon" style="background:${
    ['#d8f4ea', '#eee7ff', '#ffe6d7', '#fff0bd'][i]
  }"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${
    paths[i]
  }"/></svg></span>`;
const group = (i) => words.filter((x) => x.topic === topics[i]);
function courses() {
  return `<section class="grid">${topics
    .map((topic, i) => {
      let count = group(i).filter((x) => db.due[x.en]).length;
      return `<button class="box" onclick="render(2,${i})"><small>${t(
        'BÀI'
      )} 0${i + 1}</small>${topic}<small>${count}/10 ${t(
        'từ đã ôn bằng thẻ'
      )}</small><progress max="10" value="${count}"></progress></button>`;
    })
    .join('')}</section>`;
}
function render(p = page, l = -1) {
  page = p;
  lesson = l;
  $('#ipa').className = db.ipa ? 'on' : '';
  $('#nav').innerHTML = names
    .map(
      (n, i) =>
        `<button class="${
          i === p ? 'on' : ''
        }" onclick="render(${i})">${n}</button>`
    )
    .join('');
  let streak = 0;
  for (let i = day().seen.length ? 0 : 1; db.days[date(i)]?.seen.length; i++)
    streak++;
  if (p === 0) {
    main.innerHTML = `<div class="row"><h1>${t(
      'Hôm nay'
    )}</h1><b>🔥 ${streak} ${t('ngày liên tiếp')}</b></div>
 <section class="hero"><div class="box goal"><div class="tag">${t(
   'MỤC TIÊU HẰNG NGÀY'
 )}</div><h1>${t('30 phút tiếng Anh')}</h1>
 <p id="stats"></p><progress id="time" max="1800"></progress>
 <button class="primary" onclick="daily()">▶　${
   day().seen.length ? t('Tiếp tục học') : t('Bắt đầu học')
 }　→</button>
 <button onclick="start(0,due())">${t('Ôn đến hạn')} (${
      due().length
    })</button></div>
 <div class="box"><div class="row"><span class="tag">${t(
   'TỪ NGẪU NHIÊN'
 )}</span><select aria-label="${t(
      'Tự đổi từ'
    )}" onchange="db.period=+this.value;save();widget()">${[15, 30, 60, 120]
      .map(
        (n) =>
          `<option value="${n}" ${n === db.period ? 'selected' : ''}>${
            n < 60 ? n + ' ' + t('phút') : n / 60 + ' ' + t('giờ')
          }</option>`
      )
      .join('')}</select></div><div id="widget"></div></div></section>
 <h2>${t('Luyện kỹ năng')}</h2><div class="grid">${modes
      .map(
        (m, i) =>
          `<button class="box" onclick="start(${i})">${icon(i)}${m}<small>${
            [
              t('Ôn cách quãng'),
              t('Nghe và gõ lại câu'),
              t('Đọc theo câu mẫu'),
              t('10 câu trắc nghiệm'),
            ][i]
          }</small></button>`
      )
      .join('')}</div>
 <h2>${t('Học theo chủ đề')}</h2>${courses()}${weekly()}`;
    widget();
    stats();
  } else if (p === 2 && l < 0)
    main.innerHTML = '<h1>' + t('Giáo trình') + '</h1>' + courses();
  else {
    main.innerHTML = `<h1>${topics[l] || names[p]}</h1>${
      l >= 0
        ? modes
            .map(
              (m, j) =>
                `<button onclick="start(${j},group(${l}))">${m}</button>`
            )
            .join(' ')
        : p === 1
        ? `<button class="primary" onclick="start(0,due())">${t(
            'Ôn đến hạn'
          )} (${due().length})</button> <button onclick="start(0,fav())">${t(
            'Ôn từ đã lưu'
          )}</button><h2>${t('Từ đã lưu')}</h2>`
        : `<input placeholder="${t(
            'Tìm từ tiếng Anh hoặc nghĩa tiếng Việt'
          )}" oninput="list(words.filter(x=>(x.en+x.vi).toLowerCase().includes(this.value.trim().toLowerCase())))">`
    }<div class="list"></div>`;
    list(l >= 0 ? group(l) : p === 1 ? fav() : words);
  }
}
function stats() {
  if (!page) {
    $('#stats').textContent =
      Math.floor(day().seconds / 60) +
      '/30 ' +
      t('phút') +
      ' · ' +
      day().seen.length +
      '/15 ' +
      t('thẻ');
    $('#time').value = day().seconds;
  }
}
function list(a) {
  $('.list').innerHTML =
    a
      .map(
        (x) =>
          `<button onclick="detail(${words.indexOf(x)})">${x.en} <span>${
            x.vi
          }</span></button>`
      )
      .join('') || t('Chưa có từ phù hợp.');
}
const tick = () => Math.floor(Date.now() / (60000 * db.period));
function widget() {
  slot = tick();
  let i = (slot * 17 + offset) % words.length,
    x = words[i];
  $('#widget').innerHTML = `<div class="word">${x.en}</div>${ipa(x)}<b>${
    x.vi
  }</b><p class="quote">${
    x.ex
  }</p><div class="row"><button onclick="speak(words[${i}].en)">▷ ${t(
    'Nghe'
  )}</button><button onclick="detail(${i})">${t(
    'Chi tiết'
  )}</button><button aria-label="${t(
    'Đổi từ'
  )}" onclick="offset++;widget()">↻</button></div>`;
}
function show(html) {
  card.innerHTML = html;
  if (!modal.open) modal.showModal();
}
function detail(i) {
  w = words[i];
  show(info());
}
function info() {
  return `<div class="word">${w.en}</div>${ipa(w)}<h3>${w.vi}</h3><p>${
    w.ex
  }</p><button onclick="speak(w.en)">▷ ${t(
    'Nghe từ'
  )}</button><button onclick="speak(w.ex)">▷ ${t(
    'Nghe câu'
  )}</button><button onclick="favorite(this)">${
    db.fav.includes(w.en) ? '★ ' + t('Đã lưu') : '☆ ' + t('Lưu từ')
  }</button>`;
}
function favorite(b) {
  let en = w.en,
    has = db.fav.includes(en);
  db.fav = has ? db.fav.filter((x) => x !== en) : [...db.fav, en];
  save();
  b.textContent = has ? '☆ ' + t('Lưu từ') : '★ ' + t('Đã lưu');
}
function daily() {
  const pool = [
    ...due(),
    ...shuffle(words.filter((x) => !db.due[x.en])),
  ].filter((x) => !day().seen.includes(x.en));
  start(
    0,
    (pool.length ? pool : due()).slice(
      0,
      day().seen.length >= 15 ? 15 : 15 - day().seen.length
    )
  );
}
function start(m, a = words) {
  if (!a.length)
    return show(
      `<h2>${t('Chưa có thẻ để ôn')}</h2><button onclick="start(3)">${t(
        'Làm quiz nhanh'
      )}</button>`
    );
  mode = m;
  queue = shuffle(a).slice(0, m ? 10 : 15);
  total = queue.length;
  score = 0;
  next();
}
const advance = `<button class="primary" onclick="next()">${t(
  'Tiếp theo'
)} →</button>`;
function next() {
  window.speechSynthesis?.cancel();
  if (!queue.length)
    return show(
      `<h2>${t('Hoàn thành!')}</h2><p>${
        mode === 1 || mode === 3
          ? score + '/' + total + ' ' + t('câu đúng')
          : total + ' ' + t('thẻ đã luyện')
      }</p><button onclick="modal.close()">${t('Kết thúc')}</button>`
    );
  w = queue.shift();
  let title = `<small>${modes[mode]} · ${
    total - queue.length
  }/${total}</small>`;
  let front = `<div class="word">${w.en}</div>${ipa(
    w
  )}<button onclick="speak(w.en)">▷ ${t('Nghe từ')}</button>`;
  if (!mode)
    show(
      title +
        front +
        `<button class="primary" onclick="flip()">${t('Lật thẻ')}</button>`
    );
  if (mode === 1) {
    show(
      title +
        `<h2>${t(
          'Gõ câu bạn nghe được'
        )}</h2><button onclick="speak(w.ex)">▷ ${t(
          'Nghe lại'
        )}</button><form onsubmit="event.preventDefault();answer(norm(this.elements[0].value)===norm(w.ex))"><input required autocomplete="off" spellcheck="false" aria-label="${t(
          'Câu trả lời'
        )}"><button class="primary">${t('Kiểm tra')}</button></form>`
    );
    speak(w.ex);
  }
  if (mode === 2)
    show(
      title +
        `<h2>${t('Nghe và đọc theo')}</h2><h3>${w.ex}</h3><p>${w.en} · ${
          w.vi
        }</p><button onclick="speak(w.ex)">▷ ${t(
          'Nghe mẫu'
        )}</button><button class="primary" onclick="mark();next()">${t(
          'Đã đọc'
        )} →</button>`
    );
  if (mode === 3)
    show(
      title +
        front +
        '<div class="list">' +
        shuffle([w, ...shuffle(words.filter((x) => x !== w)).slice(0, 3)])
          .map((x) => `<button onclick="answer(${x === w})">${x.vi}</button>`)
          .join('') +
        '</div>'
    );
}
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/[.,!?']/g, '')
    .trim()
    .replace(/\s+/g, ' ');
function mark() {
  if (!day().seen.includes(w.en)) day().seen.push(w.en);
  save();
}
function answer(ok) {
  mark();
  score += Number(ok);
  show(
    (ok ? `<b>✓ ${t('Chính xác')}</b>` : `<b>${t('Chưa đúng · Đáp án')}</b>`) +
      info() +
      '<hr>' +
      advance
  );
}
function flip() {
  let old = db.due[w.en]?.days || 0;
  let times = [
    0,
    1,
    Math.min(365, Math.max(3, old * 2)),
    Math.min(730, Math.max(7, old * 3)),
  ];
  show(
    info() +
      `<h3>${t('Bạn nhớ từ này đến đâu?')}</h3>` +
      times
        .map(
          (n, i) =>
            `<button onclick="rate(${n})">${
              [t('Lại'), t('Khó'), t('Tốt'), t('Dễ')][i]
            }<br>${n ? n + ' ' + t('ngày') : '10 ' + t('phút')}</button>`
        )
        .join('')
  );
}
function rate(days) {
  db.due[w.en] = { days, at: Date.now() + (days ? days * 86400000 : 600000) };
  mark();
  next();
}
modal.onclose = () => {
  save();
  window.speechSynthesis?.cancel();
  render(page, lesson);
};
let lastRefresh = Date.now();
setInterval(() => {
  if (document.hidden) return;
  if (modal.open && w && card.querySelector('small, .word')) {
    day().seconds++;
    if (day().seconds % 15 === 0) save();
    stats();
  }
  if (!page && slot !== tick()) widget();
  if (
    !modal.open &&
    Date.now() - lastRefresh >= 60000 &&
    (page === 0 || page === 1)
  ) {
    lastRefresh = Date.now();
    render(page);
  }
}, 1000);
boot();
