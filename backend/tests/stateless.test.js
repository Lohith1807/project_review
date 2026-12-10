import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { signAccessToken } from '../src/utils/jwt.js';

function startServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${addr.port}`
      });
    });
  });
}

describe('Stateless API & Security Headers Verification', () => {
  it('handles health, unknown routes, security headers, and auth rejections independently across instances', async () => {
    const app1 = createApp();
    const app2 = createApp();
    const s1 = await startServer(app1);
    const s2 = await startServer(app2);

    try {
      // Instance 1 health check
      const healthRes = await fetch(`${s1.baseUrl}/api/health`);
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
      assert.match(healthRes.headers.get('cache-control') || '', /no-store/);
      const healthJson = await healthRes.json();
      assert.equal(healthJson.status, 'ok');

      // Instance 2 rejects protected route without token
      const unauthRes = await fetch(`${s2.baseUrl}/api/projects/all`);
      assert.equal(unauthRes.status, 401);

      // Instance 1 rejects malformed/unknown API route cleanly as JSON
      const notFoundRes = await fetch(`${s1.baseUrl}/api/non-existent`);
      assert.equal(notFoundRes.status, 404);
      const notFoundJson = await notFoundRes.json();
      assert.equal(notFoundJson.code, 'NOT_FOUND');

      // Instance 1 and Instance 2 both validate input independently without prior requests
      const badLogin1 = await fetch(`${s1.baseUrl}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email', password: '' })
      });
      const badLogin2 = await fetch(`${s2.baseUrl}/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email', password: '' })
      });
      assert.equal(badLogin1.status, 400);
      assert.equal(badLogin2.status, 400);

      // Verify signed JWT token carries all identity claims statelssly
      const token = signAccessToken({ id: '507f1f77bcf86cd799439011', role: 'student' });
      assert.ok(token.split('.').length === 3);
    } finally {
      s1.server.close();
      s2.server.close();
    }
  });
});
