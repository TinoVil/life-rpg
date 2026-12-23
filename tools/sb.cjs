// Helper for the Supabase Management API (project life-rpg). Never prints secrets.
// Keys come from ../.env.local (left out of git) or from the environment:
//   SUPABASE_ACCESS_TOKEN (or LRPG_SB_TOKEN), SUPABASE_REF (or LRPG_SB_REF), and after `keys`:
//   SUPABASE_URL, SUPABASE_ANON_KEY (public), SUPABASE_SERVICE_KEY, then VAPID_*, CRON_SECRET, SUPABASE_DB_PASSWORD.
//
// node tools/sb.cjs orgs                       list your organizations (id and name)
// node tools/sb.cjs create <org-id-or-slug>    make the project life-rpg (Free, London); saves its ref and db password
// node tools/sb.cjs status                     is the project up?
// node tools/sb.cjs keys                       save the anon + service keys (prints only the public anon key)
// node tools/sb.cjs sql <file.sql>             run a SQL file
// node tools/sb.cjs q "<sql>"                  run one query, print rows as JSON
// node tools/sb.cjs auth-setup                 sign-ups off, site and links pointed at the app; checks each setting
// node tools/sb.cjs vapid                      make the push keys (once) and save them
// node tools/sb.cjs secrets                    set VAPID_* and CRON_SECRET as function secrets (makes CRON_SECRET once)
// node tools/sb.cjs deploy                     deploy the function remind (no login check: it checks x-cron-secret)
// node tools/sb.cjs cron                       the timer: every 5 minutes call remind with the secret header
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const ENVF = path.join(ROOT, '.env.local');
const SITE = 'https://tinovil.github.io/life-rpg/';

