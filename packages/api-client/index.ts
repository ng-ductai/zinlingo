export async function api<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? 'GET' : 'POST'
): Promise<T> {
  const key =
    path === 'results' || path === 'billing/orders' ? crypto.randomUUID() : null;
  const send = () =>
    fetch('/api/v1/' + path, {
      method,
      credentials: 'include',
      headers:
        body === undefined
          ? {}
          : {
              'Content-Type': 'application/json',
              ...(key ? { 'Idempotency-Key': key } : {}),
            },
      body: JSON.stringify(body),
    });
  const res = await send().catch((err) => {
    if (!key) throw err;
    return send();
  });
  if (!res.ok) throw Error(String(res.status));
  return res.json();
}
