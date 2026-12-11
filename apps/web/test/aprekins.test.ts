import assert from 'node:assert/strict';
import test from 'node:test';
import { analizet, izvilkt, parsetSkaitli, rekinat } from '../src/lib/aprekins.ts';
import { atrastSkolotajaZinas } from '../src/lib/skolotajs-dati.ts';

test('rekinat korekti parvers SI vienibas un atgriez solus', () => {
  const rez = rekinat('speed', 'v', {
    s: { vertiba: 1.5, vieniba: 'km' },
    t: { vertiba: 1, vieniba: 'min' },
  });
  assert.equal(rez.ok, true);
  if (rez.ok) {
    assert.equal(rez.vertibaSI, 25);
    assert.equal(rez.vienibaSI, 'm/s');
    assert.ok(rez.soli.length >= 4);
  }
});

test('rekinat noraida negativus lielumus un dalisanu ar nulli', () => {
  const neg = rekinat('force', 'F', {
    m: { vertiba: -2, vieniba: 'kg' },
    a: { vertiba: 3, vieniba: 'm/s²' },
  });
  assert.equal(neg.ok, false);

  const nulle = rekinat('speed', 'v', {
    s: { vertiba: 10, vieniba: 'm' },
    t: { vertiba: 0, vieniba: 's' },
  });
  assert.equal(nulle.ok, false);
});

test('izvilkt un analizet atpazist teksta uzdevumu latviesu valoda', () => {
  const izvilktie = izvilkt('Auto nobrauc 36 km/h 10 sekundes.');
  assert.equal(izvilktie.length, 2);
  assert.equal(izvilktie[0].vieniba, 'km/h');
  assert.equal(izvilktie[1].vieniba, 's');

  const analize = analizet('Cik liels darbs veikts, ja speks 20 N parvietots 5 m?');
  assert.ok(analize);
  assert.equal(analize.kandidati[0]?.formula.id, 'work');
  assert.equal(analize.kandidati[0]?.mekletais, 'A');
});

test('parsetSkaitli un atrastSkolotajaZinas darbojas korekti', () => {
  assert.equal(parsetSkaitli('12,5'), 12.5);
  assert.ok(Number.isNaN(parsetSkaitli('abc')));

  const zinas = atrastSkolotajaZinas('Kas ir Oma likums un pretestiba?');
  assert.ok(zinas.length > 0);
  assert.equal(zinas[0].ieraksts.nosaukums, 'Elektrība un Oma likums');
});