function env() {
  const o = {};
  if (fs.existsSync(ENVF)) {
    for (const l of fs.readFileSync(ENVF, 'utf8').split(/\r?\n/)) { const i = l.indexOf('='); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
  }
  if (process.env.LRPG_SB_TOKEN) o.SUPABASE_ACCESS_TOKEN = process.env.LRPG_SB_TOKEN;
  if (process.env.LRPG_SB_REF) o.SUPABASE_REF = process.env.LRPG_SB_REF;
  return o;
}
function setEnv(k, v) {
  let t = fs.existsSync(ENVF) ? fs.readFileSync(ENVF, 'utf8') : '';
  const re = new RegExp('^' + k + '=.*$', 'm');
  t = re.test(t) ? t.replace(re, k + '=' + v) : t.replace(/\s*$/, '') + (t.trim() ? '\n' : '') + k + '=' + v + '\n';
  fs.writeFileSync(ENVF, t);
}
function need(k) { const v = env()[k]; if (!v) throw new Error(k + ' is not set (in .env.local or the environment)'); return v; }
const REF = () => need('SUPABASE_REF');

async function mgmt(method, p, body) {
  const r = await fetch('https://api.supabase.com/v1' + p, {
    method, headers: { Authorization: 'Bearer ' + need('SUPABASE_ACCESS_TOKEN'), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) throw new Error(method + ' ' + p + ' -> ' + r.status + ' ' + t.slice(0, 500));
  try { return JSON.parse(t); } catch { return t; }
}
const api = (method, p, body) => mgmt(method, '/projects/' + REF() + p, body);
const sql = q => api('POST', '/database/query', { query: q });
function npx(args) {
  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'supabase', ...args], {
    cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32',
    env: { ...process.env, SUPABASE_ACCESS_TOKEN: need('SUPABASE_ACCESS_TOKEN'), SUPABASE_YES: '1' }
  });
}

module.exports = { api, sql, env, setEnv, need, REF, SITE };

if (require.main === module) (async () => {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'orgs') {
    const os2 = await mgmt('GET', '/organizations');
    for (const o of os2) console.log(o.id + '  ' + (o.slug ? o.slug + '  ' : '') + o.name);
  } else if (cmd === 'create') {
    if (!arg) throw new Error('give the organization id or slug (node tools/sb.cjs orgs)');
    if (env().SUPABASE_REF) throw new Error('SUPABASE_REF is already set: the project exists');
    const pass = crypto.randomBytes(24).toString('base64url');
    const body = { name: 'life-rpg', region: 'eu-west-2', db_pass: pass, plan: 'free' };
    let p;
    try { p = await mgmt('POST', '/projects', Object.assign({ organization_id: arg }, body)); }
    catch (e) {
      if (!/slug/i.test(e.message)) throw e;
      p = await mgmt('POST', '/projects', Object.assign({ organization_slug: arg }, body));
    }
    setEnv('SUPABASE_REF', p.id || p.ref);
    setEnv('SUPABASE_DB_PASSWORD', pass);
    console.log('project made: ' + (p.id || p.ref) + ' (' + p.region + '); ref and db password saved to .env.local. Wait for status ACTIVE_HEALTHY.');
  } else if (cmd === 'status') {
    const p = await mgmt('GET', '/projects/' + REF());
    console.log(p.name + ' ' + p.status + ' ' + p.region);
  } else if (cmd === 'keys') {
    const ks = await api('GET', '/api-keys?reveal=true');
    const anon = ks.find(k => k.name === 'anon'), svc = ks.find(k => k.name === 'service_role');
    setEnv('SUPABASE_URL', 'https://' + REF() + '.supabase.co');
    setEnv('SUPABASE_ANON_KEY', anon.api_key); setEnv('SUPABASE_SERVICE_KEY', svc.api_key);
    console.log('url: https://' + REF() + '.supabase.co');
    console.log('anon (public, goes in js/config.js and the Shortcut):', anon.api_key);
    console.log('service key saved to .env.local');
  } else if (cmd === 'sql') {
    await sql(fs.readFileSync(arg, 'utf8')); console.log('OK', path.basename(arg));
  } else if (cmd === 'q') {
    console.log(JSON.stringify(await sql(arg), null, 1));
  } else if (cmd === 'auth-setup') {
    const want = { site_url: SITE, uri_allow_list: SITE + '**,http://localhost:8765/**', disable_signup: true };
    await api('PATCH', '/config/auth', want);
    const got = await api('GET', '/config/auth');
    let ok = true;
    for (const k of Object.keys(want)) { const same = got[k] === want[k]; if (!same) ok = false; console.log((same ? 'PASS ' : 'FAIL ') + k); }
    if (!ok) process.exit(1);
  } else if (cmd === 'vapid') {
    if (env().VAPID_PUBLIC_KEY) { console.log('VAPID keys exist already; public:', env().VAPID_PUBLIC_KEY); return; }
    const out = execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--yes', 'web-push@3.6.7', 'generate-vapid-keys', '--json'], { shell: process.platform === 'win32' }).toString();
    const k = JSON.parse(out.slice(out.indexOf('{')));
    setEnv('VAPID_PUBLIC_KEY', k.publicKey); setEnv('VAPID_PRIVATE_KEY', k.privateKey);
    console.log('VAPID public (goes in js/config.js):', k.publicKey);
  } else if (cmd === 'secrets') {
    if (!env().CRON_SECRET) setEnv('CRON_SECRET', crypto.randomBytes(24).toString('hex'));
    const e = env();
    for (const k of ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'CRON_SECRET']) if (!e[k]) throw new Error(k + ' missing: run vapid first');
    // through a temp file outside this folder, deleted at once
    const tmp = path.join(os.tmpdir(), 'lrpg-secrets-' + crypto.randomBytes(6).toString('hex') + '.env');
    fs.writeFileSync(tmp, ['VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY', 'CRON_SECRET'].map(k => k + '=' + e[k]).join('\n') + '\n');
    try { npx(['secrets', 'set', '--env-file', tmp, '--project-ref', REF(), '--yes']); }
    finally { fs.unlinkSync(tmp); }
    console.log('function secrets set');
  } else if (cmd === 'deploy') {
    npx(['functions', 'deploy', 'remind', '--project-ref', REF(), '--use-api', '--no-verify-jwt', '--yes']);
    console.log('remind deployed');
  } else if (cmd === 'cron') {
    const s = need('CRON_SECRET');
    if (!/^[0-9a-f]+$/.test(s)) throw new Error('unexpected CRON_SECRET format');
    // the SQL is built in memory, so the secret never lands in a file of the repo
    await sql('create extension if not exists pg_cron; create extension if not exists pg_net;');
    await sql(`do $$ begin perform cron.unschedule('lrpg-remind'); exception when others then null; end $$;`);
    await sql(`select cron.schedule('lrpg-remind', '*/5 * * * *', $c$
      select net.http_post(
        url := 'https://${REF()}.supabase.co/functions/v1/remind',
        headers := jsonb_build_object('Content-Type','application/json','x-cron-secret','${s}'),
        body := '{}'::jsonb, timeout_milliseconds := 20000);
    $c$);`);
    console.log('timer:', JSON.stringify(await sql(`select jobname, schedule, active from cron.job where jobname='lrpg-remind'`)));
    console.log('Wait 5 minutes, then: node tools/sb.cjs q "select status_code, left(content::text,200) c, created from net._http_response order by created desc limit 3"');
  } else {
    console.log('unknown command; see the top of tools/sb.cjs');
  }
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
