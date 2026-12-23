// Which reminders are due for one player, worked out from his save. No imports: the remind function
// uses it, and tools/test-pretend.cjs checks it in Node (node --experimental-strip-types).
// Times are South African (Africa/Johannesburg, UTC+2, no daylight saving).

export type Routine = { id: string; cover?: string; days?: number[]; time?: string; done?: boolean };
export type SaveData = {
  day?: string;
  remind?: { dq?: boolean; dqAt?: string; eve?: boolean; eveAt?: string; routines?: boolean };
  routines?: Routine[];
  log?: Record<string, { min?: boolean }>;
};
export type Due = { key: string; user: string; title: string; body: string; url: string; tag: string };

const SA = 2 * 60;   // minutes ahead of UTC

// the South African date (YYYY-MM-DD) and minute of the day of a moment
export function saParts(at: Date): { date: string; min: number; dow: number } {
  const t = new Date(at.getTime() + SA * 60000);
  return { date: t.toISOString().slice(0, 10), min: t.getUTCHours() * 60 + t.getUTCMinutes(), dow: t.getUTCDay() };
}
function hm(s: string | undefined, dflt: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || ''));
  if (!m) return dflt;
  const h = Number(m[1]), mi = Number(m[2]);
  return h < 24 && mi < 60 ? h * 60 + mi : dflt;
}
function addDays(date: string, n: number): string {
  const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}
function dowOf(date: string): number { return new Date(date + 'T00:00:00Z').getUTCDay(); }

// every message whose time falls in (now - windowMin, now], for today and yesterday (a run just after midnight)
export function dueFor(user: string, data: SaveData, updatedAt: string | null, now: Date, windowMin = 60): Due[] {
  const out: Due[] = [];
  const n = saParts(now);
  const r = Object.assign({ dq: true, dqAt: '07:00', eve: true, eveAt: '20:00', routines: true }, data.remind || {});
  void updatedAt;   // kept in the call for older callers; the evening check no longer needs it
  for (const back of [0, 1]) {
    const date = addDays(n.date, -back);
    const ago = (t: number) => n.min + back * 1440 - t;   // minutes since that time on that date
    const inWin = (t: number) => { const a = ago(t); return a >= 0 && a < windowMin; };
    if (r.dq) {
      const t = hm(r.dqAt, 420);
      if (inWin(t)) out.push({ key: 'dq:' + user + ':' + date, user, title: 'Life RPG', body: '[System] The Daily Quest has arrived.', url: './?tab=quests', tag: 'dq' });
    }
    if (r.eve && back === 0) {
      const t = hm(r.eveAt, 1200);
      // when the minimum quest is not cleared that day; a day the app was not opened at all is not cleared either
      // (System Audit, 23 Dec: those days got no evening check). Never after midnight for the day before.
      const cleared = !!(data.log && data.log[date] && data.log[date].min);
      if (inWin(t) && !cleared) {
        const left = Math.max(0, Math.floor((1440 - t) / 60));
        out.push({ key: 'eve:' + user + ':' + date, user, title: 'Life RPG', body: '[System] Minimum quest not cleared. ' + left + (left === 1 ? ' hour' : ' hours') + ' left.', url: './?tab=quests', tag: 'eve' });
      }
    }
    if (r.routines) {
      for (const rt of data.routines || []) {
        if (!rt || !rt.id) continue;
        const days = Array.isArray(rt.days) && rt.days.length ? rt.days : [0, 1, 2, 3, 4, 5, 6];
        if (days.indexOf(dowOf(date)) < 0) continue;
        if (rt.done && data.day === date) continue;   // already done today
        const t = hm(rt.time, -1);
        if (t < 0 || !inWin(t)) continue;
        out.push({ key: 'rt:' + user + ':' + rt.id + ':' + date, user, title: 'Life RPG', body: '[System] Routine: ' + (rt.cover || 'Routine'), url: './?tab=quests', tag: 'rt-' + rt.id });
      }
    }
  }
  return out;
}
