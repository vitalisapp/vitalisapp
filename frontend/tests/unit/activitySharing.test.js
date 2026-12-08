import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { newClientToken } from '../../src/lib/clientToken.js';
import { toReplyPreview, REPLY_SNIPPET_MAX } from '../../src/features/user/Social/replyPreview.js';
import { dayPartTitle } from '../../src/components/activity/activityFormat.js';

describe('newClientToken', () => {
  it('matches the server rule (8-64 chars, url-safe) and is unique per call', () => {
    const a = newClientToken();
    const b = newClientToken();
    assert.match(a, /^[A-Za-z0-9_-]{8,64}$/);
    assert.notEqual(a, b);
  });
});

describe('toReplyPreview', () => {
  it('keeps id, sender and a short snippet of text', () => {
    const p = toReplyPreview({ id: 7, sender_id: 3, content: 'x'.repeat(500) });
    assert.equal(p.id, 7);
    assert.equal(p.sender_id, 3);
    assert.equal(p.type, 'text');
    assert.equal(p.content.length, REPLY_SNIPPET_MAX);
  });

  it('summarises an activity card instead of dumping its internal text', () => {
    const p = toReplyPreview({ id: 8, sender_id: 3, message_type: 'activity', content: 'Shared a run: 5.24 km' });
    assert.equal(p.type, 'activity');
    assert.equal(p.content, 'Shared a run');
  });

  it('tolerates a missing body', () => {
    assert.equal(toReplyPreview({ id: 1, sender_id: 2 }).content, '');
  });
});

describe('dayPartTitle', () => {
  it('names the run by the viewer-local time of day', () => {
    const at = (h) => new Date(2026, 11, 8, h, 30).toISOString();
    assert.equal(dayPartTitle(at(7)), 'Morning Run');
    assert.equal(dayPartTitle(at(14)), 'Afternoon Run');
    assert.equal(dayPartTitle(at(20)), 'Evening Run');
  });

  it('falls back to "Run" without a usable date', () => {
    assert.equal(dayPartTitle(null), 'Run');
    assert.equal(dayPartTitle('garbage'), 'Run');
  });
});
