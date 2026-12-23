/* Made-up example quests, shown until the real plan comes from the online store (or a plan file).
   Nothing personal: this file is in the public repo. */
window.EXAMPLE_PLAN = {
  v: 1, example: true,
  start: [
    { id: 'x-s1', name: 'Set up the Health Shortcut', how: 'Settings › Apple Health shows how.', exp: 40 },
    { id: 'x-s2', name: 'Pick your reminder time', how: 'Settings › Daily reminder.', exp: 20 },
    { id: 'x-s3', name: 'Put a water bottle on your desk', how: 'Tap when it is there.', exp: 20 }
  ],
  quests: [
    { id: 'x-sleep', name: 'Sleep 7 hours', kind: 'health', src: 'sleep', stat: 'VIT', slot: 'am', exp: 15, gold: 10, goal: { E: 420, D: 420, C: 420, B: 420, A: 420, S: 420 } },
    { id: 'x-push', name: 'Push-ups', kind: 'count', stat: 'STR', slot: 'am', min: true, exp: 20, gold: 10, steps: [5, 10], goal: { E: 20, D: 30, C: 40, B: 50, A: 60, S: 80 } },
    { id: 'x-water', name: 'Water', kind: 'count', unit: ' glasses', stat: 'VIT', slot: 'mid', exp: 10, gold: 5, steps: [1], goal: { E: 6, D: 8, C: 8, B: 8, A: 8, S: 8 } },
    { id: 'x-steps', name: 'Steps', kind: 'health', src: 'steps', stat: 'AGI', slot: 'mid', min: true, exp: 20, gold: 10, goal: { E: 6000, D: 8000, C: 9000, B: 10000, A: 10000, S: 12000 } },
    { id: 'x-focus', name: 'Focus block, phone away', kind: 'timer', stat: 'SEN', slot: 'mid', exp: 20, gold: 10, goal: { E: 900, D: 1200, C: 1500, B: 1800, A: 2400, S: 3000 } },
    { id: 'x-read', name: 'Read 10 pages', kind: 'tap', stat: 'INT', slot: 'pm', min: true, exp: 15, gold: 10 },
    { id: 'x-social', name: 'Social apps under the limit', kind: 'screen', stat: 'SEN', slot: 'pm', exp: 20, gold: 10, goal: { E: 90, D: 75, C: 60, B: 45, A: 30, S: 30 } }
  ],
  routines: [
    { id: 'x-r1', cover: 'Home round', days: [0, 1, 2, 3, 4, 5, 6], time: '18:00', stat: 'VIT' },
    { id: 'x-r2', cover: 'Weekly reset', days: [0], time: '17:00', stat: 'SEN' }
  ],
  penalty: { name: 'Penalty quest', goals: [{ name: '3,000 extra steps' }, { name: '50 squats' }] },
  ranks: { E: 1, D: 10, C: 20, B: 35, A: 50, S: 70 },
  exp: { base: 50, per: 25 }
};
