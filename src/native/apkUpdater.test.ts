import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  clampDownloadPercent,
  formatDownloadBytes,
  sanitizeApkFileName,
} from './apkUpdater';
import {
  resolveSafeApkDownloadUrl,
  shouldShowReleaseUpdate,
} from '../components/UpdateBanner';
import { validateImportBackupPayload } from '../engine/saveMigration';

test('sanitizeApkFileName strips traversal and enforces .apk suffix', () => {
  assert.equal(sanitizeApkFileName('27.40.10'), 'zm27-27.40.10.apk');
  assert.equal(sanitizeApkFileName('../../evil/file'), 'zm27-evil_file.apk');
  assert.equal(sanitizeApkFileName(''), 'zm27-latest.apk');
});

test('formatDownloadBytes formats KB and MB cleanly', () => {
  assert.equal(formatDownloadBytes(0), '0 KB');
  assert.equal(formatDownloadBytes(512 * 1024), '512 KB');
  assert.equal(formatDownloadBytes(12.5 * 1024 * 1024), '12.5 MB');
  assert.equal(formatDownloadBytes(Number.NaN), '0 KB');
});

test('clampDownloadPercent bounds progress between 0 and 100', () => {
  assert.equal(clampDownloadPercent(0, 1000), 0);
  assert.equal(clampDownloadPercent(500, 1000), 50);
  assert.equal(clampDownloadPercent(1500, 1000), 100);
  assert.equal(clampDownloadPercent(500, 0), 0);
});

test('resolveSafeApkDownloadUrl allows only https://github.com URLs', () => {
  const ok = 'https://github.com/zephyrbabus/zephyr-manager-27/releases/download/v27.99/zm27.apk';
  assert.equal(resolveSafeApkDownloadUrl(ok), ok);

  for (const bad of [
    'http://github.com/zephyrbabus/zephyr-manager-27/releases/latest/download/zm27.apk',
    'https://evil.example.com/zm27.apk',
    'javascript:alert(1)',
    'not-a-url',
    '',
    null,
  ]) {
    const resolved = resolveSafeApkDownloadUrl(bad);
    const parsed = new URL(resolved);
    assert.equal(parsed.protocol, 'https:');
    assert.equal(parsed.hostname, 'github.com');
  }
});

test('validateImportBackupPayload accepts raw and bundled payloads and rejects invalid JSON/schema with Turkish reasons', () => {
  const empty = validateImportBackupPayload('   ');
  assert.equal(empty.valid, false);
  if (!empty.valid) assert.equal(empty.reason, 'Yedek dosyası boş.');

  const badJson = validateImportBackupPayload('{broken');
  assert.equal(badJson.valid, false);
  if (!badJson.valid) assert.equal(badJson.reason, 'Geçersiz JSON biçimi.');

  const arrJson = validateImportBackupPayload('[]');
  assert.equal(arrJson.valid, false);
  if (!arrJson.valid) assert.equal(arrJson.reason, 'Kariyer nesnesi bekleniyordu.');

  const noClubs = validateImportBackupPayload('{"clubs":[],"fixtures":[]}');
  assert.equal(noClubs.valid, false);
  if (!noClubs.valid) assert.equal(noClubs.reason, 'Kayıt dosyasında kulüp verisi bulunamadı.');

  const noFixtures = validateImportBackupPayload('{"clubs":[{"id":"gs"}]}');
  assert.equal(noFixtures.valid, false);
  if (!noFixtures.valid) assert.equal(noFixtures.reason, 'Kayıt dosyasında fikstür verisi eksik.');

  const rawOk = validateImportBackupPayload('{"clubs":[{"id":"gs"}],"fixtures":[]}');
  assert.equal(rawOk.valid, true);

  const bundleOk = validateImportBackupPayload(
    JSON.stringify({ career: { clubs: [{ id: 'fb' }], fixtures: [] }, slots: [] })
  );
  assert.equal(bundleOk.valid, true);
  if (bundleOk.valid) {
    assert.equal((bundleOk.parsed.clubs as Array<{ id: string }>)[0].id, 'fb');
  }
});

