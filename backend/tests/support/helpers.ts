import http from 'http';

export function request(url: URL, payload: Record<string, unknown>, headers: Record<string, string> = {}) {
  return new Promise<{ status: number; data: unknown }>((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data),
          ...headers,
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode ?? 0, data: JSON.parse(body) });
          } catch {
            resolve({ status: res.statusCode ?? 0, data: body });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

export function uniqueEmail() {
  const seed = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  return `adrian-${seed}@example.com`;
}
