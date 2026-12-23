/* Written by tools/fitcheck.cjs on 2026-12-23T09:56:56.974Z (139 s).
   Every item alone and in 8 full sets, 7 poses x 4 angles.
   Limits: poke-through <= 0.5% of the item (or under 12 px), hidden behind a non-designed item <= 20% (other item < 30 mm in front), sunk into the body (body < 50 mm in front) <= 30%.
   shirt, cargo and runners are the model's own clothes: Hero.wear always shows them; their numbers are for information.
   Self-test (plate moved 2 cm into the body): sunk 82%, poke-through 0.0%: caught, the check works.
   Passed: hood, helm, shirt, plate, coat, wraps, gaunt, cargo, greaves, runners, boots, cloak, dagger, fang, sword, shield, killer, tome, pendant, ring
   Failed: none */
window.FIT_PASS = {"hood":true,"helm":true,"shirt":true,"plate":true,"coat":true,"wraps":true,"gaunt":true,"cargo":true,"greaves":true,"runners":true,"boots":true,"cloak":true,"dagger":true,"fang":true,"sword":true,"shield":true,"killer":true,"tome":true,"pendant":true,"ring":true};
window.FIT_REPORT = {
 "hood": "skinned; worst poke-through 0.97% (mix: hood and coat, equip peak, side); worst hidden 5% behind coat; worst sunk 1% (equip peak, front); 112 checks",
 "helm": "rigid piece; worst poke-through 0.00%; worst hidden 0%; worst sunk 2% (idle 5.2 s, three-quarter); 112 checks",
 "shirt": "skinned; worst poke-through 0.00%; worst hidden 0% behind wraps; worst sunk 0% (equip half, three-quarter); 112 checks",
 "plate": "skinned; worst poke-through 0.00%; worst hidden 0% behind pendant; worst sunk 8% (idle 7.8 s, side); 84 checks",
 "coat": "skinned; worst poke-through 0.00%; worst hidden 0% behind gaunt; worst sunk 0% (idle 2.6 s, three-quarter); 112 checks",
 "wraps": "skinned; worst poke-through 0.00%; worst hidden 2% behind fang; worst sunk 10% (idle 7.8 s, three-quarter); 112 checks",
 "gaunt": "skinned; worst poke-through 0.00%; worst hidden 5% behind sword; worst sunk 1% (idle 0.0 s, back); 140 checks",
 "cargo": "skinned; worst poke-through 0.00%; worst hidden 1% behind runners; worst sunk 0% (idle 5.2 s, front); 168 checks",
 "greaves": "skinned; worst poke-through 0.00%; worst hidden 0%; worst sunk 0% (idle 7.8 s, side); 112 checks",
 "runners": "skinned; worst poke-through 0.00%; worst hidden 0%; worst sunk 4% (idle 7.8 s, back); 140 checks",
 "boots": "skinned; worst poke-through 0.00%; worst hidden 2% behind cargo; worst sunk 0%; 140 checks",
 "cloak": "skinned; worst poke-through 0.00%; worst hidden 3% behind coat; worst sunk 0% (idle 7.8 s, three-quarter); 112 checks",
 "dagger": "rigid piece; worst poke-through 0.00%; worst hidden 1% behind coat; worst sunk 4% (idle 2.6 s, three-quarter); 84 checks",
 "fang": "rigid piece; worst poke-through 0.00%; worst hidden 0%; worst sunk 3% (idle 7.8 s, three-quarter); 84 checks",
 "sword": "rigid piece; worst poke-through 0.00%; worst hidden 10% behind shirt; worst sunk 8% (equip peak, three-quarter); 112 checks",
 "shield": "rigid piece; worst poke-through 0.00%; worst hidden 0% behind shirt; worst sunk 0%; 112 checks",
 "killer": "rigid piece; worst poke-through 0.00%; worst hidden 4% behind coat; worst sunk 2% (idle 5.2 s, front); 84 checks",
 "tome": "rigid piece; worst poke-through 0.00%; worst hidden 0%; worst sunk 0%; 84 checks",
 "pendant": "rigid piece; worst poke-through 0.00%; worst hidden 0%; worst sunk 0%; 140 checks",
 "ring": "rigid piece; worst poke-through 0.00%; worst hidden 0%; worst sunk 0%; 140 checks"
};
