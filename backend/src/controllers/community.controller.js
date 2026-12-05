// Community controller — thin HTTP layer. Request validation lives in
// validations/community.schema.js (applied in community.routes.js); ownership checks
// live here and all SQL lives in services/community.service.js,
// which owns the community_posts / community_likes / community_comments tables.
const communityService = require('../services/community.service');

// GET /api/community?limit=20&offset=0 — public feed with like/comment counts + liked_by_me
async function list(req, res, next) {
  try {
    const { limit, offset } = req.query; // validated: ints, limit 1..50, offset >= 0
    const me = req.user.id;
    const { posts, total } = await communityService.listPosts(me, limit, offset);
    res.json({ posts, total, limit, offset });
  } catch (e) { next(e); }
}

// POST /api/community {text, tag} — create post as JWT user (validated in routes)
async function create(req, res, next) {
  try {
    const { text, tag } = req.body;
    const post = await communityService.createPost(req.user.id, text, tag);
    res.status(201).json({ success: true, post: { ...post, likes: 0, comments: 0, liked_by_me: false } });
  } catch (e) { next(e); }
}

// POST /api/community/:id/like — idempotent like (no toggle-off; use DELETE to unlike)
async function toggleLike(req, res, next) {
  try {
    const postId = req.params.id; // validated positive int
    const result = await communityService.likePost(postId, req.user.id);
    if (!result) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, liked: true, likes: result.likes });
  } catch (e) { next(e); }
}

// DELETE /api/community/:id/like — unlike (404 if post missing)
async function unlike(req, res, next) {
  try {
    const postId = req.params.id; // validated positive int
    const result = await communityService.unlikePost(postId, req.user.id);
    if (!result) return res.status(404).json({ error: 'Post not found' });
    res.json({ success: true, liked: false, likes: result.likes });
  } catch (e) { next(e); }
}

// GET /api/community/:id/comments — list comments (404 if post missing)
async function listComments(req, res, next) {
  try {
    const postId = req.params.id; // validated positive int
    const { limit, offset } = req.query; // validated: limit 1..100 (default 30)
    const comments = await communityService.listComments(postId, limit, offset);
    if (comments === null) return res.status(404).json({ error: 'Post not found' });
    res.json({ comments, limit, offset });
  } catch (e) { next(e); }
}

// POST /api/community/:id/comments {text} (validated in routes)
async function addComment(req, res, next) {
  try {
    const postId = req.params.id; // validated positive int
    const { text } = req.body;
    const comment = await communityService.addComment(postId, req.user.id, text);
    if (!comment) return res.status(404).json({ error: 'Post not found' });
    res.status(201).json({ success: true, comment });
  } catch (e) { next(e); }
}

// DELETE /api/community/:id — owner only
async function remove(req, res, next) {
  try {
    const postId = req.params.id; // validated positive int
    const result = await communityService.deletePost(postId, req.user.id);
    if (!result.found) return res.status(404).json({ error: 'Post not found' });
    if (result.forbidden) return res.status(403).json({ error: 'Forbidden' });
    res.json({ success: true });
  } catch (e) { next(e); }
}

module.exports = { list, create, toggleLike, unlike, listComments, addComment, remove };
