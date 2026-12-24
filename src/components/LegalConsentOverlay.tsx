import React, { useEffect, useState } from 'react';
import { Cookie, FileText, Lock, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import {
  createAcceptAllConsent,
  createCustomConsent,
  createRejectOptionalConsent,
  getConsentStatusLabel,
  getLegalDocuments,
  type ConsentPreferences,
  type LegalDocTab,
} from '../engine/legalConsent';
import type { Language } from '../engine/types';

interface LegalConsentBannerProps {
  language: Language;
  onAcceptAll: () => void;
  onRejectOptional: () => void;
  onOpenModal: (tab: LegalDocTab) => void;
}

export const LegalConsentBanner: React.FC<LegalConsentBannerProps> = ({
  language,
  onAcceptAll,
  onRejectOptional,
  onOpenModal,
}) => {
  const tr = language === 'tr';

  return (
    <aside
      aria-label={tr ? 'Gizlilik, Çerez ve Kullanım Onayı' : 'Privacy, Cookie & Terms Consent'}
      data-testid="legal-consent-banner"
      className="fixed bottom-0 inset-x-0 z-[65] bg-[#0b1521] border-t border-[#22d3ee]/30 shadow-[0_-6px_24px_rgba(0,0,0,0.55)]"
    >
      <div className="mx-auto max-w-[1600px] px-3 sm:px-5 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-2 min-w-0 text-[11px] text-slate-300">
          <ShieldCheck className="w-4 h-4 text-[#b7ff4a] shrink-0" />
          <span className="truncate">
            <strong className="text-white font-semibold mr-1.5">
              {tr ? 'Gizlilik & Çerezler:' : 'Privacy & Cookies:'}
            </strong>
            {tr
              ? 'Kayıtlar cihazınızda saklanır, reklam amaçlı veri satılmaz.'
              : 'Saves stay on your device; no data is sold for ads.'}
          </span>
          <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] text-[#00e5ff] shrink-0">
            <span aria-hidden="true" className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => onOpenModal('terms')}
              className="hover:underline cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Kullanım Şartları' : 'Terms of Use'}
            </button>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => onOpenModal('privacy')}
              className="hover:underline cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Gizlilik Politikası' : 'Privacy Policy'}
            </button>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <button
              type="button"
              onClick={() => onOpenModal('cookies')}
              className="hover:underline cursor-pointer whitespace-nowrap"
            >
              {tr ? 'Çerez Politikası' : 'Cookie Policy'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <button
            type="button"
            onClick={onRejectOptional}
            className="px-2.5 py-1.5 rounded-md bg-[#111b21] hover:bg-[#17242c] border border-white/20 hover:border-[#00e5ff]/60 text-slate-100 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors"
          >
            {tr ? 'Reddet (Zorunlu)' : 'Reject Optional'}
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('cookies')}
            className="px-2.5 py-1.5 rounded-md bg-[#111b21] hover:bg-[#17242c] border border-white/15 text-slate-200 text-[11px] font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
          >
            <SlidersHorizontal className="w-3 h-3 text-[#00e5ff] shrink-0" />
            <span>{tr ? 'Tercihleri Yönet' : 'Preferences'}</span>
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="px-3.5 py-1.5 rounded-md bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-[11px] tracking-wide cursor-pointer whitespace-nowrap transition-colors"
          >
            {tr ? 'Tümünü Kabul Et' : 'Accept All'}
          </button>
          <button
            type="button"
            onClick={onRejectOptional}
            aria-label={tr ? 'Çerez bildirimini kapat' : 'Dismiss cookie notice'}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

interface LegalPoliciesModalProps {
  open: boolean;
  initialTab: LegalDocTab;
  language: Language;
  currentConsent: ConsentPreferences | null;
  onSaveConsent: (next: ConsentPreferences) => void;
  onClose: () => void;
}

export const LegalPoliciesModal: React.FC<LegalPoliciesModalProps> = ({
  open,
  initialTab,
  language,
  currentConsent,
  onSaveConsent,
  onClose,
}) => {
  const tr = language === 'tr';
  const [activeTab, setActiveTab] = useState<LegalDocTab>(initialTab);
  const [preferencesStorage, setPreferencesStorage] = useState<boolean>(
    currentConsent ? currentConsent.preferencesStorage : true
  );
  const [analyticsStorage, setAnalyticsStorage] = useState<boolean>(
    currentConsent ? currentConsent.analyticsStorage : false
  );
  const bodyRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setPreferencesStorage(currentConsent ? currentConsent.preferencesStorage : true);
    setAnalyticsStorage(currentConsent ? currentConsent.analyticsStorage : false);
  }, [open, initialTab, currentConsent]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [activeTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const docs = getLegalDocuments(language);
  const doc = docs[activeTab];

  const tabs: Array<{ id: LegalDocTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'terms',
      label: tr ? 'Kullanım Şartları' : 'Terms of Use',
      icon: <FileText className="w-3.5 h-3.5" />,
    },
    {
      id: 'privacy',
      label: tr ? 'Gizlilik Politikası' : 'Privacy Policy',
      icon: <Lock className="w-3.5 h-3.5" />,
    },
    {
      id: 'cookies',
      label: tr ? 'Çerezler & Tercihler' : 'Cookies & Preferences',
      icon: <Cookie className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Kullanım Şartları, Gizlilik ve Çerez Tercihleri' : 'Terms, Privacy and Cookie Preferences'}
      className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-6"
    >
      <div className="w-full max-w-3xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90dvh] rounded-2xl bg-[#0d141b] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 flex items-start justify-between gap-3 shrink-0 bg-[#111b21]">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base sm:text-lg text-white">
              {tr ? 'Yasal Bilgilendirme & Gizlilik Merkezi' : 'Legal & Privacy Center'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {tr ? 'Mevcut Durum:' : 'Current Status:'}{' '}
              <span className="text-[#00e5ff] font-medium">
                {getConsentStatusLabel(currentConsent, language)}
              </span>
              <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
              <span>{doc.lastUpdated}</span>
            </p>
          </div>
          <button
            type="button"
            data-zm-close="true"
            onClick={onClose}
            aria-label={tr ? 'Kapat' : 'Close'}
            className="zm-touch-close rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white hover:border-white/25 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label={tr ? 'Politika sekmeleri' : 'Policy tabs'}
          className="px-5 pt-3 pb-2 border-b border-white/10 flex flex-wrap gap-2 shrink-0 bg-[#080d11]"
        >
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#b7ff4a] text-[#080d11] font-bold'
                    : 'bg-[#111b21] text-slate-300 border border-white/10 hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Document Body */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-white">{doc.title}</h3>
            <p className="text-xs text-slate-400 mt-1">{doc.subtitle}</p>
          </div>

          {/* Interactive Cookie & Storage Toggles shown first on Cookies tab */}
          {activeTab === 'cookies' && (
            <div className="rounded-xl bg-[#111b21] border border-[#00e5ff]/30 p-4 space-y-3">
              <div className="text-xs font-display font-bold text-white">
                {tr ? 'Çerez ve Depolama Tercihlerinizi Ayarlayın' : 'Customize Storage Preferences'}
              </div>

              {/* Essential */}
              <div className="p-3 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">
                    {tr ? 'Zorunlu Yerel Depolama & Oturum' : 'Essential Local Storage'}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tr
                      ? 'Kariyer kayıtları, çevrimdışı önbellek ve onay kararınızın hatırlanması için gereklidir.'
                      : 'Required for career saves, offline cache, and remembering your consent choice.'}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#b7ff4a] whitespace-nowrap shrink-0">
                  {tr ? 'Her Zaman Açık' : 'Always Active'}
                </span>
              </div>

              {/* Preference Storage */}
              <div className="p-3 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">
                    {tr ? 'Tercih ve Deneyim Çerezleri' : 'Preference & Experience Storage'}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tr
                      ? 'Kamera açısı, ses seviyesi, arayüz dili ve sürüm bilgilendirmesi tercihlerini hatırlar.'
                      : 'Remembers camera angle, audio mix, interface language, and changelog preferences.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferencesStorage}
                  aria-label={tr ? 'Tercih ve Deneyim Çerezleri' : 'Preference Storage'}
                  onClick={() => setPreferencesStorage((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                    preferencesStorage
                      ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                      : 'bg-[#111b21] text-slate-300 border-white/15'
                  }`}
                >
                  {preferencesStorage ? (tr ? 'Açık' : 'On') : tr ? 'Kapalı' : 'Off'}
                </button>
              </div>

              {/* Analytics / Diagnostics */}
              <div className="p-3 rounded-lg bg-[#080d11] border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">
                    {tr ? 'Performans ve Yerel Tanılama' : 'Performance & Local Diagnostics'}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {tr
                      ? 'Cihaz içi FPS ve grafik profili iyileştirmeleri içindir; üçüncü taraflara reklam verisi aktarılmaz.'
                      : 'Used for on-device FPS and graphics profile tuning; no ad-network tracking is sent.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsStorage}
                  aria-label={tr ? 'Performans ve Yerel Tanılama' : 'Performance Diagnostics'}
                  onClick={() => setAnalyticsStorage((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                    analyticsStorage
                      ? 'bg-[#00e5ff] text-[#080d11] border-[#00e5ff]'
                      : 'bg-[#111b21] text-slate-300 border-white/15'
                  }`}
                >
                  {analyticsStorage ? (tr ? 'Açık' : 'On') : tr ? 'Kapalı' : 'Off'}
                </button>
              </div>
            </div>
          )}

          <div className="space-y-4">
            {doc.sections.map((sec) => (
              <section
                key={sec.heading}
                className="rounded-xl bg-[#111b21] border border-white/10 p-4 space-y-2"
              >
                <h4 className="text-xs sm:text-sm font-semibold text-[#00e5ff]">{sec.heading}</h4>
                {sec.body.map((paragraph, idx) => (
                  <p key={idx} className="text-xs text-slate-300 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#111b21] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSaveConsent(createRejectOptionalConsent())}
            className="px-4 py-2.5 rounded-lg bg-[#080d11] hover:bg-[#17242c] border border-white/20 text-slate-100 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
          >
            {tr ? 'Reddet (Sadece Zorunlu)' : 'Reject Optional'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab === 'cookies' ? (
              <button
                type="button"
                onClick={() =>
                  onSaveConsent(createCustomConsent({ preferencesStorage, analyticsStorage }))
                }
                className="px-4 py-2.5 rounded-lg bg-[#17242c] hover:bg-[#1e2f3a] border border-[#00e5ff]/50 text-[#00e5ff] text-xs font-bold cursor-pointer whitespace-nowrap transition-colors"
              >
                {tr ? 'Seçilen Tercihleri Kaydet' : 'Save Preferences'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('cookies')}
                className="px-4 py-2.5 rounded-lg bg-[#17242c] hover:bg-[#1e2f3a] border border-white/15 text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors"
              >
                {tr ? 'Çerez Tercihlerine Git' : 'Go to Cookie Settings'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onSaveConsent(createAcceptAllConsent())}
              className="px-5 py-2.5 rounded-lg bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-xs cursor-pointer whitespace-nowrap transition-colors"
            >
              {tr ? 'Tümünü Kabul Et' : 'Accept All'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
