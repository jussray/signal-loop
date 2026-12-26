import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BRAND_CSS, BRAND_JS, GLOBAL_SHELL_CSS, brandWelcomeMarkup } from '../src/brand.ts';

test('public welcome links to existing signup and login without inventing OAuth', () => {
  const html = brandWelcomeMarkup(false);
  assert.match(html, /href="\/signup"/);
  assert.match(html, /href="\/login"/);
  assert.doesNotMatch(html, /google\.com\/o\/oauth|appleid\.apple\.com/);
});

test('signed-in welcome routes the primary action to the existing app', () => {
  const html = brandWelcomeMarkup(true);
  assert.match(html, /href="\/app"/);
});

test('plans preserve the actual free allowance and founder-gated Pro pricing', () => {
  const html = brandWelcomeMarkup(false);
  assert.match(html, /1 public repository/);
  assert.match(html, /30 drafts \/ month/);
  assert.match(html, /Not priced/);
  assert.match(html, /Founder-gated/);
  assert.doesNotMatch(html, /\$9|\$29|unlimited repos/i);
});

test('publishing remains human-controlled; no fake connected account signals', () => {
  const html = brandWelcomeMarkup(false);
  assert.match(html, /You approve before a post is copied/);
  assert.match(html, /No simulated account activity/);
  assert.match(html, /automated publishing|autoposting/i);
});

test('responsive glass scenery, reduced motion, and mobile nav are present', () => {
  assert.match(BRAND_CSS, /backdrop-filter:blur/);
  assert.match(BRAND_CSS, /@media\(max-width:680px\)/);
  assert.match(BRAND_CSS, /prefers-reduced-motion:reduce/);
  assert.match(BRAND_CSS, /sl-ripple/);
  assert.match(BRAND_JS, /aria-expanded/);
  assert.match(BRAND_JS, /localStorage\.setItem/);
  assert.match(GLOBAL_SHELL_CSS, /body:not\(\.sl-welcome\)/);
});

test('ambient audio is opt-in and stops when the tab is hidden', () => {
  assert.match(BRAND_JS, /AudioContext/);
  assert.match(BRAND_JS, /document\.hidden&&playing/);
  assert.match(BRAND_JS, /source\.stop/);
  assert.match(brandWelcomeMarkup(), /aria-pressed="false" aria-label="Toggle optional ambient water sounds"/);
});

test('all four companions only set a visual preference', () => {
  const html=brandWelcomeMarkup();
  assert.equal((html.match(/data-sl-companion=/g) || []).length, 4);
  assert.match(html,/Companions are visual concepts/);
});
test('Loop choice uses the approved dragon portrait without relabeling the older hero art',()=>{
 const html=brandWelcomeMarkup();
 assert.match(html,/data-sl-companion="loop"[^>]*>[\s\S]*?<img class="sl-loop-portrait" src="\/assets\/loop-portrait\.webp"[^>]*>/);
 assert.match(html,/builder and a robotic companion concept/i);
 assert.match(html,/Companions are visual concepts/);
});


test('dashboard visual reflects the existing local choice without writing state or claiming work',async()=>{
 const {runInNewContext}=await import('node:vm');
 for(const [value,expected] of [[null,true],['loop',true],['vox',false],['nova',false],['kairo',false],['invalid',true]] as const){
  const portrait={hidden:true},symbol={hidden:false};
  runInNewContext(BRAND_JS,{document:{querySelector(q:string){return q==='[data-sl-dashboard-loop]'?portrait:q==='[data-sl-dashboard-symbol]'?symbol:null}},localStorage:{getItem(k:string){assert.equal(k,'sl-companion');return value},setItem(){throw Error('dashboard must not write')}}});
  assert.equal(portrait.hidden,!expected);assert.equal(symbol.hidden,expected);
 }
 const portrait={hidden:true},symbol={hidden:false};
 runInNewContext(BRAND_JS,{document:{querySelector(q:string){return q==='[data-sl-dashboard-loop]'?portrait:q==='[data-sl-dashboard-symbol]'?symbol:null}},localStorage:{getItem(){throw Error('storage unavailable')}}});
 assert.equal(portrait.hidden,false);assert.equal(symbol.hidden,true);
});

