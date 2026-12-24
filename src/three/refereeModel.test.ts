import assert from 'node:assert/strict';
import test from 'node:test';
import { createRng } from '../engine/rng';
import { FOUL_TARGET_PER_MATCH, PENALTY_XG, aggressionOf, decideCard, isInPenaltyArea, nextFoulDelay } from './refereeModel';

test('faul aralığı üstel dağılım: ortalama ≈ hedef, negatif olmaz, uçlar güvenli', () => {
  const r = createRng('foul'), mean = 54 / FOUL_TARGET_PER_MATCH;
  const xs = Array.from({ length: 20000 }, () => nextFoulDelay(r(), mean));
  assert.ok(xs.every((x) => x >= 0 && Number.isFinite(x)));
  const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
  assert.ok(Math.abs(avg - mean) < 0.15, `ortalama ${avg.toFixed(2)} hedef ${mean}`);
  assert.equal(nextFoulDelay(0, 4), 0);
  assert.ok(Number.isFinite(nextFoulDelay(1, 4)));
});

test('ceza sahası geometrisi iki yönde de doğru', () => {
  assert.equal(isInPenaltyArea(0, 45, 1), true);
  assert.equal(isInPenaltyArea(0, 35, 1), false);
  assert.equal(isInPenaltyArea(25, 48, 1), false, 'yan çizgi tarafı alan dışı');
  assert.equal(isInPenaltyArea(0, -45, -1), true);
  assert.equal(isInPenaltyArea(0, 45, -1), false, 'yanlış kale');
  assert.ok(PENALTY_XG > 0.7 && PENALTY_XG < 0.85);
});

const dist = (n: number, f: (r: () => number) => ReturnType<typeof decideCard>) => {
  const r = createRng('cards' + n), c = { NONE: 0, YELLOW: 0, SECOND_YELLOW: 0, RED: 0 };
  for (let i = 0; i < n; i++) c[f(r)]++;
  return { p: (k: keyof typeof c) => c[k] / n };
};

test('kart oranları gerçekçi: ~%20 sarı, ~%1 doğrudan kırmızı; maç başına ~2-4 sarı', () => {
  const d = dist(40000, (r) => decideCard({ alreadyYellow: false, inBox: false, u1: r(), u2: r() }));
  assert.ok(Math.abs(d.p('YELLOW') - 0.2) < 0.02, `sarı ${d.p('YELLOW')}`);
  assert.ok(d.p('RED') > 0.006 && d.p('RED') < 0.02, `kırmızı ${d.p('RED')}`);
  assert.equal(d.p('SECOND_YELLOW'), 0);
  const perMatch = FOUL_TARGET_PER_MATCH * d.p('YELLOW');
  assert.ok(perMatch > 2 && perMatch < 4, `maç başı sarı ${perMatch}`);
});

test('sarılı oyuncuda kart ihtimali artar ve ikinci sarı olur; ceza sahasında daha sert', () => {
  const y = dist(40000, (r) => decideCard({ alreadyYellow: true, inBox: false, u1: r(), u2: r() }));
  assert.ok(Math.abs(y.p('SECOND_YELLOW') - 0.3) < 0.025);
  assert.equal(y.p('YELLOW'), 0);
  const box = dist(40000, (r) => decideCard({ alreadyYellow: false, inBox: true, u1: r(), u2: r() }));
  const out = dist(40000, (r) => decideCard({ alreadyYellow: false, inBox: false, u1: r(), u2: r() }));
  assert.ok(box.p('YELLOW') > out.p('YELLOW') && box.p('RED') > out.p('RED'));
});

test('sertlik çarpanı: stoper > forvet; kaleci en düşük; kart ihtimali buna göre', () => {
  assert.ok(aggressionOf('CB') > aggressionOf('ST') && aggressionOf('ST') > aggressionOf('GK'));
  const f = (role: string) => dist(30000, (r) => decideCard({ alreadyYellow: false, inBox: false, u1: r(), u2: r(), aggression: aggressionOf(role) })).p('YELLOW');
  assert.ok(f('CB') > f('ST'));
});
