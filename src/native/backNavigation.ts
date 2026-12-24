import type { AppScreen } from '../engine/types';

export interface BackModalFlags {
  legalModalOpen: boolean;
  feedbackModalOpen: boolean;
  shareCardOpen: boolean;
  tutorialOpen: boolean;
  holidayModalOpen: boolean;
  pressModalOpen: boolean;
  finaleModalOpen: boolean;
  financialCrisisOpen: boolean;
  sackedModalOpen: boolean;
  menuExitOpen: boolean;
  showExitModal: boolean;
  domModalOpen?: boolean;
}

export interface BackResolutionInput {
  screen: AppScreen;
  menuContext: boolean;
  isNativeApp: boolean;
  modals: BackModalFlags;
}

export type BackAction =
  | { type: 'CLOSE_LEGAL' }
  | { type: 'CLOSE_FEEDBACK' }
  | { type: 'CLOSE_SHARE_CARD' }
  | { type: 'CLOSE_TUTORIAL' }
  | { type: 'CLOSE_HOLIDAY' }
  | { type: 'CLOSE_PRESS' }
  | { type: 'CLOSE_FINALE' }
  | { type: 'CLOSE_FINANCIAL_CRISIS' }
  | { type: 'CLOSE_SACKED' }
  | { type: 'CLOSE_MENU_EXIT' }
  | { type: 'CLOSE_EXIT_MODAL' }
  | { type: 'CLOSE_DOM_MODAL' }
  | { type: 'MATCHDAY_BLOCKED' }
  | { type: 'NAVIGATE_MAIN_MENU' }
  | { type: 'NAVIGATE_DASHBOARD' }
  | { type: 'EXIT_OR_PROMPT' }
  | { type: 'EXIT_IMMEDIATE' }
  | { type: 'NOOP' };

/**
 * Android donanım geri tuşu ve mobil tarayıcı popstate olayları için tek kaynak öncelik sırası.
 * Önce açık modal/pencere kapatılır; hiç modal yoksa uygun üst ekrana dönülür.
 */
export function resolveBackAction(input: BackResolutionInput): BackAction {
  const { modals, screen, menuContext, isNativeApp } = input;

  if (modals.legalModalOpen) return { type: 'CLOSE_LEGAL' };
  if (modals.feedbackModalOpen) return { type: 'CLOSE_FEEDBACK' };
  if (modals.shareCardOpen) return { type: 'CLOSE_SHARE_CARD' };
  if (modals.menuExitOpen) return { type: 'CLOSE_MENU_EXIT' };
  if (modals.showExitModal) return { type: 'CLOSE_EXIT_MODAL' };
  if (modals.tutorialOpen) return { type: 'CLOSE_TUTORIAL' };
  if (modals.holidayModalOpen) return { type: 'CLOSE_HOLIDAY' };
  if (modals.pressModalOpen) return { type: 'CLOSE_PRESS' };
  if (modals.finaleModalOpen) return { type: 'CLOSE_FINALE' };
  if (modals.financialCrisisOpen) return { type: 'CLOSE_FINANCIAL_CRISIS' };
  if (modals.sackedModalOpen) return { type: 'CLOSE_SACKED' };
  if (modals.domModalOpen) return { type: 'CLOSE_DOM_MODAL' };

  if (screen === 'MATCHDAY') return { type: 'MATCHDAY_BLOCKED' };
  if (screen === 'SPLASH') return { type: 'NAVIGATE_MAIN_MENU' };
  if (screen === 'CLUB_SELECT' || screen === 'MANAGER_SETUP') {
    return { type: 'NAVIGATE_MAIN_MENU' };
  }
  if (
    menuContext &&
    (screen === 'SAVE_SLOTS' || screen === 'SETTINGS' || screen === 'GUIDE' || screen === 'LICENSE')
  ) {
    return { type: 'NAVIGATE_MAIN_MENU' };
  }
  if (screen === 'MAIN_MENU') {
    return isNativeApp ? { type: 'EXIT_IMMEDIATE' } : { type: 'NOOP' };
  }
  if (screen === 'DASHBOARD') {
    return isNativeApp ? { type: 'EXIT_OR_PROMPT' } : { type: 'NOOP' };
  }
  return { type: 'NAVIGATE_DASHBOARD' };
}

/**
 * Alt bileşenlerde (Kadro detayı, Transfer pazarlığı, Neler Yeni, Kılavuz detayı vb.)
 * açık olan en üstteki dialog'un kapatma düğmesini bulur.
 */
export function findTopOpenDomModalCloseButton(): HTMLButtonElement | null {
  if (typeof document === 'undefined') return null;
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
  for (let i = dialogs.length - 1; i >= 0; i -= 1) {
    const dlg = dialogs[i];
    const explicit = dlg.querySelector<HTMLButtonElement>('[data-zm-close="true"]');
    if (explicit) return explicit;
    const labeled = dlg.querySelector<HTMLButtonElement>(
      'button[aria-label*="Kapat"], button[aria-label*="Close"], button[aria-label*="kapat"], button[aria-label*="close"]'
    );
    if (labeled) return labeled;
  }
  return null;
}

export function hasAnyOpenDomModal(): boolean {
  return findTopOpenDomModalCloseButton() !== null;
}
