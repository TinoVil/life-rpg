/* Public values only (this repo is public). Filled in the morning, when the Supabase project life-rpg exists:
   node tools/sb.cjs keys  → url and anon; node tools/sb.cjs vapid → vapid (the public key). */
window.LRPG_CONFIG = {
  url: 'https://wajszwkzsngapxlteyrq.supabase.co',      // https://<project-ref>.supabase.co
  anon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndhanN6d2t6c25nYXB4bHRleXJxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMTU1MDQsImV4cCI6MjExMzU5MTUwNH0.lxSEbt5O04QT-GVnhS67tlFH3m_o1V-cd3IBw7U1dEA',     // the anon (public) key
  vapid: 'BENIXPrsPbpqhdWGIJ1xgZ697LY_fMevMSqTuEU5mnqSIMxjY4pkpneQaqJLB-VMJmzQ2iEXAK-XEsBpv5vRutU',    // VAPID public key for the reminders
  shortcut: 'Life RPG Health'
};
