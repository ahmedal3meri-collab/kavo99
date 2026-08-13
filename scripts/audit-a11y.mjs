import { readFileSync } from 'node:fs';
const html = readFileSync(process.argv[2], 'utf8');
const lin=c=>{c/=255;return c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4};
const L=h=>{const n=parseInt(h.slice(1),16);return 0.2126*lin(n>>16&255)+0.7152*lin(n>>8&255)+0.0722*lin(n&255)};
const R=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)};
const pass=[],fail=[];
const check=(n,ok,d='')=>(ok?pass:fail).push(`${n}${d?' — '+d:''}`);

// contrast sweep of declared text tokens
const JET='#0A0A0A', PAPER='#FFFFFF';
const dark={'stone #D9D4CC':'#D9D4CC','meta-dark #8C8983':'#8C8983','gold #B08D57':'#B08D57','white':'#FFFFFF'};
const light={'charcoal #555555':'#555555','jet':'#0A0A0A'};
for(const [k,v] of Object.entries(dark)) check(`contrast ${k} on JET`, R(v,JET)>=4.5, R(v,JET).toFixed(2)+':1');
for(const [k,v] of Object.entries(light)) check(`contrast ${k} on PAPER`, R(v,PAPER)>=4.5, R(v,PAPER).toFixed(2)+':1');

// structural checks
check('lang attribute', /<html[^>]+lang=/.test(html));
check('dir attribute', /<html[^>]+dir=/.test(html));
check('viewport meta', /name="viewport"/.test(html));
check('viewport-fit=cover (safe area)', /viewport-fit=cover/.test(html));
check('skip link', /class="sr" href="#/.test(html));
check('focus-visible styles', /:focus-visible/.test(html));
check('prefers-reduced-motion block', /prefers-reduced-motion/.test(html));
check('live region present', /aria-live=/.test(html));
check('meta description', /name="description"/.test(html));

// images must all carry alt
const imgs=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]);
check(`all ${imgs.length} <img> have alt`, imgs.every(t=>/\balt=/.test(t)),
      imgs.filter(t=>!/\balt=/.test(t)).length+' missing');
// decorative images must be hidden from AT
const deco=imgs.filter(t=>/alt=""/.test(t));
check(`${deco.length} decorative images aria-hidden`, deco.every(t=>/aria-hidden/.test(t)));

// interactive elements need an accessible name
const btns=[...html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)];
const unnamed=btns.filter(([full,inner])=>
  !/aria-label=|aria-labelledby=/.test(full) && !inner.replace(/<[^>]+>/g,'').trim());
check(`all ${btns.length} buttons have an accessible name`, unnamed.length===0, unnamed.length+' unnamed');

// the seal must be operable and described
check('seal exposes role', /class="seal"[^>]*role="button"/.test(html));
check('seal is focusable', /class="seal"[^>]*tabindex="0"/.test(html));
check('seal reports progress', /aria-valuenow=/.test(html));
check('seal keyboard handlers', /keydown[\s\S]{0,200}keyup/.test(html));
check('every gesture has a visible alternative',
  /data-open-release/.test(html) && /data-piece=/.test(html));

// minimum target size 44px declared
check('44px minimum target rule', /min-height:44px/.test(html));

// adapter isolation
check('no Admin API reference', !/admin\/api|X-Shopify-Access-Token/i.test(html));

console.log('PASS ('+pass.length+')'); pass.forEach(p=>console.log('  ✓ '+p));
console.log('\nFAIL ('+fail.length+')'); fail.forEach(f=>console.log('  ✗ '+f));
process.exit(fail.length?1:0);
