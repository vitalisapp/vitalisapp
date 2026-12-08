// activityShare.controller.js — HTTP wiring for sharing a finished run.
// Authenticated owner/recipient endpoints live under /api/activity; the token-based
// public endpoints (JSON, PNG, HTML preview page) need no login by design.
const shares = require('../services/activityShare.service');
const messenger = require('../services/messenger.service');
const notificationController = require('./notification.controller');
const { renderSharePng, FORMATS } = require('../utils/shareImage');
const env = require('../config/env');

// Public base of THIS API (the page that carries the Open Graph tags). Configure
// PUBLIC_API_URL in production; otherwise it is derived from the request (trust proxy is on).
function apiBase(req) {
  const configured = String(process.env.PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(configured)) return configured;
  return `${req.protocol}://${req.get('host')}`;
}
const shareUrl = (req, token) => `${apiBase(req)}/share/activity/${token}`;

const escHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ─── owner ─────────────────────────────────────────────────────────────────
async function linkStatus(req, res, next) {
  try {
    const link = await shares.getLinkStatus(req.user.id, req.params.id);
    res.json({ ...link, url: link.token ? shareUrl(req, link.token) : null });
  } catch (e) { next(e); }
}

async function enableLink(req, res, next) {
  try {
    const link = await shares.enableLink(req.user.id, req.params.id, { hideEndpoints: req.body?.hide_endpoints !== false });
    res.json({ ...link, url: shareUrl(req, link.token) });
  } catch (e) { next(e); }
}

async function revokeLink(req, res, next) {
  try {
    res.json({ success: true, ...(await shares.revokeLink(req.user.id, req.params.id)) });
  } catch (e) { next(e); }
}

// Owner's own preview/download image. No public link required; honours the privacy toggle.
async function ownerImage(req, res, next) {
  try {
    const hide = req.query.hide !== '0';
    const format = Object.prototype.hasOwnProperty.call(FORMATS, req.query.format) ? req.query.format : 'portrait';
    const payload = await shares.getOwnerPreview(req.user.id, req.params.id, { hideEndpoints: hide });
    const png = await renderSharePng(payload, format);
    res.set({ 'Content-Type': 'image/png', 'Cache-Control': 'private, no-store' });
    res.send(png);
  } catch (e) { next(e); }
}

// Share into a conversation. The server persists the message, then pushes it over the existing
// Socket.IO server; the response carries the wire message for the sender's own UI.
async function shareMessage(req, res, next) {
  try {
    const { receiver_id: receiverId, hide_endpoints: hide, client_token: clientToken, reply_to_id: replyToId } = req.body;
    const result = await shares.shareToMessenger(req.user.id, req.params.id, {
      receiverId, hideEndpoints: hide !== false, clientToken: clientToken || null, replyToId: replyToId || null,
    });
    const message = await messenger.getWireMessageById(result.messageId, req.user.id);
    if (!result.duplicate) {
      // Real-time delivery over the app's existing Socket.IO server (same `receive-chat` event as
      // text messages). Offline recipients simply load it from history / the notification.
      try {
        const io = req.app.get('io');
        if (io) {
          const { isMe: _me, latitude: _la, longitude: _lo, is_read: _rd, ...wire } = message;
          io.to(String(receiverId)).emit('receive-chat', { ...wire, isMe: 0 });
          io.to(String(req.user.id)).emit('receive-chat', { ...wire, isMe: 1 }); // sender's other tabs
        }
      } catch (emitErr) {
        console.error('Activity share emit Error:', emitErr.message);
      }
      try {
        const senderName = await messenger.getDisplayName(req.user.id);
        await notificationController.notifyUser(receiverId, {
          message: `${senderName} shared a run with you`,
          type: 'info',
          category: 'SOCIAL',
          source: 'message',
          url: `/community/messages?with=${Number(req.user.id)}`,
          relatedType: 'user',
          relatedId: Number(req.user.id),
          title: `New chat from ${senderName}`,
          pushBody: `${senderName} shared a run with you.`,
          pushTag: `chat-${req.user.id}`,
        });
      } catch (notifErr) {
        console.error('Activity share notification Error:', notifErr.message); // never fail the send
      }
    }
    res.status(result.duplicate ? 200 : 201).json({ ...message, duplicate: result.duplicate });
  } catch (e) { next(e); }
}

