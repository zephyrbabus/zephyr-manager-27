import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  clampDownloadPercent,
  formatDownloadBytes,
  sanitizeApkFileName,
} from './apkUpdater';
import { resolveSafeApkDownloadUrl } from '../components/UpdateBanner';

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

test('SaveBackupPanel source enforces DOM-attached download, 60s revoke, accurate message, and Copy JSON Text action', () => {
  const src = fs.readFileSync(path.resolve('src/components/SaveBackupPanel.tsx'), 'utf8');
  assert.match(src, /a\.style\.display\s*=\s*'none'/);
  assert.match(src, /a\.rel\s*=\s*'noopener'/);
  assert.match(src, /document\.body\.appendChild\(a\)/);
  assert.match(src, /URL\.revokeObjectURL\(url\),\s*60000/);
  assert.match(src, /İndirme başlatıldı\. Dosya inmediyse/);
  assert.match(src, /JSON Metnini Kopyala/);
  assert.doesNotMatch(src, /JSON yedeği indirildi\./);
});
