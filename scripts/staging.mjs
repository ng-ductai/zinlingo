import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function stagingOrigin(value) {
  if (!value) throw Error('Missing STAGING_ORIGIN');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.origin !== value || url.hostname === 'localhost')
    throw Error('Expected an HTTPS origin without credentials, path or trailing slash');
  return url.origin;
}

export function checkConfig(env) {
  const origin = stagingOrigin(env.STAGING_ORIGIN);
  if (env.LEARN_ORIGIN !== origin || !env.ORIGINS?.split(',').includes(origin) ||
      env.SECURE_COOKIE !== 'true' || env.BILLING_MODE !== 'off')
    throw Error('Check LEARN_ORIGIN, ORIGINS, SECURE_COOKIE and BILLING_MODE');
  for (const key of ['RESEND_API_KEY','IDENTITY_FROM','GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET'])
    if (!env[key]?.trim()) throw Error('Missing ' + key);
}

export async function probe(value, expected, request = fetch) {
  const origin = stagingOrigin(value);
  async function read(path) {
    const response = await request(origin + path, {
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw Error(path + ' HTTP ' + response.status);
    return response.json();
  }
  const [app, api, providers] = await Promise.all([
    read('/version.json'), read('/api/v1/version'), read('/api/v1/identity/providers')
  ]);
  if (app.version !== expected || api.version !== expected) throw Error('Version mismatch');
  if (providers.googleEnabled !== true || providers.mailEnabled !== true)
    throw Error('Identity providers disabled');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
  if (process.argv.includes('--config')) checkConfig(process.env);
  else await probe(process.env.STAGING_ORIGIN, version);
  console.log('Preflight passed. Real email delivery and Google sign-in still require acceptance.');
}
