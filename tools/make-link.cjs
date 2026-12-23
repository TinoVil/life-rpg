// Makes the Life RPG login (if it is not there yet) and a one-time sign-in link, without sending any email.
// The link points at the app itself (?token_hash=...), so an email or chat preview cannot use it up.
// On the iPhone: open Life RPG from its home-screen icon and paste the link there (Settings > Sign in).
// node tools/make-link.cjs <email>
// Prints only the link (one use, 1 hour). Do not save it anywhere.
'use strict';
const { env, SITE } = require('./sb.cjs');
const E = env(), URL = E.SUPABASE_URL, SVC = E.SUPABASE_SERVICE_KEY;
const email = String(process.argv[2] || '').trim().toLowerCase();
(async () => {
  if (!URL || !SVC) { console.log('Run node tools/sb.cjs keys first.'); process.exit(1); }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.log('Give one email address: node tools/make-link.cjs name@example.com'); process.exit(1); }
  const h = { apikey: SVC, Authorization: 'Bearer ' + SVC, 'Content-Type': 'application/json' };
  const c = await fetch(URL + '/auth/v1/admin/users', { method: 'POST', headers: h, body: JSON.stringify({ email, email_confirm: true }) });
  if (c.ok) console.log('login made');
  else { const t = await c.text(); if (/already|exists|registered/i.test(t)) console.log('login was there already'); else { console.log('FAILED to make the login: ' + c.status + ' ' + t.slice(0, 200)); process.exit(1); } }
  const g = await fetch(URL + '/auth/v1/admin/generate_link', { method: 'POST', headers: h, body: JSON.stringify({ type: 'magiclink', email, redirect_to: SITE }) });
  const j = await g.json().catch(() => ({}));
  const hash = j.hashed_token || (j.properties && j.properties.hashed_token);
  if (!g.ok || !hash) { console.log('FAILED to make the link: ' + g.status + ' ' + JSON.stringify(j).slice(0, 200)); process.exit(1); }
  console.log('LINK (one use, 1 hour): ' + SITE + '?token_hash=' + hash + '&type=magiclink');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
