import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearLegalConsent,
  createAcceptAllConsent,
  createCustomConsent,
  createRejectOptionalConsent,
  detectLegalTabFromLocation,
  getConsentStatusLabel,
  getLegalDocuments,
  LEGAL_CONSENT_STORAGE_KEY,
  LEGAL_CONSENT_VERSION,
  loadLegalConsent,
  parseConsentPreferences,
  saveLegalConsent,
} from './legalConsent';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

test('createAcceptAllConsent and createRejectOptionalConsent set accurate permissions', () => {
  const accepted = createAcceptAllConsent('2026-12-03T12:00:00.000Z');
  assert.equal(accepted.version, LEGAL_CONSENT_VERSION);
  assert.equal(accepted.decision, 'accepted_all');
  assert.equal(accepted.essential, true);
  assert.equal(accepted.preferencesStorage, true);
  assert.equal(accepted.analyticsStorage, true);
  assert.equal(accepted.termsAccepted, true);

  const rejected = createRejectOptionalConsent('2026-12-03T12:00:00.000Z');
  assert.equal(rejected.decision, 'rejected_optional');
  assert.equal(rejected.essential, true);
  assert.equal(rejected.preferencesStorage, false);
  assert.equal(rejected.analyticsStorage, false);
  assert.equal(rejected.termsAccepted, true);
});

test('createCustomConsent derives accepted_all / rejected_optional / custom accurately', () => {
  assert.equal(
    createCustomConsent({ preferencesStorage: true, analyticsStorage: false }).decision,
    'custom'
  );
  assert.equal(
    createCustomConsent({ preferencesStorage: true, analyticsStorage: true }).decision,
    'accepted_all'
  );
  assert.equal(
    createCustomConsent({ preferencesStorage: false, analyticsStorage: false }).decision,
    'rejected_optional'
  );
});

test('saveLegalConsent, loadLegalConsent and clearLegalConsent persist and clear cleanly', () => {
  const storage = createMemoryStorage();
  assert.equal(loadLegalConsent(storage), null);

  const rejected = createRejectOptionalConsent('2026-12-03T12:05:00.000Z');
  saveLegalConsent(rejected, storage);

  const loaded = loadLegalConsent(storage);
  assert.deepEqual(loaded, rejected);
  assert.ok(storage.getItem(LEGAL_CONSENT_STORAGE_KEY));

  clearLegalConsent(storage);
  assert.equal(loadLegalConsent(storage), null);
});

test('parseConsentPreferences rejects invalid JSON or wrong schema version', () => {
  assert.equal(parseConsentPreferences(null), null);
  assert.equal(parseConsentPreferences('not-json'), null);
  assert.equal(parseConsentPreferences(JSON.stringify({ version: 999, decision: 'accepted_all' })), null);
  assert.equal(parseConsentPreferences(JSON.stringify({ version: 1, decision: 'unknown' })), null);
});

test('detectLegalTabFromLocation maps Turkish and English legal routes', () => {
  assert.equal(detectLegalTabFromLocation('/terms', ''), 'terms');
  assert.equal(detectLegalTabFromLocation('/kullanim-sartlari', ''), 'terms');
  assert.equal(detectLegalTabFromLocation('/kullanim-kosullari/', ''), 'terms');
  assert.equal(detectLegalTabFromLocation('/gizlilik-politikasi', ''), 'privacy');
  assert.equal(detectLegalTabFromLocation('/privacy', ''), 'privacy');
  assert.equal(detectLegalTabFromLocation('/cerez-politikasi', ''), 'cookies');
  assert.equal(detectLegalTabFromLocation('/', '#cookies'), 'cookies');
  assert.equal(detectLegalTabFromLocation('/', ''), null);
});

test('legal documents contain detailed Turkish and English sections and Kullanım Şartları title', () => {
  const trDocs = getLegalDocuments('tr');
  const enDocs = getLegalDocuments('en');
  assert.equal(trDocs.terms.title, 'Kullanım Şartları');
  assert.equal(enDocs.terms.title, 'Terms of Use');
  for (const key of ['terms', 'privacy', 'cookies'] as const) {
    assert.ok(trDocs[key].title.length > 5);
    assert.ok(trDocs[key].sections.length >= 6);
    assert.ok(enDocs[key].title.length > 5);
    assert.ok(enDocs[key].sections.length >= 6);
  }
  assert.ok(getConsentStatusLabel(null, 'tr').includes('Henüz'));
  assert.ok(getConsentStatusLabel(createAcceptAllConsent(), 'tr').includes('Kabul'));
  assert.ok(getConsentStatusLabel(createRejectOptionalConsent(), 'tr').includes('Reddedildi'));
});
