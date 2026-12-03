// tests/unit/google-avatar.test.js — Google sign-in adopts the account photo
// as a DEFAULT avatar only (never overwrites an existing one). Google client
// and DB are stubbed via require.cache; no network.
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const dbPath = require.resolve('../../src/config/db');
const servicePath = require.resolve('../../src/services/auth.service');
const gauthPath = require.resolve('google-auth-library');

const PIC = 'https://lh3.googleusercontent.com/a/abc=s96-c';

let user;
let profileAvatar;
let avatarWrites;
let payload;

function install() {
  avatarWrites = [];
  const execute = async (sql, params = []) => {
    if (/^SELECT id, name, email, phone, password/.test(sql)) {
      return [user && params[0] === user.email ? [{ ...user }] : []];
    }
    if (/^SELECT avatar_url FROM user_profiles/.test(sql)) {
      return [profileAvatar ? [{ avatar_url: profileAvatar }] : []];
    }
    if (/^UPDATE users SET avatar_url = \? WHERE id = \?/.test(sql)) {
      avatarWrites.push(params[0]);
      if (user) user.avatar_url = params[0];
      return [{ affectedRows: 1 }];
    }
    if (/^INSERT INTO users/.test(sql)) {
      user = { id: 99, name: params[0], email: params[1], avatar_url: params[5], is_verified: 1, token_version: 0 };
      return [{ insertId: 99 }];
    }
    if (/^SELECT id, name, email, fitness_goal, avatar_url/.test(sql)) return [[{ ...user }]];
    return [{ affectedRows: 1 }];
  };
  require.cache[dbPath] = {
    id: dbPath, filename: dbPath, loaded: true,
    exports: { execute, query: execute, getConnection: async () => ({ execute, release() {} }) },
  };
  class FakeClient {
    async getToken() { return { tokens: { id_token: 'x', access_token: 'at-123' } }; }
    async verifyIdToken() { return { getPayload: () => payload }; }
  }
  require.cache[gauthPath] = {
    id: gauthPath, filename: gauthPath, loaded: true, exports: { OAuth2Client: FakeClient },
  };
  delete require.cache[servicePath];
  return require(servicePath);
}

beforeEach(() => {
  user = null;
  profileAvatar = null;
  payload = { name: 'Ana', email: 'ana@example.com', email_verified: true, picture: PIC };
});

describe('googleLogin avatar', () => {
  it('saves the Google photo for a brand-new account', async () => {
    const svc = install();
    const r = await svc.googleLogin('code');
    assert.equal(r.isNewUser, true);
    assert.equal(r.latestAvatar, PIC);
    assert.deepEqual(avatarWrites, [PIC]);
  });

  it('fills in the photo for an existing Google user with no avatar', async () => {
    user = { id: 5, name: 'Ana', email: 'ana@example.com', avatar_url: null, is_verified: 1, token_version: 0 };
    const svc = install();
    const r = await svc.googleLogin('code');
    assert.equal(r.latestAvatar, PIC);
  });

  it('never overwrites an avatar the user uploaded', async () => {
    user = { id: 5, name: 'Ana', email: 'ana@example.com', avatar_url: 'data:image/png;base64,AAA', is_verified: 1, token_version: 0 };
    const svc = install();
    const r = await svc.googleLogin('code');
    assert.equal(r.latestAvatar, 'data:image/png;base64,AAA');
    assert.deepEqual(avatarWrites, []);
  });

  it('never overwrites a profile-table avatar', async () => {
    user = { id: 5, name: 'Ana', email: 'ana@example.com', avatar_url: null, is_verified: 1, token_version: 0 };
    profileAvatar = 'data:image/png;base64,BBB';
    const svc = install();
    const r = await svc.googleLogin('code');
    assert.equal(r.latestAvatar, 'data:image/png;base64,BBB');
    assert.deepEqual(avatarWrites, []);
  });

  it('falls back to the userinfo endpoint when the ID token has no picture', async () => {
    delete payload.picture;
    const realFetch = global.fetch;
    global.fetch = async (url, opts) => {
      assert.match(String(url), /googleapis\.com\/oauth2\/v3\/userinfo/);
      assert.equal(opts.headers.Authorization, 'Bearer at-123');
      return { ok: true, json: async () => ({ picture: PIC }) };
    };
    try {
      const svc = install();
      const r = await svc.googleLogin('code');
      assert.equal(r.latestAvatar, PIC);
    } finally {
      global.fetch = realFetch;
    }
  });

  it('signs in without an avatar when Google sends no picture', async () => {
    delete payload.picture;
    const realFetch = global.fetch;
    global.fetch = async () => ({ ok: false, json: async () => ({}) });
    try {
      const svc = install();
      const r = await svc.googleLogin('code');
      assert.equal(r.latestAvatar, null);
      assert.deepEqual(avatarWrites, []);
    } finally {
      global.fetch = realFetch;
    }
  });
});

describe('sanitizeGooglePicture', () => {
  it('accepts only https googleusercontent URLs', () => {
    const { sanitizeGooglePicture: s } = install();
    assert.equal(s(PIC), PIC);
    assert.equal(s('http://lh3.googleusercontent.com/a/x'), null);
    assert.equal(s('https://evil.example.com/a.png'), null);
    assert.equal(s('https://googleusercontent.com.evil.com/a.png'), null);
    assert.equal(s('javascript:alert(1)'), null);
    assert.equal(s(''), null);
    assert.equal(s(undefined), null);
    assert.equal(s('https://lh3.googleusercontent.com/' + 'a'.repeat(2100)), null);
  });
});
