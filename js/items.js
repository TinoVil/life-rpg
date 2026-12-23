/* Life RPG catalogue: gear, pets, titles and chests (shop design, job 113, 23 Dec; "Life RPG - Shop and loot.md").
   Browser: window.ITEMS, SETS, PETS, TITLES, CRATES, CHESTS (and all of them in window.CATALOG). Node: require('./items.js').
   An item: n name, slot, r rank, b stat bonus, p price in Gold (shop items only), src start (owned from day 1) | shop | chest
   (drops only), d one line, ic icon when not the slot's own. The set of a shop item is its rank. The 3D look of each id is in
   js/hunter.js and js/garments.js; an item or pet that is not in window.FIT_PASS is never shown, sold or dropped. */
(function (root, make) {
  var c = make();
  if (typeof module === 'object' && module.exports) { module.exports = c; return; }
  root.CATALOG = c; root.ITEMS = c.ITEMS; root.SETS = c.SETS; root.PETS = c.PETS; root.TITLES = c.TITLES; root.CRATES = c.CRATES; root.CHESTS = c.CHESTS;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SETS = { E: 'Trainee', D: 'Scout', C: 'Rune Knight', B: 'Shadow', A: 'Ember', S: 'Monarch' };
  var ITEMS = {
    /* starter gear: owned from the start, never sold (shirt, cargo and runners are the model's own clothes) */
    shirt: { n: 'Training Shirt', slot: 'chest', r: 'E', b: {}, src: 'start', d: 'Where every hunter starts.' },
    cargo: { n: 'Cargo Trousers', slot: 'legs', r: 'E', b: {}, src: 'start', d: 'Plenty of pockets.' },
    runners: { n: 'Running Shoes', slot: 'feet', r: 'E', b: { AGI: 1 }, src: 'start', d: 'Light, with a bright stripe.' },
    dagger: { n: 'Iron Dagger', slot: 'main', r: 'E', b: { STR: 1 }, src: 'start', ic: 'dagger', d: 'A plain blade, held low.' },
    /* E-Rank: Trainee set */
    hood: { n: "Hunter's Hood", slot: 'head', r: 'E', b: { SEN: 1 }, p: 60, src: 'shop', d: 'Keeps the rain and the noise out.' },
    vest: { n: 'Training Vest', slot: 'chest', r: 'E', b: { VIT: 1 }, p: 80, src: 'shop', d: 'No sleeves, for the heavy days.' },
    wraps: { n: 'Wrist Wraps', slot: 'hands', r: 'E', b: { STR: 1 }, p: 50, src: 'shop', d: 'Cloth wraps for training.' },
    track: { n: 'Track Pants', slot: 'legs', r: 'E', b: { AGI: 1 }, p: 60, src: 'shop', d: 'Grey, with a white stripe down the side.' },
    hightops: { n: 'Canvas High-Tops', slot: 'feet', r: 'E', b: { AGI: 1 }, p: 50, src: 'shop', d: 'White canvas, red at the ankle.' },
    pack: { n: 'Canvas Pack', slot: 'back', r: 'E', b: { VIT: 1 }, p: 70, src: 'shop', d: 'Carry your day on your back.' },
    bokken: { n: 'Training Sword', slot: 'main', r: 'E', b: { STR: 1 }, p: 80, src: 'shop', d: 'Wood. It still hurts.' },
    shield: { n: 'Wooden Shield', slot: 'off', r: 'E', b: { VIT: 1 }, p: 60, src: 'shop', d: 'Round, with a steel rim.' },
    tag: { n: "Hunter's Tag", slot: 'neck', r: 'E', b: { INT: 1 }, p: 55, src: 'shop', d: 'A steel tag with your licence number.' },
    band: { n: 'Iron Band', slot: 'ring', r: 'E', b: { STR: 1 }, p: 55, src: 'shop', d: 'A plain dark ring.' },
    /* D-Rank: Scout set */
    goggles: { n: 'Scout Goggles', slot: 'head', r: 'D', b: { SEN: 2 }, p: 150, src: 'shop', d: 'Green glass, pushed up on the forehead.' },
    sjacket: { n: 'Scout Jacket', slot: 'chest', r: 'D', b: { VIT: 1, AGI: 1 }, p: 200, src: 'shop', d: 'Olive, with tan trim.' },
    lgloves: { n: 'Leather Gloves', slot: 'hands', r: 'D', b: { STR: 2 }, p: 120, src: 'shop', d: 'Brown leather, short cuff.' },
    trail: { n: 'Trail Trousers', slot: 'legs', r: 'D', b: { VIT: 2 }, p: 150, src: 'shop', d: 'Khaki, with patched knees.' },
    tboots: { n: 'Trail Boots', slot: 'feet', r: 'D', b: { AGI: 2 }, p: 120, src: 'shop', d: 'Brown boots over the ankle.' },
    quiver: { n: "Scout's Quiver", slot: 'back', r: 'D', b: { SEN: 2 }, p: 180, src: 'shop', d: 'Five arrows with green feathers.' },
    hatchet: { n: "Hunter's Hatchet", slot: 'main', r: 'D', b: { STR: 2 }, p: 200, src: 'shop', d: 'A short axe with a steel head.' },
    buckler: { n: 'Leather Buckler', slot: 'off', r: 'D', b: { VIT: 2 }, p: 150, src: 'shop', d: 'Small, round and quick.' },
    charm: { n: 'Wolf-Tooth Charm', slot: 'neck', r: 'D', b: { SEN: 1, INT: 1 }, p: 135, src: 'shop', d: 'A tooth on a leather cord.' },
    ring: { n: 'Ring of Stamina', slot: 'ring', r: 'D', b: { VIT: 2 }, p: 135, src: 'shop', d: 'A gold ring with a green stone.' },
    /* C-Rank: Rune Knight set */
    helm: { n: "Knight's Circlet", slot: 'head', r: 'C', b: { VIT: 2, SEN: 1 }, p: 350, src: 'shop', d: 'A steel band with a glowing gem.' },
    plate: { n: 'Steel Breastplate', slot: 'chest', r: 'C', b: { VIT: 3 }, p: 450, src: 'shop', d: 'Steel chest and shoulder guards.' },
    bracers: { n: 'Steel Bracers', slot: 'hands', r: 'C', b: { STR: 3 }, p: 280, src: 'shop', d: 'Steel from the hand to the elbow.' },
    greaves: { n: 'Plated Greaves', slot: 'legs', r: 'C', b: { VIT: 3 }, p: 350, src: 'shop', d: 'Steel plates on knees and shins.' },
    boots: { n: 'Steel Boots', slot: 'feet', r: 'C', b: { VIT: 2, AGI: 1 }, p: 280, src: 'shop', d: 'Heavy boots up to the shin.' },
    gcape: { n: "Guard's Cape", slot: 'back', r: 'C', b: { SEN: 3 }, p: 420, src: 'shop', d: 'Royal blue, with a pale hem.' },
    ksword: { n: "Knight's Sword", slot: 'main', r: 'C', b: { STR: 3 }, p: 450, src: 'shop', d: 'Straight steel with a blue rune.' },
    tome: { n: 'Rune Tome', slot: 'off', r: 'C', b: { INT: 3 }, p: 350, src: 'shop', ic: 'tome', d: 'Floats beside your hand.' },
    pendant: { n: 'Pendant of Focus', slot: 'neck', r: 'C', b: { SEN: 2, INT: 1 }, p: 320, src: 'shop', d: 'A blue crystal that turns slowly.' },
    sigring: { n: "Knight's Signet", slot: 'ring', r: 'C', b: { VIT: 2, STR: 1 }, p: 320, src: 'shop', d: 'A steel ring with a blue stone.' },
    /* B-Rank: Shadow set */
    smask: { n: 'Shadow Mask', slot: 'head', r: 'B', b: { SEN: 3, AGI: 1 }, p: 700, src: 'shop', d: 'A black half-mask with violet slits.' },
    coat: { n: 'Black Hunter Coat', slot: 'chest', r: 'B', b: { AGI: 3, VIT: 1 }, p: 900, src: 'shop', d: 'Long, light and quiet.' },
    gaunt: { n: 'Shadow Gauntlets', slot: 'hands', r: 'B', b: { STR: 4 }, p: 560, src: 'shop', d: 'Dark steel with violet runes.' },
    sleggings: { n: 'Shadow Leggings', slot: 'legs', r: 'B', b: { AGI: 3, VIT: 1 }, p: 700, src: 'shop', d: 'Black, with thin violet bands.' },
    sboots: { n: 'Silent Boots', slot: 'feet', r: 'B', b: { AGI: 4 }, p: 560, src: 'shop', d: 'No sound on any floor.' },
    sheaths: { n: 'Twin Sheaths', slot: 'back', r: 'B', b: { STR: 2, AGI: 2 }, p: 840, src: 'shop', d: 'Two short swords crossed on your back.' },
    nblade: { n: 'Nightblade', slot: 'main', r: 'B', b: { STR: 3, AGI: 1 }, p: 900, src: 'shop', d: 'A long black blade with a violet edge.' },
    killer: { n: 'Knight Killer', slot: 'off', r: 'B', b: { AGI: 3, STR: 1 }, p: 700, src: 'shop', ic: 'dagger', d: 'A second dagger, for two hands.' },
    amulet: { n: 'Shade Amulet', slot: 'neck', r: 'B', b: { INT: 4 }, p: 630, src: 'shop', d: 'A violet gem on a dark chain.' },
    sring: { n: 'Ring of Dusk', slot: 'ring', r: 'B', b: { SEN: 2, INT: 2 }, p: 630, src: 'shop', d: 'A black ring with a violet stone.' },
    /* A-Rank: Ember set */
    horns: { n: 'Horned Circlet', slot: 'head', r: 'A', b: { SEN: 4, INT: 2 }, p: 1400, src: 'shop', d: 'Two horns and an ember on the brow.' },
    ecuirass: { n: 'Ember Cuirass', slot: 'chest', r: 'A', b: { VIT: 4, STR: 2 }, p: 1800, src: 'shop', d: 'Black steel with ember trim.' },
    efists: { n: 'Ember Gauntlets', slot: 'hands', r: 'A', b: { STR: 6 }, p: 1100, src: 'shop', d: 'Black steel with ember runes.' },
    egreaves: { n: 'Ember Greaves', slot: 'legs', r: 'A', b: { VIT: 4, AGI: 2 }, p: 1400, src: 'shop', d: 'Black plates, ember at the knee.' },
    eboots: { n: 'Ember Treads', slot: 'feet', r: 'A', b: { AGI: 4, VIT: 2 }, p: 1100, src: 'shop', d: 'Each step leaves a glow.' },
    ecape: { n: 'Ember Cape', slot: 'back', r: 'A', b: { SEN: 4, VIT: 2 }, p: 1700, src: 'shop', d: 'Black, with a burning hem.' },
    sword: { n: "Demon King's Longsword", slot: 'main', r: 'A', b: { STR: 6 }, p: 1800, src: 'shop', d: 'Black steel with a burning rune.' },
    eshield: { n: 'Ember Aegis', slot: 'off', r: 'A', b: { VIT: 5, STR: 1 }, p: 1400, src: 'shop', d: 'A tall black shield with a glowing cross.' },
    eheart: { n: 'Heart of Cinders', slot: 'neck', r: 'A', b: { INT: 4, SEN: 2 }, p: 1250, src: 'shop', d: 'A large ember in a steel ring.' },
    ering: { n: 'Ring of the Forge', slot: 'ring', r: 'A', b: { STR: 3, VIT: 3 }, p: 1250, src: 'shop', d: 'A thick black ring with an ember stone.' },
    /* S-Rank: Monarch set */
    mcrown: { n: "Monarch's Crown", slot: 'head', r: 'S', b: { SEN: 4, INT: 4 }, p: 3000, src: 'shop', d: 'Five gold points and a crimson gem.' },
    mmail: { n: "Monarch's Regalia", slot: 'chest', r: 'S', b: { VIT: 5, STR: 3 }, p: 3900, src: 'shop', d: 'A long black coat trimmed in gold.' },
    mhands: { n: "Monarch's Grasp", slot: 'hands', r: 'S', b: { STR: 8 }, p: 2400, src: 'shop', d: 'Black, with gold runes.' },
    mlegs: { n: "Monarch's Legplates", slot: 'legs', r: 'S', b: { VIT: 5, AGI: 3 }, p: 3000, src: 'shop', d: 'Black plates, gold at the knee.' },
    mboots: { n: "Monarch's Stride", slot: 'feet', r: 'S', b: { AGI: 8 }, p: 2400, src: 'shop', d: 'Black boots to the knee, gold trim.' },
    mmantle: { n: "Monarch's Mantle", slot: 'back', r: 'S', b: { SEN: 5, INT: 3 }, p: 3600, src: 'shop', d: 'Black, with a wide gold hem.' },
    mblade: { n: "Monarch's Edge", slot: 'main', r: 'S', b: { STR: 8 }, p: 3900, src: 'shop', d: 'A great black sword with a crimson rune.' },
    mtome: { n: 'Codex of the Monarch', slot: 'off', r: 'S', b: { INT: 8 }, p: 3000, src: 'shop', ic: 'tome', d: 'Black and gold. It floats.' },
    mneck: { n: 'Eye of the Monarch', slot: 'neck', r: 'S', b: { SEN: 4, INT: 4 }, p: 2700, src: 'shop', d: 'A crimson gem in a gold ring.' },
    mring: { n: "Monarch's Seal", slot: 'ring', r: 'S', b: { STR: 2, VIT: 2, AGI: 2, SEN: 2 }, p: 2700, src: 'shop', d: 'A thick gold ring with a crimson stone.' },
    /* chest only: never sold. A chest drops one when the chest's rank is the item's rank or higher */
    headband: { n: 'Red Headband', slot: 'head', r: 'E', b: { STR: 2 }, src: 'chest', d: 'Tied tight before every fight.' },
    coin: { n: 'Lucky Coin', slot: 'neck', r: 'E', b: { SEN: 2 }, src: 'chest', d: 'A gold coin on a cord.' },
    windrun: { n: 'Windrunner Shoes', slot: 'feet', r: 'D', b: { AGI: 3 }, src: 'chest', d: 'White and teal. Very light.' },
    fang: { n: 'Venom Fang', slot: 'main', r: 'C', b: { AGI: 4 }, src: 'chest', ic: 'dagger', d: 'A curved violet dagger.' },
    stormbr: { n: 'Storm Bracers', slot: 'hands', r: 'C', b: { STR: 2, AGI: 2 }, src: 'chest', d: 'Storm-blue steel with yellow runes.' },
    wraith: { n: 'Wraith Legguards', slot: 'legs', r: 'B', b: { AGI: 5 }, src: 'chest', d: 'Pale plates on black cloth.' },
    lantern: { n: 'Lantern of Souls', slot: 'off', r: 'B', b: { INT: 5 }, src: 'chest', ic: 'tome', d: 'A violet light in a steel cage. It floats.' },
    cloak: { n: 'Shadow Cloak', slot: 'back', r: 'A', b: { SEN: 5, AGI: 2 }, src: 'chest', d: 'Moves on a wind nobody feels.' },
    dragon: { n: 'Dragonscale Coat', slot: 'chest', r: 'A', b: { VIT: 4, AGI: 3 }, src: 'chest', d: 'Deep red scales, gold trim.' },
    first: { n: 'Ring of the First Hunter', slot: 'ring', r: 'S', b: { STR: 2, VIT: 2, AGI: 2, INT: 2, SEN: 2 }, src: 'chest', d: 'White gold. Nobody knows who wore it first.' }
  };
  /* pets: one follows the hunter and adds its bonus to the gear bonus. Shop pets have a price; the others are earned (how) */
  var PETS = {
    slime: { n: 'Slime', r: 'E', b: { VIT: 1 }, p: 100, d: 'A green blob. It hops after you.' },
    bat: { n: 'Dungeon Bat', r: 'E', b: { AGI: 1 }, how: 'First 7-day streak chest', d: 'Small, dark, red eyes.' },
    wisp: { n: 'Ember Wisp', r: 'D', b: { INT: 1 }, p: 300, d: 'A small flame that follows you.' },
    owl: { n: 'Iron Owl', r: 'C', b: { SEN: 2 }, p: 700, d: 'Steel feathers and blue eyes.' },
    fox: { n: 'Frost Fox', r: 'C', b: { INT: 2 }, how: '30-day streak chest', d: 'White, with a glowing tail tip.' },
    wolf: { n: 'Shadow Wolf Pup', r: 'B', b: { AGI: 3 }, p: 1500, d: 'Black fur and violet eyes.' },
    hawk: { n: 'Thunder Hawk', r: 'B', b: { AGI: 2, SEN: 1 }, how: '14 Hard Mode days in a row', d: 'Gold wings and yellow eyes.' },
    drake: { n: 'Cinder Drake', r: 'A', b: { STR: 4 }, p: 3000, d: 'A small dragon with a glowing belly.' },
    phoenix: { n: 'Phoenix Hatchling', r: 'A', b: { VIT: 3, STR: 2 }, how: '66-day streak chest', d: 'Red and gold, with burning tail feathers.' },
    shade: { n: "Monarch's Shade", r: 'S', b: { SEN: 3, INT: 2 }, p: 6500, d: 'A small hooded shade with a crown.' }
  };
  /* titles: a name on Status in its rank colour, no stats. Earned (how), sold (p), or held while a full set is worn (set) */
  var TITLES = {
    'new': { n: 'Newly Awakened', r: 'E', how: 'Given at the Awakening' },
    early: { n: 'Early Riser', r: 'E', how: 'Clear the morning slot 7 days in a row' },
    persist: { n: 'One Who Persists', r: 'D', how: 'Reach level 10' },
    keeper: { n: 'Streak Keeper', r: 'D', how: 'Reach a 14-day streak' },
    path: { n: 'Pathfinder', r: 'D', set: 'D', how: 'Wear the full Scout set' },
    slayer: { n: 'Wolf Slayer', r: 'D', p: 200 },
    iron: { n: 'Iron Will', r: 'C', how: 'Reach a 30-day streak' },
    clean: { n: 'Clean Slate', r: 'C', how: '30 clean days on a Quit quest' },
    clear: { n: 'Full Clear Machine', r: 'C', how: '20 full clears' },
    rknight: { n: 'Rune Knight', r: 'C', set: 'C', how: 'Wear the full Rune Knight set' },
    gate: { n: 'Gate Breaker', r: 'C', p: 500 },
    hard: { n: 'Hard Mode Survivor', r: 'B', how: '14 Hard Mode days without a missed penalty' },
    night: { n: 'Night Walker', r: 'B', set: 'B', how: 'Wear the full Shadow set' },
    raider: { n: 'Dungeon Raider', r: 'B', p: 1000 },
    unbroken: { n: 'The Unbroken', r: 'A', how: 'Reach a 66-day streak' },
    lord: { n: 'Ember Lord', r: 'A', set: 'A', how: 'Wear the full Ember set' },
    calamity: { n: 'Calamity', r: 'A', p: 2000 },
    national: { n: 'National-Level Hunter', r: 'S', p: 5000 },
    monarch: { n: 'The Monarch', r: 'S', set: 'S', how: 'Wear the full Monarch set' }
  };
  /* chests sold in the Shop: one item he does not own, of these ranks (chest-only items too). No gold inside. One of each a day */
  var CRATES = [
    { id: 'crate', n: 'Supply Crate', ranks: ['E', 'D'], p: 120, need: 'E', col: '#9aa6b2' },
    { id: 'cache', n: "Hunter's Cache", ranks: ['C', 'B'], p: 500, need: 'C', col: '#3ec6ff' },
    { id: 'vault', n: "Monarch's Vault", ranks: ['A', 'S'], p: 2200, need: 'A', col: '#f6c95a' }
  ];
  /* the seven chest kinds: their names and colours (null: the look's own colour). What is inside: Rules.fillChest */
  var CHESTS = {
    rank: { n: 'Rank Chest', col: null },
    start: { n: 'Starting Chest', col: null },
    streak: { n: 'Streak Chest', col: '#ff8a3d' },
    hard: { n: 'Hard Mode Chest', col: '#ff4d6d' },
    crate: { n: 'Supply Crate', col: '#9aa6b2' },
    cache: { n: "Hunter's Cache", col: '#3ec6ff' },
    vault: { n: "Monarch's Vault", col: '#f6c95a' }
  };
  return { SETS: SETS, ITEMS: ITEMS, PETS: PETS, TITLES: TITLES, CRATES: CRATES, CHESTS: CHESTS };
}));