test('SaveBackupPanel enforces native Filesystem+Share, mobile-only Web Share, DOM anchor + 60s revoke, */* accept, and schema validation', () => {
  const src = fs.readFileSync(path.resolve('src/components/SaveBackupPanel.tsx'), 'utf8');
  assert.match(src, /@capacitor\/filesystem/);
  assert.match(src, /@capacitor\/share/);
  assert.match(src, /Directory\.Documents/);
  assert.match(src, /Directory\.Cache/);
  assert.match(src, /Encoding\.UTF8/);
  assert.match(src, /Yedek kaydedildi: \$\{name\}/);
  assert.match(src, /JSON dosyası indiriliyor: \$\{name\}/);
  assert.match(src, /isMobileWeb/);
  assert.match(src, /a\.style\.display\s*=\s*'none'/);
  assert.match(src, /a\.rel\s*=\s*'noopener'/);
  assert.match(src, /document\.body\.appendChild\(a\)/);
  assert.match(src, /URL\.revokeObjectURL\(url\),\s*60000/);
  assert.match(src, /accept="application\/json,\.json,\*\/\*"/);
  assert.match(src, /validateImportBackupPayload\(rawText\)/);
  assert.match(src, /JSON Metnini Kopyala/);
  assert.doesNotMatch(src, /JSON yedeği indirildi\./);
});

test('ApkDownloadSection and UpdateBanner both guard APK URLs with resolveSafeApkDownloadUrl', () => {
  const apkSec = fs.readFileSync(path.resolve('src/components/ApkDownloadSection.tsx'), 'utf8');
  const updBanner = fs.readFileSync(path.resolve('src/components/UpdateBanner.tsx'), 'utf8');
  assert.match(apkSec, /resolveSafeApkDownloadUrl\(info\?\.apk\?\.url\)/);
  assert.match(updBanner, /resolveSafeApkDownloadUrl\(update\.url\)/);
  assert.match(updBanner, /Yeni sürüm yükleniyor\.\.\./);
  assert.match(updBanner, /İndirmeyi İptal Et/);
  assert.match(updBanner, /navigator\.onLine === false/);
});

test('UpdateBanner checks immediately on launch for native and Web/PWA without 24h cooldown or persistent dismiss', () => {
  assert.equal(
    shouldShowReleaseUpdate({
      releaseStatus: 'ok',
      latestVersion: '27.41.0',
      installedVersion: '27.40.10',
      dismissedVersionInSession: null,
    }),
    true
  );
  assert.equal(
    shouldShowReleaseUpdate({
      releaseStatus: 'ok',
      latestVersion: '27.41.0',
      installedVersion: '27.40.10',
      dismissedVersionInSession: '27.41.0',
    }),
    false
  );
  assert.equal(
    shouldShowReleaseUpdate({
      releaseStatus: 'ok',
      latestVersion: '27.40.10',
      installedVersion: '27.40.10',
      dismissedVersionInSession: null,
    }),
    false
  );
  assert.equal(
    shouldShowReleaseUpdate({
      releaseStatus: 'error',
      latestVersion: '27.41.0',
      installedVersion: '27.40.10',
      dismissedVersionInSession: null,
    }),
    false
  );

  const updBanner = fs.readFileSync(path.resolve('src/components/UpdateBanner.tsx'), 'utf8');
  assert.doesNotMatch(updBanner, /CHECK_INTERVAL_MS/);
  assert.doesNotMatch(updBanner, /24 \* 60 \* 60 \* 1000/);
  assert.doesNotMatch(updBanner, /DISMISS_KEY/);
  assert.doesNotMatch(updBanner, /if \(!Capacitor\.isNativePlatform\(\)\) return;/);
  assert.match(updBanner, /fetchLatestRelease\(\{ force: true \}\)/);
  assert.match(updBanner, /Yeni sürüm hazır — Şimdi Güncelle/);
  assert.match(updBanner, /Şimdi Güncelle/);
  assert.match(updBanner, /SKIP_WAITING/);
  assert.match(updBanner, /swReg\.update\(\)/);

  const dash = fs.readFileSync(path.resolve('src/components/screens/DashboardAndStandings.tsx'), 'utf8');
  assert.match(dash, /Sezonu Bitir & Yeni Sezona Geç/);
  assert.match(dash, /seasonFinished && onFinishSeason/);
});

