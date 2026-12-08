const jwt = require('jsonwebtoken');
const { COOKIE_NAME, getClearCookieOptions } = require('../utils/cookies');
const { verifySession } = require('../config/jwt');

function clearSessionCookie(req, res) {
  // Clear stale cookie with the same options so the browser actually drops it
  try {
    res.clearCookie(COOKIE_NAME, getClearCookieOptions(req));
  } catch (_) {}
}

// Authenticate a cookie session and populate req.user.
//
// This is shared by verifyUser AND the role gates. Role gates can be mounted
// in src/routes/index.js (before a router's own verifyUser), so they must be
// able to authenticate the request themselves instead of relying on req.user
// already being set.
async function authenticate(req, res, next) {
  // Cookie-only (no Bearer fallback) so XSS can't steal a token from storage.
  const token = req.cookies?.[COOKIE_NAME];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Unauthorized', code: 'UNAUTHORIZED', requestId: req.id });
  }

  let decoded;
  try {
    decoded = verifySession(jwt, token);
    if (!decoded?.id) {
      clearSessionCookie(req, res);
      return res.status(401).json({ success: false, error: 'Invalid session', code: 'INVALID_SESSION', requestId: req.id });
    }
  } catch (err) {
    clearSessionCookie(req, res);
    return res.status(401).json({ success: false, error: 'Invalid session', code: 'INVALID_SESSION', requestId: req.id });
  }

  // Enforces token_version (logout/password change revokes cookies) + soft-
  // deactivation gate (Module 1: a deactivated account loses all routes).
  try {
    const db = require('../config/db');
    const [rows] = await db.execute(
      'SELECT id, email, is_verified, token_version, status, role, accepted_terms_at, accepted_terms_version FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );
    if (rows.length === 0) {
      clearSessionCookie(req, res);
      return res.status(401).json({ success: false, error: 'Invalid session', code: 'INVALID_SESSION', requestId: req.id });
    }
    const u = rows[0];
    if (u.status === 'deactivated') {
      clearSessionCookie(req, res);
      return res.status(403).json({ error: 'Account deactivated', code: 'ACCOUNT_DEACTIVATED' });
    }
    if (Number(u.token_version || 0) !== Number(decoded.tv || 0)) {
      clearSessionCookie(req, res);
      return res.status(401).json({ error: 'Session revoked. Please sign in again.', code: 'SESSION_REVOKED' });
    }
    // Soft verification: unverified accounts keep full access. is_verified is
    // exposed on req.user so individual routes can opt into stricter checks.
    req.user = {
      id: u.id,
      email: u.email,
      is_verified: Boolean(u.is_verified),
      role: u.role || 'member',
      status: u.status,
      accepted_terms_at: u.accepted_terms_at,
      accepted_terms_version: u.accepted_terms_version,
    };
    return next();
  } catch (e) {
    return next(e);
  }
}

// Normal route-level middleware. A mount-level gate may already have
// authenticated this request, so skip the duplicate DB lookup in that case.
const verifyUser = (req, res, next) => {
  if (req.user) return next();
  return authenticate(req, res, next);
};

// Run `onReady` only after a session user exists on req.user. Role gates use
// this so they work both before and after router-level verifyUser.
function withAuthenticatedUser(req, res, next, onReady) {
  if (req.user) return onReady();
  return authenticate(req, res, (err) => {
    if (err) return next(err);
    return onReady();
  });
}

// Module 1 — admin gate for governance endpoints (Module 7 builds the panel
// on this). Reads the role loaded by verifyUser — zero extra queries when a
// route has already authenticated.
function requireAdmin(req, res, next) {
  return withAuthenticatedUser(req, res, next, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required', code: 'FORBIDDEN_ADMIN' });
    }
    next();
  });
}

// Role middleware — member-only gate. Mirror of requireAdmin: an admin hitting
// a member-app endpoint (dashboard, logs, plans, meal tracker…) is bounced
// with 403 so the admin role can't spray member endpoints directly. The
// frontend counterpart (MemberRoute / AdminRoute) is what handles the
// redirect-to-own-dashboard UX; this is the API-level enforcement.
function requireMember(req, res, next) {
  return withAuthenticatedUser(req, res, next, () => {
    if (req.user?.role === 'admin') {
      return res.status(403).json({
        error: 'This is a member-only endpoint. Admins use /api/admin.',
        code: 'FORBIDDEN_MEMBER',
      });
    }
    next();
  });
}

// Generic variant for future role needs (e.g. moderator). Valid roles only —
// fails closed for anything the verifyUser role column doesn't carry.
function requireRole(role) {
  return (req, res, next) =>
    withAuthenticatedUser(req, res, next, () => {
      if (req.user?.role !== role) {
        return res.status(403).json({ error: `Role '${role}' required`, code: 'FORBIDDEN_ROLE' });
      }
      next();
    });
}

// Attach the helpers to the middleware function itself (it is the module export),
// so both `require(...)` and `require(...).requireAdmin` keep working and the
// property types are visible to the type checker.
verifyUser.COOKIE_NAME = COOKIE_NAME;
verifyUser.requireAdmin = requireAdmin;
verifyUser.requireMember = requireMember;
verifyUser.requireRole = requireRole;
module.exports = verifyUser;
