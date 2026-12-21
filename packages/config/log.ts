let pending = 0;
let retryAt = 0;
export function log(service: string, entry: Record<string, unknown>) {
  const line = JSON.stringify(entry);
  console.log(line);
  if (!process.env.LOG_ENDPOINT || pending >= 10 || Date.now() < retryAt)
    return;
  pending++;
  const body = {
    streams: [
      {
        stream: { app: 'lingo', service },
        values: [[String(Date.now()) + '000000', line]],
      },
    ],
  };
  void fetch(process.env.LOG_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(2000),
  })
    .then(async (r) => {
      await r.body?.cancel();
      if (!r.ok) retryAt = Date.now() + 15000;
    })
    .catch(() => {
      retryAt = Date.now() + 15000;
    })
    .finally(() => {
      pending--;
    });
}
