import { ALL_DOUGH_STYLES, DISCIPLINARY_DATABASE } from '../src/data/disciplinaryDatabase';
import {
  getHydrationScale, getHydrationPresets, getSaltPresets, getFatPresets,
  getTimeScale, pickSlotForHours, describeHydration, getHydrationZone,
} from '../src/utils/recipePresets';
import { RECIPE_THEMES } from '../src/data/recipeThemes';

let problems = 0;
const fail = (m: string) => { problems++; console.log('PROBLEMA:', m); };

for (const s of ALL_DOUGH_STYLES) {
  const sc = getHydrationScale(s.id);
  const zs = sc.zones;
  if (!((s.limits.hydrationMin === 0 ? sc.min === 0 : sc.min < s.limits.hydrationMin) && sc.max > s.limits.hydrationMax)) fail(`${s.id}: scala non contiene il canone`);
  for (let i = 1; i < zs.length; i++) if (zs[i].from !== zs[i - 1].to) fail(`${s.id}: zone non contigue`);
  if (!RECIPE_THEMES[s.id]) fail(`${s.id}: tema mancante`);
  const hy = getHydrationPresets(s.id), sa = getSaltPresets(s.id), fa = getFatPresets(s.id);
  for (const p of hy) if (p.value < s.limits.hydrationMin || p.value > s.limits.hydrationMax) fail(`${s.id}: preset idratazione fuori canone ${p.value}`);
  for (const p of sa) if (p.value < s.limits.saltMin || p.value > s.limits.saltMax) fail(`${s.id}: preset sale fuori canone ${p.value}`);
  for (const p of fa) if (p.value < s.limits.fatMin || p.value > s.limits.fatMax) fail(`${s.id}: preset grassi fuori canone ${p.value}`);
  if (s.limits.fatType === 'none' && fa.length) fail(`${s.id}: grassi vietati ma preset presenti`);
  const t = getTimeScale(s.id);
  if (!(t.ideal.from <= t.recommended.hours && t.ideal.to >= t.recommended.hours)) fail(`${s.id}: fascia ideale non contiene lo schema consigliato`);
  if (!(t.min < t.slots[0].hours + 0.0001 && t.max >= t.slots[t.slots.length - 1].hours)) fail(`${s.id}: scala tempo non copre gli schemi`);
  const d = describeHydration(s, s.limits.hydrationDefault);
  if (!d.inCanon) fail(`${s.id}: il valore canonico non risulta nel canone`);
  console.log(
    s.id.padEnd(22),
    `scala ${sc.min}-${sc.max}%`.padEnd(16),
    `canone ${s.limits.hydrationMin}-${s.limits.hydrationMax}`.padEnd(16),
    'idr:', hy.map(p => p.value).join('/').padEnd(14),
    'sale:', sa.map(p => p.value).join('/').padEnd(12),
    'grassi:', fa.map(p => p.value).join('/') || '—',
    '| ore', t.min + '-' + t.max, 'verde', t.ideal.from + '-' + t.ideal.to,
  );
}

// Lo stesso valore deve avere un significato diverso a seconda della ricetta
const h = 72;
console.log('\n72% di idratazione per ricetta:');
for (const id of ['napoletana-avpn', 'teglia-romana', 'pizza-contemporanea', 'tonda-romana'] as const) {
  console.log(' ', id.padEnd(22), getHydrationZone(id, h), '|', describeHydration(DISCIPLINARY_DATABASE[id], h).pill);
}
if (getHydrationZone('napoletana-avpn', 72) === getHydrationZone('teglia-romana', 72)) fail('72% dovrebbe valere diversamente per Napoletana e Teglia');

console.log('\nTempo disponibile (Napoletana):');
for (const hrs of [2, 4, 6, 8, 10, 14, 24, 30]) {
  const r = pickSlotForHours('napoletana-avpn', hrs);
  console.log(' ', String(hrs).padStart(2) + 'h →', r.slot.label.padEnd(36), r.verdict.padEnd(9), 'margine', r.spareHours + 'h');
}
console.log(problems ? `\n${problems} PROBLEMI` : '\nTutti i controlli superati');
process.exit(problems ? 1 : 0);
