const fs = require('fs');
const h = fs.readFileSync('landing.html', 'utf8');

// JS
const m = h.match(/<script>([\s\S]*?)<\/script>/);
if (m) {
  try { new Function(m[1]); console.log('JS: OK'); }
  catch(e) { console.log('JS ERROR:', e.message); }
} else { console.log('No JS: OK'); }

// Tags
const voidTags = new Set(['br','meta','link','img','input','hr','source']);
const stack = [];
const errs = [];
for (const t of h.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g)) {
  const n = t[2].toLowerCase();
  if (voidTags.has(n) || t[3].trim().endsWith('/')) continue;
  if (t[1]) {
    const last = stack.pop();
    if (last !== n) errs.push('expected </' + last + '>, got </' + n + '>');
  } else {
    stack.push(n);
  }
}
if (stack.length) errs.push('unclosed: ' + stack.join(','));
console.log('HTML tags:', errs.length ? errs : 'OK');

// Anchors
const ids = new Set([...h.matchAll(/id="([^"]+)"/g)].map(x => x[1]));
const hrefs = [...h.matchAll(/href="#([^"]+)"/g)].map(x => x[1]);
const dead = hrefs.filter(x => !ids.has(x));
console.log('Dead anchors:', dead.length ? dead : 'none');

// CSS vars
const declared = new Set([...h.matchAll(/(--[\w-]+)\s*:/g)].map(x => x[1]));
const used = new Set([...h.matchAll(/var\((--[\w-]+)/g)].map(x => x[1]));
const missing = [...used].filter(v => !declared.has(v));
console.log('Undeclared vars:', missing.length ? missing : 'none');
