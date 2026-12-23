/* Made-up example quests, shown until the real plan comes from the online store (or a plan file).
   Nothing personal: this file is in the public repo. */
window.EXAMPLE_PLAN = {
  v: 1, example: true,
  start: [
    { id: 'x-s1', name: 'Set up the Health Shortcut', how: 'Settings › Apple Health shows how. This ticks itself when the first numbers arrive.', auto: 'health', exp: 40 },
    { id: 'x-s2', name: 'Pick your reminder time', how: 'Settings › Daily reminder.', exp: 20 },
    { id: 'x-s3', name: 'Put a water bottle on your desk', how: 'Tap when it is there.', exp: 20 },
    { id: 'x-s4', name: 'First Measure', how: 'Push-ups in one go, with good form. It becomes the start of your real-life proof.', exp: 30, gold: 10,
      ask: { type: 'number', label: 'First Measure', fields: [{ key: 'push', label: 'Push-ups in one go', unit: 'push-ups', proof: 'push' }] } }
  ],
  // quest lines: steps that open one at a time, a few days apart; answers are used by later steps
  lines: [
    { id: 'x-l1', name: 'Join a running club', stat: 'AGI', steps: [
      { id: 'scout', name: 'Find 2 or 3 running clubs nearby', how: 'Look them up and type their names.', exp: 10, gold: 5,
        ask: { type: 'list', key: 'clubs', label: 'Clubs', item: 'Club', max: 3, placeholder: 'Club name' } },
      { id: 'compare', name: 'Compare them: days, distance and price', how: 'Then pick one.', gap: 2, exp: 15, gold: 5,
        ask: { type: 'pick', key: 'club', from: 'clubs', label: 'Your club' } },
      { id: 'join', name: 'Sign up at {club}', how: 'Pick the day of your first run.', gap: 2, exp: 15, gold: 5,
        ask: { type: 'date', key: 'clubStart', label: 'First run', min: 0, max: 14 } },
      { id: 'first', name: 'First run with {club}: easy pace', how: 'Tap when it is done.', gap: 0, on: 'clubStart', exp: 20, gold: 5 }
    ] },
    { id: 'x-l2', name: 'Kitchen reset', stat: 'VIT', steps: [
      { id: 'pick', name: 'Pick your reset day', how: 'Within 2 weeks.', exp: 10, gold: 5,
        ask: { type: 'date', key: 'resetDay', label: 'Reset day', min: 2, max: 14 } },
      { id: 'list', name: 'Write the shopping list', how: 'Fruit, vegetables, water.', gap: 1, exp: 10, gold: 5 },
      { id: 'clear', name: 'Clear out the sweets cupboard', how: 'The day before your reset day.', gap: 0, on: 'resetDay', offset: -1, exp: 15, gold: 5 }
    ] }
  ],
  quests: [
    { id: 'x-sleep', name: 'Sleep 7 hours', kind: 'health', src: 'sleep', stat: 'VIT', slot: 'am', exp: 15, gold: 10, goal: { E: 420, D: 420, C: 420, B: 420, A: 420, S: 420 } },
    { id: 'x-push', name: 'Push-ups', kind: 'count', stat: 'STR', slot: 'am', min: true, exp: 20, gold: 10, steps: [5, 10], goal: { E: 20, D: 30, C: 40, B: 50, A: 60, S: 80 } },
    { id: 'x-water', name: 'Water', kind: 'count', unit: ' glasses', stat: 'VIT', slot: 'mid', exp: 10, gold: 5, steps: [1], goal: { E: 6, D: 8, C: 8, B: 8, A: 8, S: 8 } },
    { id: 'x-steps', name: 'Steps', kind: 'health', src: 'steps', stat: 'AGI', slot: 'mid', min: true, exp: 20, gold: 10, goal: { E: 6000, D: 8000, C: 9000, B: 10000, A: 10000, S: 12000 } },
    { id: 'x-focus', name: 'Focus block, phone away', kind: 'timer', stat: 'SEN', slot: 'mid', exp: 20, gold: 10, goal: { E: 900, D: 1200, C: 1500, B: 1800, A: 2400, S: 3000 } },
    { id: 'x-read', name: 'Read 10 pages', kind: 'tap', stat: 'INT', slot: 'pm', min: true, exp: 15, gold: 10 },
    { id: 'x-social', name: 'Social apps under the limit', kind: 'screen', stat: 'SEN', slot: 'pm', exp: 20, gold: 10, goal: { E: 90, D: 75, C: 60, B: 45, A: 30, S: 30 } },
    // quests that build on others: after a quest line (with its answer in the name), from an answered date, every 14 days with an ask
    { id: 'x-club', name: 'Run with {club}', kind: 'tap', stat: 'AGI', slot: 'pm', exp: 20, gold: 10, days: [2, 6], after: 'x-l1' },
    { id: 'x-sweets', name: 'No sweets after dinner', kind: 'tap', stat: 'VIT', slot: 'pm', exp: 15, gold: 10, from: '@resetDay' },
    { id: 'x-again', name: 'Measure again: push-ups', kind: 'tap', stat: 'STR', slot: 'pm', exp: 20, gold: 10, after: 'x-s4', every: 14,
      how: 'Same as the First Measure. It updates your real-life proof.',
      ask: { type: 'number', label: 'Measure again', fields: [{ key: 'push', label: 'Push-ups in one go', unit: 'push-ups', proof: 'push' }] } }
  ],
  routines: [
    { id: 'x-r1', cover: 'Home round', days: [0, 1, 2, 3, 4, 5, 6], time: '18:00', stat: 'VIT' },
    { id: 'x-r2', cover: 'Weekly reset', days: [0], time: '17:00', stat: 'SEN' }
  ],
  penalty: { name: 'Penalty quest', goals: [{ name: '3,000 extra steps' }, { name: '50 squats' }] },
  ranks: { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 },
  exp: { base: 50, per: 25 }
};
