import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mail, MessageSquareWarning, Send, X } from 'lucide-react';
import { APP_VERSION } from '../config/changelog';
import { appStorage } from '../engine/appStorage';
import {
  buildFeedbackMailtoHref,
  sanitizeFeedbackInput,
  SUPPORT_EMAIL,
} from '../engine/soulAndBalanceEngine';

interface FeedbackModalProps {
  open: boolean;
  language: 'tr' | 'en' | string;
  onClose: () => void;
  onSubmitted?: (msg: string) => void;
}

const LOCAL_FEEDBACK_KEY = 'zm27_feedback_queue_v1';

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall back to execCommand below for sandboxed iframes / WebView */
  }
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'fixed -left-[9999px] opacity-0 pointer-events-none';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  open,
  language,
  onClose,
  onSubmitted,
}) => {
  const tr = language === 'tr';
  const [category, setCategory] = useState<'BUG' | 'SUGGESTION' | 'BALANCE'>('BUG');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedMailtoInfo, setCopiedMailtoInfo] = useState(false);

  const mailtoPayload = useMemo(
    () =>
      buildFeedbackMailtoHref({
        category,
        message,
        contact,
        language,
        appVersion: APP_VERSION,
      }),
    [category, message, contact, language]
  );

  // Keyboard Escape handling (App.tsx defers ESC while this modal is open)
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

  // Clear transient banners whenever modal is reopened
  useEffect(() => {
    if (open) {
      setErrorMsg(null);
      setSuccessMsg(null);
      setCopiedMailtoInfo(false);
    }
  }, [open]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    if (await copyTextSafe(SUPPORT_EMAIL)) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyReport = async () => {
    const fullText = `${mailtoPayload.subject}\nAlıcı: ${SUPPORT_EMAIL}\n\n${mailtoPayload.body}`;
    if (await copyTextSafe(fullText)) {
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2200);
    }
  };

  const handleMailtoTrigger = () => {
    setCopiedMailtoInfo(true);
    window.setTimeout(() => setCopiedMailtoInfo(false), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const sanitized = sanitizeFeedbackInput({ category, message, contact });
    if (!sanitized.valid) {
      setErrorMsg(sanitized.reason ?? (tr ? 'Geçersiz geri bildirim.' : 'Invalid feedback.'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: sanitized.category,
          message: sanitized.message,
          contact: sanitized.contact,
          appVersion: APP_VERSION,
        }),
      });
      const ct = (res.headers.get('content-type') ?? '').toLowerCase();
      // Reject static/SPA HTML 200 responses that pretend the API succeeded
      if (!res.ok || !ct.includes('application/json')) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (!data || data.ok !== true) {
        throw new Error('INVALID_RESPONSE');
      }
      setMessage('');
      setContact('');
      const okText = tr
        ? 'Geri bildiriminiz sunucuya iletildi! Teşekkürler.'
        : 'Feedback submitted to server! Thank you.';
      setSuccessMsg(okText);
      onSubmitted?.(okText);
    } catch {
      try {
        const existingRaw = appStorage.getItem(LOCAL_FEEDBACK_KEY);
        const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
        const entry = {
          id: `local_${Date.now()}`,
          category: sanitized.category,
          message: sanitized.message,
          contact: sanitized.contact,
          appVersion: APP_VERSION,
          createdAt: new Date().toISOString(),
        };
        appStorage.setItem(
          LOCAL_FEEDBACK_KEY,
          JSON.stringify([entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 30))
        );
      } catch {
        /* ignore local fallback failure */
      }
      // Keep message & contact intact so "E-posta ile Gönder" / "Raporu Kopyala" carry the full text!
      const fallbackText = tr
        ? 'Sunucuya ulaşılamadı (çevrimdışı / APK). Rapor cihazınıza kaydedildi ve mesajınız korundu — aşağıdan "E-posta ile Gönder" veya "Raporu Kopyala" ile doğrudan iletebilirsiniz.'
        : 'Server unavailable (offline / APK). Saved locally and your message is kept — use "Send via Email" or "Copy Report" below to send directly.';
      setSuccessMsg(fallbackText);
      onSubmitted?.(tr ? 'Rapor yerel kaydedildi; e-posta veya kopyalama ile iletebilirsiniz.' : 'Saved locally; send via email or copy.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Hata Bildir / Öneri Yaz' : 'Report Bug / Send Feedback'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-xs flex items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-4"
    >
      <div className="w-full max-w-lg max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl bg-[#0b1521] border border-[#00e5ff]/35 p-4 sm:p-6 space-y-4 shadow-[0_0_40px_rgba(0,229,255,0.14)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageSquareWarning className="w-5 h-5 text-[#b7ff4a] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display font-bold text-lg text-white">
                {tr ? 'Hata Bildir / Öneri Yaz' : 'Bug Report & Suggestions'}
              </h3>
              <p className="text-xs text-slate-400">
                {tr
                  ? `Karşılaştığınız hataları veya oyun önerilerinizi doğrudan iletin (v${APP_VERSION}).`
                  : `Send bug reports or gameplay ideas directly (v${APP_VERSION}).`}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-zm-close="true"
            onClick={onClose}
            aria-label={tr ? 'Kapat' : 'Close'}
            className="zm-touch-close shrink-0 rounded-lg bg-[#080d11] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Support Mailto Recipient Bar (RFC 6068 fallback with 1-click copy) */}
        <div className="rounded-xl bg-[#07111c] border border-[#00e5ff]/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-4 h-4 text-[#00e5ff] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400 leading-tight">
                {tr ? 'Resmi Destek & Öneri E-postası' : 'Official Support Email'}
              </div>
              <a
                href={mailtoPayload.href}
                data-testid="feedback-direct-email-link"
                onClick={handleMailtoTrigger}
                className="text-xs font-mono text-[#00e5ff] hover:underline break-all"
              >
                {SUPPORT_EMAIL}
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#0b1b2c] border border-[#00e5ff]/35 hover:border-[#00e5ff] text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copiedEmail ? (
              <Check className="w-3.5 h-3.5 text-[#b7ff4a]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />
            )}
            <span>{copiedEmail ? (tr ? 'Kopyalandı' : 'Copied') : tr ? 'Adresi Kopyala' : 'Copy Email'}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'BUG', labelTr: 'Hata Bildir', labelEn: 'Bug' },
                { id: 'SUGGESTION', labelTr: 'Öneri Yaz', labelEn: 'Idea' },
                { id: 'BALANCE', labelTr: 'Denge / Veri', labelEn: 'Balance' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  category === tab.id
                    ? 'bg-[#b7ff4a] text-[#080d11] border-[#b7ff4a]'
                    : 'bg-[#080d11] text-slate-300 border-white/15 hover:border-white/30'
                }`}
              >
                {tr ? tab.labelTr : tab.labelEn}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="feedback-message" className="block text-xs text-slate-300 mb-1.5 font-medium">
              {tr ? 'Mesajınız (En az 5 karakter)' : 'Your message'}
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                tr
                  ? 'Örnek: 3. sezonda transfer pazarlığında veya maç motorunda karşılaştığım hata...'
                  : 'Describe the issue or suggestion...'
              }
              className="w-full rounded-xl bg-[#080d11] border border-white/15 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#b7ff4a]"
            />
          </div>

          <div>
            <label htmlFor="feedback-contact" className="block text-xs text-slate-400 mb-1">
              {tr ? 'İsteğe Bağlı Discord / E-posta' : 'Optional Contact'}
            </label>
            <input
              id="feedback-contact"
              type="text"
              maxLength={80}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={tr ? '@kullanici veya e-posta (isteğe bağlı)' : 'Optional handle or email'}
              className="w-full rounded-xl bg-[#080d11] border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00e5ff]"
            />
          </div>

          {errorMsg && <div className="text-xs text-red-400 font-medium">{errorMsg}</div>}
          {successMsg && <div className="text-xs text-[#b7ff4a] font-medium leading-relaxed">{successMsg}</div>}
          {copiedMailtoInfo && (
            <div role="status" className="text-[11px] text-[#00e5ff]">
              {tr
                ? `Varsayılan e-posta uygulamanız açılmadıysa "Raporu Kopyala" ile metni alıp ${SUPPORT_EMAIL} adresine yapıştırabilirsiniz.`
                : `If your mail app did not open, click "Copy Report" and send it to ${SUPPORT_EMAIL}.`}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#080d11] border border-white/15 text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              {tr ? 'Kapat' : 'Close'}
            </button>
            <button
              type="button"
              data-testid="feedback-copy-report-btn"
              onClick={() => void handleCopyReport()}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0b1b2c] border border-white/20 hover:border-[#00e5ff]/60 text-slate-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedReport ? (
                <Check className="w-3.5 h-3.5 text-[#b7ff4a] shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
              )}
              <span>{copiedReport ? (tr ? 'Rapor Kopyalandı' : 'Report Copied') : tr ? 'Raporu Kopyala' : 'Copy Report'}</span>
            </button>
            <a
              href={mailtoPayload.href}
              data-testid="feedback-mailto-btn"
              onClick={handleMailtoTrigger}
              aria-label={
                tr
                  ? `E-posta uygulamasıyla ${SUPPORT_EMAIL} adresine gönder`
                  : `Send email to ${SUPPORT_EMAIL}`
              }
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#072238] border border-[#00e5ff]/60 hover:border-[#00e5ff] hover:bg-[#0b3150] text-[#00e5ff] font-display font-bold text-xs inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{tr ? 'E-posta ile Gönder' : 'Send via Email'}</span>
            </a>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#080d11] font-display font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? (tr ? 'Gönderiliyor...' : 'Sending...') : tr ? 'Gönder' : 'Submit'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
