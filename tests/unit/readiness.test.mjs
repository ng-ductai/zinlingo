import test from 'node:test';
import assert from 'node:assert/strict';
import { checkConfig, probe, stagingOrigin } from '../../scripts/staging.mjs';
import { validate, summarize } from '../../infrastructure/local/progress.mjs';

test('staging rejects insecure origins and incomplete identity settings', () => {
  for (const value of ['', 'http://example.org', 'https://u:p@example.org', 'https://example.org/path'])
    assert.throws(() => stagingOrigin(value));
  const origin = 'https://stage.example.org';
  const env = { STAGING_ORIGIN:origin, LEARN_ORIGIN:origin, ORIGINS:origin,
    SECURE_COOKIE:'true', BILLING_MODE:'off', GOOGLE_CLIENT_ID:'fixture', GOOGLE_CLIENT_SECRET:'fixture',
    RESEND_API_KEY:'fixture', IDENTITY_FROM:'fixture@example.org' };
  checkConfig(env);
  for (const key of Object.keys(env)) assert.throws(() => checkConfig({...env,[key]:''}));
});

test('staging requires matching front and API versions and both providers', async () => {
  const run = (version, enabled) => probe('https://stage.example.org','1.0.0', async url =>
    Response.json(url.endsWith('providers') ? {googleEnabled:true,mailEnabled:enabled} :
      {version:url.endsWith('.json') ? '1.0.0' : version}));
  await run('1.0.0',true);
  await assert.rejects(run('1.0.1',true),/Version mismatch/);
  await assert.rejects(run('1.0.0',false),/disabled/);
});

test('portal weights by work items and rejects invalid or duplicate groups', () => {
  const group = {scope:'MVP',module:'core',total:3,done:2,blocked:1};
  const snapshot = groups => validate({date:'2026-12-31',groups});
  const {groups} = snapshot([group,{...group,scope:'Future',total:1,done:0}]);
  assert.equal(summarize(groups).percent,50);
  assert.equal(summarize(groups,'MVP').blocked,1);
  assert.equal(summarize(groups,'Production').percent,null);
  assert.throws(() => snapshot([group,group]));
  assert.throws(() => snapshot([{...group,done:3}]));
  assert.throws(() => snapshot([{...group,module:'<script>'}]));
});
