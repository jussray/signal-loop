# Buffer delivery boundary

SignalLoop remains the evidence-backed content intelligence and draft system. It does not store Buffer credentials or publish directly.

## Handoff to Founder Control Room

After a SignalLoop draft is human-approved and its truth firewall passes, the server-side `createBufferReviewHandoff` helper creates a deterministic SHA-256 fingerprinted envelope. The envelope binds the signal ID, repository, exact GitHub commit SHA, proof URL, channel, and final text.

The handoff is **not** a publishing authorization. The authenticated SignalLoop app exposes a POST handoff action only when its FCR endpoint and dedicated bearer secret are configured. The intended FCR `POST /ingest/signalloop-handoffs` intake must independently check the founder-owned public repository and exact commit, rerun its own channel/content checks, then insert an unassigned `DRAFT` into the FCR content queue. The FCR row is not assigned to a provider account and has no approval fields.

Before any later provider action, FCR must independently:
1. Assign an approved business destination and validate its account-specific capabilities.
2. Re-run source, content, channel, and security checks against the exact current draft.
3. Obtain a fresh FCR founder approval bound to the exact content and any media.
4. Pass the separate provider capability, execution, and receipt gates.
5. Persist provider acceptance, destination identifiers, readback, and final delivery evidence if a provider action is later authorized.

A changed text, proof URL, commit, or channel changes the fingerprint. Duplicate handoffs are idempotent; changed payloads for the same signal are rejected rather than overwritten. The intake does not schedule or publish and never grants provider authority. SignalLoop does not receive or retain `BUFFER_API_KEY`.

## Automated review-only intake

Configure `FCR_HANDOFF_URL` to the FCR `/ingest/signalloop-handoffs` endpoint and set `FCR_HANDOFF_TOKEN` as a Cloudflare Worker secret. Configure the same random 32+ character value in FCR as `SIGNAL_LOOP_FCR_INGRESS_TOKEN`. Do not reuse the FSE MCP token. The endpoint must be HTTPS-only, use timing-safe bearer comparison, and fail closed when either side is unconfigured. The SignalLoop UI button is hidden until both local bindings exist. Production activation still requires provisioning the secret in both runtimes and verifying the deployed request/receipt path.

## Buffer CLI

The official Buffer CLI is an operator diagnostic and schema-discovery tool, not a Cloudflare Worker runtime dependency. On a trusted operator machine:

```bash
npm install -g @bufferapp/cli
buffer --version
buffer doctor
buffer account --output json
buffer channels list --output json
```

Use the CLI dry-run for local payload validation. Do not treat dry-run as approval or provider acceptance. FCR owns actual scheduling and publishing. Keep API keys in protected secrets or Buffer OAuth, never source control or browser code.

References: [Buffer CLI](https://developers.buffer.com/guides/cli.html) · [Buffer authentication](https://developers.buffer.com/guides/authentication.html)
