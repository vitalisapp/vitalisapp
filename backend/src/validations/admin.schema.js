// admin.schema.js — admin panel writes. Bodies are STRICT (unexpected fields => 400).
// Self-action and last-admin rules stay in admin.service; list queries are clamped
// by the service, so only ids and mutation bodies are validated here.
const { z, idParam, oneOf } = require('./common.schema');
const { ROLES, STATUSES } = require('../services/admin.service');

const userIdParams = idParam('id', 'Invalid user id');
const postIdParams = idParam('id', 'Invalid post id');

const roleSchema = z.object({ role: oneOf(ROLES, 'role') }).strict();

const statusSchema = z
  .object({
    status: oneOf(STATUSES, 'status'),
    // Written into the audit trail (admin_actions.details is varchar(500) incl. the email).
    reason: z.string().trim().max(300, 'Reason must be 300 characters or less.').optional(),
  })
  .strict();

module.exports = { userIdParams, postIdParams, roleSchema, statusSchema };
