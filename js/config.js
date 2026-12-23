/* Public values only (this repo is public). Filled in the morning, when the Supabase project life-rpg exists:
   node tools/sb.cjs keys  → url and anon; node tools/sb.cjs vapid → vapid (the public key). */
window.LRPG_CONFIG = {
  url: '',      // https://<project-ref>.supabase.co
  anon: '',     // the anon (public) key
  vapid: '',    // VAPID public key for the reminders
  shortcut: 'Life RPG Health'
};
