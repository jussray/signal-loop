import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBufferReviewHandoff } from '../src/core/buffer-handoff.ts';

const sha = 'a'.repeat(40);
const proofUrl = `https://github.com/acme/rocket/commit/${sha}`;
const base = {
  signalId: 'signal-123',
  status: 'approved' as const,
  decision: 'review' as const,
  repository: 'acme/rocket',
  sourceCommitSha: sha,
  proofUrl,
  channel: 'linkedin' as const,
  text: `A verified change shipped. ${proofUrl}`,
  firewallViolations: [],
};

test('creates a deterministic non-authorizing FCR handoff', async () => {
  const first = await createBufferReviewHandoff(base);
  const second = await createBufferReviewHandoff(base);
  assert.deepEqual(first, second);
  assert.equal(first.authority, 'fcr-reapproval-required');
  assert.equal(first.publication, 'not-authorized');
  assert.equal(first.contentFingerprint.length, 64);
  assert.equal('apiKey' in first, false);
  assert.equal('channelId' in first, false);
});

test('rejects unapproved, blocked, or firewall-failing content', async () => {
  await assert.rejects(createBufferReviewHandoff({ ...base, status: 'draft' }), /human-approved/);
  await assert.rejects(createBufferReviewHandoff({ ...base, decision: 'blocked' }), /blocked/);
  await assert.rejects(createBufferReviewHandoff({ ...base, firewallViolations: ['secret detected'] }), /blocked/);
});

test('rejects changed or missing source proof', async () => {
  await assert.rejects(createBufferReviewHandoff({ ...base, sourceCommitSha: 'bad' }), /exact GitHub commit/);
  await assert.rejects(createBufferReviewHandoff({ ...base, text: 'no proof attached to this draft' }), /exact proof URL/);
});
