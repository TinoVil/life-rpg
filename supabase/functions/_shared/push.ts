// Sends one message to every phone (push subscription) of one player. Deletes dead subscriptions (404/410).
import webpush from 'npm:web-push@3.6.7';
import { createClient, SupabaseClient } from 'npm:@supabase/supabase-js@2.120.1';   // pinned, as in BETHAL

export type Msg = { title: string; body: string; url?: string; tag?: string };

let ready = false;
function setup() {
  if (ready) return;
  webpush.setVapidDetails('https://tinovil.github.io/life-rpg/', Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);
  ready = true;
}

export function admin(): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
}

export async function sendTo(db: SupabaseClient, userId: string, msg: Msg) {
  setup();
  const res = { sent: 0, failed: 0, removed: 0, errors: [] as string[] };
  const { data: subs, error } = await db.from('push_subs').select('*').eq('user_id', userId);
  if (error) { res.errors.push(error.message); return res; }
  const payload = JSON.stringify({ title: msg.title, body: msg.body, url: msg.url || './', tag: msg.tag });
  for (const s of subs || []) {
    try {
      // TTL: a reminder older than an hour is not worth showing
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600, urgency: 'high' });
      res.sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      res.failed++;
      res.errors.push(String(code || (e as Error).message).slice(0, 200));
      if (code === 404 || code === 410) { await db.from('push_subs').delete().eq('endpoint', s.endpoint); res.removed++; }
    }
  }
  return res;
}
