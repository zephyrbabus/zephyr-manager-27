import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const SRC = join(process.cwd(), 'src');
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(f) && !/\.test\.ts$/.test(f) ? [p] : [];
  });
}
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

test('proje kuralı: oyun kodunda Math.random yok (tohumlu RNG kullanılır)', () => {
  const offenders = walk(SRC).filter((p) => /Math\.random\s*\(/.test(stripComments(readFileSync(p, 'utf8'))));
  assert.deepEqual(offenders.map((p) => p.replace(SRC, 'src')), []);
});

test('regresyon: audio.ts içinde yerel `noise` düğümü ile RNG yardımcısı çakışmaz', () => {
  const code = stripComments(readFileSync(join(SRC, 'engine/audio.ts'), 'utf8'));
  assert.ok(!/\bnoise\s*\(\s*\)/.test(code), 'noise() çağrısı: yerel AudioBufferSourceNode ile gölgelenir');
  assert.ok(/audioRand\s*\(\s*\)/.test(code), 'tohumlu ses gürültüsü kullanılmalı');
});

test('regresyon: oyuncu istatistik yardımcıları ilk kullanımdan önce tanımlanır (TDZ)', () => {
  const code = readFileSync(join(SRC, 'three/Match3DEngineCanvas.tsx'), 'utf8');
  const def = code.indexOf('const openStat =');
  const firstUse = code.indexOf('openStat(');
  assert.ok(def > 0 && def <= firstUse, 'openStat önce tanımlanmalı');
});

test('regresyon: tekrar altyapısı tick döngüsünden önce kurulur ve kamera tekrar topunu kullanır', () => {
  const code = readFileSync(join(SRC, 'three/Match3DEngineCanvas.tsx'), 'utf8');
  const bufDef = code.indexOf('const replayBuf =');
  const tickDef = code.indexOf('const tick = () => {');
  assert.ok(bufDef > 0 && bufDef < tickDef, 'replayBuf tick\'ten önce tanımlanmalı');
  assert.ok(/replay \? \{ x: replayFrame\[1\], z: replayFrame\[3\] \} : ball/.test(code), 'kamera tekrar sırasında tekrar topunu izlemeli');
  assert.ok(/if \(replay\) \{\s*if \(!isPaused\) advanceReplay\(dt\);/.test(code), 'tekrar sırasında simülasyon durmalı');
});

test('regresyon: hakem sistemi — atılan oyuncu döngüde atlanır, hedef seçilmez, yerine oyuncu girmez, penaltı xG kullanılır', () => {
  const code = readFileSync(join(SRC, 'three/Match3DEngineCanvas.tsx'), 'utf8');
  assert.ok(/if \(a\.sentOff\) \{[\s\S]{0,200}continue;/.test(code), 'sentOff aktör döngüsünde atlanmalı');
  assert.ok(/!actors\[i\]\.sentOff/.test(code), 'pas hedefi seçiminde atılan oyuncu dışlanmalı');
  assert.ok(/if \(!actor \|\| actor\.sentOff\) return;/.test(code), 'değişiklik senkronu atılan oyuncuyu atlamalı');
  assert.ok(/forcedPenalty \? PENALTY_XG/.test(code), 'penaltı PENALTY_XG ile çözülmeli');
  const def = code.indexOf('const doFoul =');
  assert.ok(def > 0 && def < code.indexOf('const tick = () => {'), 'doFoul tick\'ten önce tanımlanmalı');
});

test('tekrar: dokunarak atlanır ve dinleyici temizlenir', () => {
  const code = readFileSync(join(SRC, 'three/Match3DEngineCanvas.tsx'), 'utf8');
  assert.ok(/addEventListener\('pointerdown', skipReplayOnTap\)/.test(code));
  assert.ok(/removeEventListener\('pointerdown', skipReplayOnTap\)/.test(code), 'dinleyici temizlenmeli');
});

test('regresyon: devre arası takım konuşması ve değişiklik modalları mobil/tablette 90vh taşması veya window scrollIntoView kullanmaz', () => {
  const code = readFileSync(join(SRC, 'components/screens/MatchdayAndResult.tsx'), 'utf8');
  assert.ok(!/max-h-\[90vh\]/.test(code), 'MatchdayAndResult içinde max-h-[90vh] kullanılmamalı');
  assert.ok(!/max-h-\[92dvh\]/.test(code), 'MatchdayAndResult içinde max-h-[92dvh] kullanılmamalı');
  assert.ok(!/scrollIntoView\s*\(/.test(code), 'Dış viewportu kaydıran scrollIntoView yerine iç body.scrollTo kullanılmalı');
  assert.ok(/data-testid="team-talk-modal"[\s\S]{0,500}max-h-full min-h-0/.test(code), 'team-talk-modal definite max-h-full min-h-0 flex korumasına sahip olmalı');
  assert.ok(/data-testid="team-talk-continue"/.test(code), 'team-talk-continue butonu sabit alt alanda bulunmalı');
});

test('regresyon: kariyer iskeleti overflow-x-hidden ile sticky sidebar birleştirmez ve kartlarda opacity-85 GPU katmanı açılmaz', () => {
  const appCode = readFileSync(join(SRC, 'App.tsx'), 'utf8');
  assert.ok(!/lg:sticky lg:top-0/.test(appCode), 'lg:sticky sidebar overflow kapları altında tableti bozar');
  assert.ok(/lg:h-\[100dvh\] lg:overflow-hidden/.test(appCode), 'masaüstü/tablet iskeleti 100dvh bölünmüş kaydırma kullanmalı');
  const jobCode = readFileSync(join(SRC, 'components/screens/CareerMetaScreens.tsx'), 'utf8');
  const clubSelectCode = readFileSync(join(SRC, 'components/screens/DashboardAndStandings.tsx'), 'utf8');
  assert.ok(!/opacity-85/.test(jobCode), 'İş piyasası kartlarında offscreen opacity-85 katmanı olmamalı');
  assert.ok(!/opacity-85/.test(clubSelectCode), 'Kulüp seçim kartlarında offscreen opacity-85 katmanı olmamalı');
});