test('actual welcome chooser selection controls only the matching dashboard visual',async()=>{
 const {runInNewContext}=await import('node:vm');
 let stored:string|null=null,writes=0;const status={textContent:''};
 const storage={getItem(key:string){assert.equal(key,'sl-companion');return stored},setItem(key:string,value:string){assert.equal(key,'sl-companion');stored=value;writes++}};
 const choices=['loop','vox','nova','kairo'].map(id=>{
  let pressed='false',clicked=()=>{};const check={textContent:''};
  return {id,check,get pressed(){return pressed},getAttribute(k:string){return k==='data-sl-companion'?id:pressed},setAttribute(k:string,v:string){assert.equal(k,'aria-pressed');pressed=v},querySelector(q:string){return q==='.sl-check'?check:{textContent:id}},addEventListener(e:string,cb:()=>void){assert.equal(e,'click');clicked=cb},click(){clicked()}};
 });
 const root={querySelector(q:string){return q==='[data-sl-chosen]'?status:null},querySelectorAll(){return choices}};
 runInNewContext(BRAND_JS,{document:{querySelector(q:string){return q==='.sl-app'?root:null}},localStorage:storage});
 assert.equal(choices[0]!.pressed,'true');assert.equal(writes,0);
 choices[1]!.click();assert.equal(stored,'vox');assert.equal(writes,1);assert.equal(choices[0]!.pressed,'false');assert.equal(choices[1]!.pressed,'true');assert.match(status.textContent,/No publishing actions are automatic/);
 const dashboard=()=>{const portrait={hidden:true},symbol={hidden:false};runInNewContext(BRAND_JS,{document:{querySelector(q:string){return q==='[data-sl-dashboard-loop]'?portrait:q==='[data-sl-dashboard-symbol]'?symbol:null}},localStorage:storage});return {portrait,symbol}};
 assert.equal(dashboard().portrait.hidden,true);assert.equal(writes,1);
 choices[0]!.click();assert.equal(stored,'loop');assert.equal(writes,2);assert.equal(dashboard().portrait.hidden,false);assert.equal(dashboard().symbol.hidden,true);assert.equal(writes,2);
});

test('the welcome entrance has one primary account link; informational navigation remains real',()=>{
 for(const signedIn of [false,true]){
  const html=brandWelcomeMarkup(signedIn);
  const entrance=html.slice(0,html.indexOf('<div class="sl-shell">'));
  const path=signedIn?'/app':'/signup';
  assert.equal((entrance.match(new RegExp('href="'+path+'"','g'))||[]).length,1);
  assert.match(entrance,/class="sl-hero-more" href="#how"/);
  assert.match(entrance,/data-sl-menu/);
  assert.match(entrance,/data-sl-audio aria-pressed="false"/);
  if(!signedIn)assert.match(entrance,/href="\/login"/);
  else assert.doesNotMatch(entrance,/href="\/login"/);
  assert.match(html,/id="companions"/);assert.match(html,/id="plans"/);
  assert.match(html,/class="sl-intro-dragon" src="\/assets\/loop-portrait\.webp"/);
 }
});
test('the hero has full viewport minimum and distinct unchanged source art on each screen',()=>{
 assert.match(BRAND_CSS,/body.sl-welcome \.sl-hero\{[^}]*min-height:100svh/);
 assert.match(BRAND_CSS,/body.sl-welcome \.sl-hero-art\{[^}]*signal-world\.webp/);
 assert.match(BRAND_CSS,/body.sl-welcome \.sl-hero-art\{[^}]*signal-world-mobile\.webp/);
 assert.match(BRAND_CSS,/prefers-reduced-motion:reduce/);
});
