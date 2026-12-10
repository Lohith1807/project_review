import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthService } from '../src/services/authService.js';
import { createProtectMiddleware, authorize } from '../src/middleware/authMiddleware.js';
import { verifyAccessToken } from '../src/utils/jwt.js';

function createInMemoryUserRepo() {
  const users = new Map();
  let seq = 1;

  return {
    async findByEmail(email) {
      const normalized = String(email).toLowerCase();
      for (const u of users.values()) {
        if (u.email === normalized) return u;
      }
      return null;
    },
    async findByIdWithoutPassword(id) {
      const u = users.get(String(id));
      if (!u) return null;
      const { password, comparePassword, ...safe } = u;
      return safe;
    },
    async createUser({ name, email, password, role }) {
      const _id = String(seq++);
      const record = {
        _id,
        name,
        email: email.toLowerCase(),
        password,
        role: role || 'student',
        async comparePassword(candidate) {
          return candidate === this.password;
        }
      };
      users.set(_id, record);
      return record;
    }
  };
}

describe('authService and authMiddleware', () => {
  it('registers, logs in, and issues verifiable stateless JWT tokens', async () => {
    const repo = createInMemoryUserRepo();
    const authService = createAuthService(repo);

    const reg = await authService.register({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'pass123',
      role: 'student'
    });

    assert.ok(reg.token);
    assert.equal(reg.user.email, 'student@test.com');
    const decoded = verifyAccessToken(reg.token);
    assert.equal(decoded.id, reg.user._id);
    assert.equal(decoded.role, 'student');

    const loginRes = await authService.login({ email: 'student@test.com', password: 'pass123' });
    assert.ok(loginRes.token);

    await assert.rejects(
      () => authService.login({ email: 'student@test.com', password: 'wrong' }),
      /Invalid email or password/i
    );
  });

  it('enforces Bearer token authentication and RBAC roles', async () => {
    const repo = createInMemoryUserRepo();
    const authService = createAuthService(repo);
    const { token } = await authService.register({
      name: 'Student One',
      email: 's1@test.com',
      password: 'pass123',
      role: 'student'
    });

    const protect = createProtectMiddleware(repo);

    const noTokenErr = await new Promise((resolve) => {
      protect({ headers: {} }, {}, resolve);
    });
    assert.equal(noTokenErr.statusCode, 401);

    const req = { headers: { authorization: `Bearer ${token}` } };
    const passErr = await new Promise((resolve) => {
      protect(req, {}, resolve);
    });
    assert.equal(passErr, undefined);
    assert.equal(req.user.email, 's1@test.com');

    const teacherOnly = authorize('teacher');
    const rbacErr = await new Promise((resolve) => {
      teacherOnly(req, {}, resolve);
    });
    assert.equal(rbacErr.statusCode, 403);
  });
});
