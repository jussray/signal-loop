import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';

test('desktop and mobile art are public binary WebP and require no session', async () => {
  for (const path of ['/assets/signal-world.webp', '/assets/signal-world-mobile.webp']) {
    const response = await worker.fetch(new Request(`https://signal-loop.example${path}`), {} as never);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'image/webp');
    assert.match(response.headers.get('Cache-Control') ?? '', /public/);
    const image = new Uint8Array(await response.arrayBuffer());
    assert.equal(new TextDecoder().decode(image.slice(0, 4)), 'RIFF');
    assert.ok(image.byteLength > 12_000);
  }
});

test('unknown asset path cannot access a private resource', async () => {
  const response = await worker.fetch(new Request('https://signal-loop.example/assets/../private'), {} as never);
  assert.notEqual(response.status, 200);
});
test('approved Loop dragon portrait is public exact bytes and read-only',async()=>{
 const {createHash}=await import('node:crypto');
 const url='https://signal-loop.example/assets/loop-portrait.webp';
 const res=await worker.fetch(new Request(url),{} as never);
 assert.equal(res.status,200);assert.equal(res.headers.get('Content-Type'),'image/webp');
 const bytes=await res.arrayBuffer();assert.equal(bytes.byteLength,39808);
 assert.equal(createHash('sha256').update(Buffer.from(bytes)).digest('hex'),'800595efd3221d04ede63f6f08aafd650de0e14bb9dbdf24d345d3e5e640d39a');
 const head=await worker.fetch(new Request(url,{method:'HEAD'}),{} as never);assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
 const post=await worker.fetch(new Request(url,{method:'POST'}),{} as never);assert.equal(post.status,405);
});
