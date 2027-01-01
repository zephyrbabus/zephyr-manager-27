import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_VERSION, CHANGELOG } from '../config/changelog';
import { compareVersions } from './releaseInfo';
import { unseenEntries } from './whatsNew';

const e = (version: string) => ({ version, title: { tr: version, en: version }, items: [{ tr: 'a', en: 'a' }] });
const list = [e('27.8'), e('27.10'), e('27.9'), e('27.7'), e('27.6'), e('27.5')];

test('ilk açılış: yalnız en yeni kayıt (sayısal sıralama: 27.10 > 27.9)', () => {
  assert.deepEqual(unseenEntries(null, list).map((x) => x.version), ['27.10']);
});

test('güncel kullanıcıya hiçbir şey gösterilmez; eskiye göre yeni olanlar en yeni önce', () => {
  assert.deepEqual(unseenEntries('27.10', list), []);
  assert.deepEqual(unseenEntries('27.12', list), []);
  assert.deepEqual(unseenEntries('27.7', list).map((x) => x.version), ['27.10', '27.9', '27.8']);
});

test('çok geride kalan kullanıcıda gösterilen sayı sınırlanır', () => {
  assert.equal(unseenEntries('27.1', list, 1, 3).length, 3);
});

test('changelog tutarlılığı: sürümler benzersiz, yeniden eskiye sıralı, APP_VERSION en yeni kayıt, metinler dolu', () => {
  const v = CHANGELOG.map((c) => c.version);
  assert.equal(new Set(v).size, v.length);
  for (let i = 1; i < v.length; i++) assert.ok(compareVersions(v[i - 1], v[i]) > 0, `${v[i - 1]} > ${v[i]} olmalı`);
  assert.equal(APP_VERSION, v[0], 'APP_VERSION en üstteki kayıtla aynı olmalı');
  assert.ok(CHANGELOG.length >= 5, 'Mevcut sürüm notları korunarak yeni sürüm kaydı eklenmeli');
  assert.equal(CHANGELOG[0].version, '27.40.10');
  assert.equal(CHANGELOG[0].date, '01.01.2027');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.9'), 'Önceki 27.40.9 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.8'), 'Önceki 27.40.8 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.7'), 'Önceki 27.40.7 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.6'), 'Önceki 27.40.6 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.5'), 'Önceki 27.40.5 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.4'), 'Önceki 27.40.4 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.3'), 'Önceki 27.40.3 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.2'), 'Önceki 27.40.2 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40.1'), 'Önceki 27.40.1 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.40'), 'Önceki 27.40 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.39'), 'Önceki 27.39 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.38'), 'Önceki 27.38 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.37'), 'Önceki 27.37 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.36'), 'Önceki 27.36 kaydı korunmalı');
  assert.ok(CHANGELOG.some((c) => c.version === '27.35'), 'Önceki 27.35 kaydı korunmalı');
  assert.ok(CHANGELOG[0].items.length >= 3, 'Güncel sürümün yeni özellik ve iyileştirmeleri yer almalı');
  for (const c of CHANGELOG) {
    assert.ok(c.title.tr && c.title.en && c.items.length > 0);
    for (const it of c.items) assert.ok(it.tr.length > 3 && it.en.length > 3);
  }
});

