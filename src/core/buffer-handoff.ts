import type { Channel } from './plans.ts';

const SHA = /^[0-9a-f]{40}$/i;
const ALLOWED_PROOF = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/commit\/[0-9a-f]{40}$/i;

export interface BufferHandoffInput {
  signalId: string;
  status: 'draft' | 'approved' | 'rejected';
  decision: 'ready' | 'review' | 'blocked';
  repository: string;
  sourceCommitSha: string;
  proofUrl: string;
  channel: Channel;
  text: string;
  firewallViolations: string[];
}

export interface BufferReviewHandoff {
  contract: 'signalloop/fcr-buffer-review-handoff@v1';
  authority: 'fcr-reapproval-required';
  publication: 'not-authorized';
  signalId: string;
  repository: string;
  sourceCommitSha: string;
  proofUrl: string;
  channel: Channel;
  text: string;
  contentFingerprint: string;
}

/**
 * Build a deterministic, non-authorizing handoff for FCR.
 * SignalLoop approval never grants Buffer/provider publication authority.
 */
export async function createBufferReviewHandoff(input: BufferHandoffInput): Promise<BufferReviewHandoff> {
  if (input.status !== 'approved') throw new Error('signal must be human-approved before handoff');
  if (input.decision === 'blocked' || input.firewallViolations.length > 0) {
    throw new Error('blocked or firewall-failing signal cannot be handed off');
  }
  if (!input.signalId.trim() || !input.repository.trim()) throw new Error('signal and repository are required');
  if (!SHA.test(input.sourceCommitSha) || !ALLOWED_PROOF.test(input.proofUrl)) {
    throw new Error('exact GitHub commit evidence is required');
  }
  if (!input.text.trim() || !input.text.includes(input.proofUrl)) {
    throw new Error('content must retain its exact proof URL');
  }

  const identity = {
    signalId: input.signalId,
    repository: input.repository,
    sourceCommitSha: input.sourceCommitSha.toLowerCase(),
    proofUrl: input.proofUrl,
    channel: input.channel,
    text: input.text,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(identity));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const contentFingerprint = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');

  return {
    contract: 'signalloop/fcr-buffer-review-handoff@v1',
    authority: 'fcr-reapproval-required',
    publication: 'not-authorized',
    ...identity,
    contentFingerprint,
  };
}
