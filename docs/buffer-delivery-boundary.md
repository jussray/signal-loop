# Buffer delivery boundary

SignalLoop remains the evidence-backed content intelligence and draft system. It does not store Buffer credentials or publish directly.

## Handoff to Founder Control Room

After a SignalLoop draft is human-approved and its truth firewall passes, the server-side `createBufferReviewHandoff` helper creates a deterministic SHA-256 fingerprinted envelope. The envelope binds the signal ID, repository, exact GitHub commit SHA, proof URL, channel, and final text.

The handoff is **not** a publishing authorization. FCR must independently:
1. Authenticate the founder and validate the exact source/evidence again.
2. Re-run its own content, channel, and security checks.
3. Obtain its own applicable approval or standing grant.
4. Reserve an idempotent execution and publish through its governed Buffer provider adapter.
5. Persist provider acceptance, Buffer post/channel identifiers, readback, and final delivery evidence.

A changed text, proof URL, commit, or channel changes the fingerprint. A missing or stale FCR receipt leaves the item in review. SignalLoop does not receive or retain `BUFFER_API_KEY`.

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
