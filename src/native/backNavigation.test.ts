import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveInputMode } from './inputMode';
import { resolveBackAction, type BackModalFlags } from './backNavigation';

const NO_MODALS: BackModalFlags = {
  legalModalOpen: false,
  feedbackModalOpen: false,
  shareCardOpen: false,
  tutorialOpen: false,
  holidayModalOpen: false,
  pressModalOpen: false,
  finaleModalOpen: false,
  financialCrisisOpen: false,
  sackedModalOpen: false,
  menuExitOpen: false,
  showExitModal: false,
  domModalOpen: false,
};

test('resolveInputMode detects desktop mouse vs touch/APK/mobile properly', () => {
  assert.equal(
    resolveInputMode({ isNativeApp: false, hoverFine: true, hasTouchPoints: false, viewportWidth: 1280 }),
    'mouse'
  );
  assert.equal(
    resolveInputMode({ isNativeApp: true, hoverFine: true, hasTouchPoints: true, viewportWidth: 1280 }),
    'touch'
  );
  assert.equal(
    resolveInputMode({ isNativeApp: false, hoverFine: false, hasTouchPoints: true, viewportWidth: 1024 }),
    'touch'
  );
  assert.equal(
    resolveInputMode({ isNativeApp: false, hoverFine: true, hasTouchPoints: false, viewportWidth: 390 }),
    'touch'
  );
});

test('resolveBackAction closes topmost open modal before navigating', () => {
  assert.deepEqual(
    resolveBackAction({
      screen: 'SQUAD',
      menuContext: false,
      isNativeApp: true,
      modals: { ...NO_MODALS, legalModalOpen: true, feedbackModalOpen: true },
    }),
    { type: 'CLOSE_LEGAL' }
  );

  assert.deepEqual(
    resolveBackAction({
      screen: 'SQUAD',
      menuContext: false,
      isNativeApp: false,
      modals: { ...NO_MODALS, feedbackModalOpen: true },
    }),
    { type: 'CLOSE_FEEDBACK' }
  );

  assert.deepEqual(
    resolveBackAction({
      screen: 'MATCHDAY',
      menuContext: false,
      isNativeApp: true,
      modals: { ...NO_MODALS, domModalOpen: true },
    }),
    { type: 'CLOSE_DOM_MODAL' }
  );
});

test('resolveBackAction navigates screens cleanly when no modal is open', () => {
  assert.deepEqual(
    resolveBackAction({ screen: 'MATCHDAY', menuContext: false, isNativeApp: true, modals: NO_MODALS }),
    { type: 'MATCHDAY_BLOCKED' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'SPLASH', menuContext: false, isNativeApp: false, modals: NO_MODALS }),
    { type: 'NAVIGATE_MAIN_MENU' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'GUIDE', menuContext: true, isNativeApp: false, modals: NO_MODALS }),
    { type: 'NAVIGATE_MAIN_MENU' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'CLUB_SELECT', menuContext: false, isNativeApp: true, modals: NO_MODALS }),
    { type: 'NAVIGATE_MAIN_MENU' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'SQUAD', menuContext: false, isNativeApp: false, modals: NO_MODALS }),
    { type: 'NAVIGATE_DASHBOARD' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'DASHBOARD', menuContext: false, isNativeApp: true, modals: NO_MODALS }),
    { type: 'EXIT_OR_PROMPT' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'MAIN_MENU', menuContext: false, isNativeApp: true, modals: NO_MODALS }),
    { type: 'EXIT_IMMEDIATE' }
  );
  assert.deepEqual(
    resolveBackAction({ screen: 'MAIN_MENU', menuContext: false, isNativeApp: false, modals: NO_MODALS }),
    { type: 'NOOP' }
  );
});
