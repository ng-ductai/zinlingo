const byId = id => document.getElementById(id);
const domain = name => 'http://' + name + '.zinlingo.localhost' + (location.port ? ':' + location.port : '');
const local = port => 'http://localhost:' + port;
const fallback = ['localhost','127.0.0.1'].includes(location.hostname);
const services = [
  ['learn','Zinlingo Learn',3000], ['admin','Admin · Studio',3001],
  ['api','API · Swagger',4000,'/docs'], ['worker','Worker'],
  ['grafana','Grafana',3002], ['prometheus','Prometheus',9090],
  ['minio','MinIO Console',9001], ['loki','Loki']
];
const url = (id,port) => fallback || ['prometheus','minio'].includes(id) ? local(port) : domain(id);
byId('docs').href = url('api',4000) + '/docs';
for (const [id,label,port,path=''] of services) {
  const card = document.createElement('article');
  const title = document.createElement(port ? 'a' : 'b');
  title.textContent = label + (port ? ' ↗' : '');
  if (port) title.href = url(id,port) + path;
  const status = document.createElement('span');
  status.id = id;
  status.textContent = 'Đang kiểm tra';
  card.append(title,status);
  byId('cards').append(card);
}
async function refresh() {
  if (byId('refresh').disabled) return;
  byId('refresh').disabled = true;
  try {
    const res = await fetch('/health',{signal:AbortSignal.timeout(6000)});
    const result = await res.json();
    byId('version').textContent = 'v' + result.version;
    let count = 0;
    for (const [id] of services) {
      const ok = result.services[id] === true;
      if (ok) count++;
      byId(id).dataset.ok = String(ok);
      byId(id).textContent = ok ? 'Sẵn sàng' : 'Chưa phản hồi';
    }
    byId('summary').textContent = count + '/' + services.length + ' dịch vụ sẵn sàng';
    byId('time').textContent = 'Kiểm tra lúc ' + new Date().toLocaleTimeString('vi-VN') + ' · Mỗi 15 giây';
  } catch {
    byId('summary').textContent = 'Mất kết nối với Portal';
    for (const [id] of services) {
      delete byId(id).dataset.ok;
      byId(id).textContent = 'Không rõ trạng thái';
    }
  } finally { byId('refresh').disabled = false; }
}
byId('refresh').onclick = refresh;
refresh();
setInterval(refresh,15000);
