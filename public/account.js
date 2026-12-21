let profile = null,
  pending = Promise.resolve(),
  blocked = false,
  last = '';
const emptyState = () => ({
  days: {},
  due: {},
  fav: [],
  ipa: true,
  period: 60,
  voice: 'en-US',
});
const guest = () => JSON.parse(localStorage.lingo || 'null') || emptyState();
const errors = {
  invalid: tr('Kiểm tra lại thông tin.', 'Check your details.'),
  wrong: tr('Sai tên hoặc mật khẩu.', 'Invalid name or password.'),
  taken: tr('Tên này đã được sử dụng.', 'Name already in use.'),
  slow: tr('Hãy thử lại sau một phút.', 'Try again in one minute.'),
  conflict: tr(
    'Tiến độ đã thay đổi ở tab khác. Tải lại để xem bản trên máy chủ.',
    'Progress changed in another tab. Reload for the server version.'
  ),
  expired: tr(
    'Phiên đã thay đổi. Vui lòng tải lại.',
    'Session changed. Please reload.'
  ),
};
async function api(path, method = 'GET', body) {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  });
  const value = await response.json();
  if (!response.ok) throw Error(value.error);
  return value;
}
function message(e) {
  return (
    errors[e.message] ||
    tr('Không kết nối được máy chủ.', 'Server unavailable.')
  );
}
function storeProgress(state) {
  const snapshot = JSON.stringify(state);
  if (!profile) {
    localStorage.lingo = snapshot;
    return;
  }
  if (blocked || snapshot === last) return;
  last = snapshot;
  pending = pending.then(async () => {
    if (blocked) return;
    try {
      const reply = await api('state', 'PUT', {
        name: profile.name,
        revision: profile.revision,
        state: JSON.parse(snapshot),
      });
      profile.revision = reply.revision;
    } catch (e) {
      blocked = true;
      $('#status').textContent = tr('Chưa lưu. ', 'Unsaved. ') + message(e);
    }
  });
}
function activate(user) {
  profile = user.name ? user : null;
  db = profile ? user.state || emptyState() : guest();
  last = JSON.stringify(db);
  blocked = false;
  $('#account').textContent = profile ? user.name : tr('Đăng nhập', 'Sign in');
  $('#voice').value = db.voice;
  render(0);
}
function accountPanel(register = false) {
  if (profile) {
    show(
      '<h2>' +
        profile.name +
        '</h2><p>' +
        tr('Tiến độ riêng theo tài khoản', 'Personal learning profile') +
        '</p><button id="out">' +
        tr('Đăng xuất', 'Sign out') +
        '</button><p role="alert"></p>'
    );
    $('#out').onclick = async () => {
      try {
        await pending;
        await api('logout', 'POST', {});
        location.reload();
      } catch (e) {
        $('article [role=alert]').textContent = message(e);
      }
    };
    return;
  }
  const login = tr('Đăng nhập', 'Sign in'),
    create = tr('Tạo tài khoản', 'Create account');
  show(`<h2>${register ? create : login}</h2>
 <form id="auth"><label>${tr(
   'Tên đăng nhập',
   'Username'
 )}<input name="username" autocomplete="username" required pattern="[A-Za-z0-9_\\-]{3,32}" placeholder="a–z, 0–9, _, - (3–32)"></label>
 <label>${tr(
   'Mật khẩu (10–128 ký tự)',
   'Password (10–128 characters)'
 )}<input type="password" autocomplete="${
    register ? 'new' : 'current'
  }-password" required minlength="10" maxlength="128" name="password"></label>
 <p>${tr(
   'Dữ liệu khách lưu riêng trên thiết bị.',
   'Guest progress stays separate on this device.'
 )}</p>
 <p role="alert"></p><button class="primary">${
   register ? create : login
 }</button></form>
 <button id="switch">${register ? login : create}</button>`);
  $('#switch').onclick = () => accountPanel(!register);
  $('#auth').onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    form.querySelector('button').disabled = true;
    try {
      const user = await api(register ? 'register' : 'login', 'POST', {
        name: form.elements.username.value,
        password: form.elements.password.value,
      });
      activate(user);
      modal.close();
    } catch (e) {
      form.querySelector('[role=alert]').textContent = message(e);
    } finally {
      form.querySelector('button').disabled = false;
    }
  };
}
async function boot() {
  $('#locale').value = language;
  $('#locale').onchange = async (e) => {
    localStorage.language = e.target.value;
    await pending;
    location.reload();
  };
  $('#voice').setAttribute('aria-label', tr('Giọng đọc', 'Voice'));
  $('.close').setAttribute('aria-label', tr('Đóng', 'Close'));
  $('#account').onclick = () => accountPanel();
  try {
    activate(await api('me'));
  } catch (e) {
    activate({});
    $('#status').textContent =
      message(e) + tr(' Đang dùng chế độ khách.', ' Guest mode active.');
  }
}
function weekly() {
  const values = Array.from(
    { length: 7 },
    (_, i) => db.days[date(6 - i)]?.seen.length || 0
  );
  const max = Math.max(15, ...values);
  const bars = values
    .map((v, i) => {
      const label = new Date(date(6 - i)).toLocaleDateString(language, {
        weekday: 'short',
      });
      return `<div><b>${v}</b><div style="height:${
        Math.round((84 * v) / max) + 3
      }px"></div><small>${label}</small></div>`;
    })
    .join('');
  return `<h2>${tr(
    'Số thẻ đã luyện trong 7 ngày',
    'Cards practiced in the last 7 days'
  )}</h2><section class="box week">${bars}</section>`;
}
