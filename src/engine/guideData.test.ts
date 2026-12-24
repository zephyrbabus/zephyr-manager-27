import test from 'node:test';
import assert from 'node:assert/strict';
import { filterGuideSections, GUIDE_SECTIONS, stepGuideSelection } from './guideData';

test('GUIDE_SECTIONS contains all 7 sections split 01-04 LEFT and 05-07 RIGHT', () => {
  assert.equal(GUIDE_SECTIONS.length, 7);
  assert.deepEqual(
    GUIDE_SECTIONS.map((s) => s.number),
    ['01', '02', '03', '04', '05', '06', '07']
  );
  assert.deepEqual(
    GUIDE_SECTIONS.filter((s) => s.column === 'LEFT').map((s) => s.number),
    ['01', '02', '03', '04']
  );
  assert.deepEqual(
    GUIDE_SECTIONS.filter((s) => s.column === 'RIGHT').map((s) => s.number),
    ['05', '06', '07']
  );
  assert.deepEqual(
    GUIDE_SECTIONS.map((s) => s.badgeTr),
    ['TAKTİK', 'MAÇ MOTORU', 'TRANSFER', 'KULÜP', 'KARİYER', 'STÜDYO', 'LİSANS']
  );
});

test('filterGuideSections matches Turkish titles, badges, numbers, and bullet copy', () => {
  assert.equal(filterGuideSections(GUIDE_SECTIONS, '', 'tr').length, 7);
  const transferHits = filterGuideSections(GUIDE_SECTIONS, 'transfer', 'tr');
  assert.equal(transferHits.some((s) => s.id === 'TRANSFERS'), true);

  const badgeHit = filterGuideSections(GUIDE_SECTIONS, 'stüdyo', 'tr');
  assert.equal(badgeHit.length, 1);
  assert.equal(badgeHit[0].id, 'STUDIO');

  const zeHit = filterGuideSections(GUIDE_SECTIONS, 'ZEPHYR-FULL', 'tr');
  assert.equal(zeHit.length, 1);
  assert.equal(zeHit[0].id, 'LICENSE');

  assert.equal(filterGuideSections(GUIDE_SECTIONS, 'olmayan_kelime_xyz', 'tr').length, 0);
});

test('stepGuideSelection moves cleanly vertically and across left/right columns', () => {
  const ids = GUIDE_SECTIONS.map((s) => s.id);
  assert.equal(stepGuideSelection(ids, null, 'ArrowDown'), 'PITCH');
  assert.equal(stepGuideSelection(ids, 'PITCH', 'ArrowDown'), 'MATCH');
  assert.equal(stepGuideSelection(ids, 'PITCH', 'ArrowUp'), 'LICENSE');
  assert.equal(stepGuideSelection(ids, 'PITCH', 'ArrowRight'), 'CAREER');
  assert.equal(stepGuideSelection(ids, 'CAREER', 'ArrowLeft'), 'PITCH');
  assert.equal(stepGuideSelection(ids, 'CLUB', 'ArrowRight'), 'LICENSE');
  assert.equal(stepGuideSelection([], 'PITCH', 'ArrowDown'), null);
});
