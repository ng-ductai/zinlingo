import assert from 'node:assert/strict';
import http from 'node:http';
const port = Number(process.env.ZIN_PORT || 80);
function request(host, path, method='GET') {
  return new Promise((resolve,reject) => {
    const req = http.request({hostname:'127.0.0.1', port, path, method, headers:{
      host:host+':'+port, origin:'http://'+host+(port===80?'':':'+port),
      'content-type':'application/json'
    }}, res => {
      let body='';
      res.setEncoding('utf8');
      res.on('data', s => body+=s);
      res.on('end', () => resolve({status:res.statusCode,body}));
    });
    req.on('error',reject);
    req.setTimeout(9000,()=>req.destroy(Error('timeout')));
    req.end(method==='POST'?'{}':undefined);
  });
}
const portal='dev.zinlingo.localhost';
assert.match((await request(portal,'/')).body,/Developer Portal/);
assert.equal((await request('untrusted.invalid','/')).status,421);
assert.equal((await request(portal,'/server.mjs')).status,404);
assert.equal((await request(portal,'/health','POST')).status,405);
assert.match((await request(portal,'/')).body, /Tiến độ dự án/);
for (const asset of ['dashboard.mjs', 'progress.mjs'])
  assert.equal((await request(portal, '/' + asset)).status, 200);
assert.equal((await request(portal, '/jira.json')).status, 404);
let state;
for (let i=0; i<8; i++) {
  state=JSON.parse((await request(portal,'/health')).body);
  if (Object.values(state.services).every(Boolean)) break;
  await new Promise(resolve=>setTimeout(resolve,5500));
}
assert.ok(Object.values(state.services).every(Boolean), JSON.stringify(state.services));
assert.equal(Object.keys(state.services).length,8);
for (const host of ['zinlingo','learn.zinlingo','admin.zinlingo']) {
  const h=host+'.localhost';
  assert.equal(JSON.parse((await request(h,'/version.json')).body).version,state.version);
  assert.equal((await request(h,'/api/words')).status,200);
  assert.equal((await request(h,'/api/v1/login','POST')).status,400);
}
assert.equal((await request('api.zinlingo.localhost','/health')).status,200);
console.log('Local routes OK',state);