// Read-only view for the two people in a Messenger share.
async function viewShared(req, res, next) {
  try {
    res.json(await shares.getMessengerShareView(req.user.id, req.params.shareId));
  } catch (e) { next(e); }
}

// ─── public (no login) ─────────────────────────────────────────────────────
function sendState(res, state) {
  if (state === 'revoked') return res.status(410).json({ error: 'This link has been turned off by its owner.', code: 'SHARE_REVOKED' });
  return res.status(404).json({ error: 'This link is not valid.', code: 'SHARE_NOT_FOUND' });
}

async function publicActivity(req, res, next) {
  try {
    const r = await shares.resolvePublic(req.params.token);
    if (r.state !== 'ok') return sendState(res, r.state);
    res.set('Cache-Control', 'no-store');
    res.json(r.payload);
  } catch (e) { next(e); }
}

async function publicImage(req, res, next) {
  try {
    const r = await shares.resolvePublic(req.params.token);
    if (r.state !== 'ok') return sendState(res, r.state);
    const format = Object.prototype.hasOwnProperty.call(FORMATS, req.query.format) ? req.query.format : 'og';
    const png = await renderSharePng(r.payload, format);
    // Helmet defaults CORP to same-origin; this image is meant to be embedded by the SPA and crawlers.
    res.set({ 'Cross-Origin-Resource-Policy': 'cross-origin', 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300' });
    res.send(png);
  } catch (e) { next(e); }
}

// Server-rendered preview page: Open Graph tags are in the first HTML response, so crawlers
// (Facebook, X, iMessage, Slack…) see them without running JavaScript.
async function publicPage(req, res, next) {
  try {
    const r = await shares.resolvePublic(req.params.token);
    res.set({ 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' });
    if (r.state !== 'ok') {
      const revoked = r.state === 'revoked';
      return res.status(revoked ? 410 : 404).send(page({
        title: 'VITALIS',
        body: `<h1>${revoked ? 'This link was turned off' : 'Link not found'}</h1><p>${revoked ? 'The owner stopped sharing this activity.' : 'This activity link is not valid.'}</p>`,
      }));
    }
    const p = r.payload;
    const base = apiBase(req);
    const url = `${base}/share/activity/${req.params.token}`;
    const image = `${base}/api/public/activity/${req.params.token}/image.png`;
    const mins = Math.max(1, Math.round((p.duration_s || 0) / 60));
    const title = `${p.name} — VITALIS`;
    const description = `${p.distance_km.toFixed(2)} km completed in ${mins} minute${mins === 1 ? '' : 's'}`;
    const app = String(env.frontendUrl || '').replace(/\/+$/, '');
    const appLink = /^https?:\/\//i.test(app) ? `${app}/share/activity/${req.params.token}` : null;
    res.send(page({
      title,
      head: `
<meta property="og:type" content="website">
<meta property="og:site_name" content="VITALIS">
<meta property="og:title" content="${escHtml(title)}">
<meta property="og:description" content="${escHtml(description)}">
<meta property="og:url" content="${escHtml(url)}">
<meta property="og:image" content="${escHtml(image)}">
<meta property="og:image:width" content="${FORMATS.og.width}">
<meta property="og:image:height" content="${FORMATS.og.height}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(title)}">
<meta name="twitter:description" content="${escHtml(description)}">
<meta name="twitter:image" content="${escHtml(image)}">`,
      body: `<img src="${escHtml(image)}" alt="${escHtml(title)}" width="${FORMATS.og.width}" height="${FORMATS.og.height}">
<h1>${escHtml(p.name)}</h1><p>${escHtml(description)}</p>
${appLink ? `<p><a class="btn" href="${escHtml(appLink)}">Open in VITALIS</a></p>` : ''}`,
    }));
  } catch (e) { next(e); }
}

function page({ title, head = '', body }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>${escHtml(title)}</title>${head}
<style>body{margin:0;background:#16171a;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px}img{max-width:100%;height:auto;border-radius:16px}h1{margin:16px 0 4px}p{color:#9a9aa0}.btn{display:inline-block;background:#43C85F;color:#0b1f10;padding:12px 24px;border-radius:999px;font-weight:700;text-decoration:none}</style>
</head><body>${body}</body></html>`;
}

module.exports = { ownerImage, linkStatus, enableLink, revokeLink, shareMessage, viewShared, publicActivity, publicImage, publicPage, shareUrl };
