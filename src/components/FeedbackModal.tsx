import React, { useMemo, useState } from 'react';
import { Check, Copy, Mail, MessageSquareWarning, Send, X } from 'lucide-react';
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
  const [copiedMailtoInfo, setCopiedMailtoInfo] = useState(false);

  const mailtoPayload = useMemo(
    () =>
      buildFeedbackMailtoHref({
        category,
        message,
        contact,
        language,
      }),
    [category, message, contact, language]
  );

  if (!open) return null;

  const handleCopyEmail = async () => {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SUPPORT_EMAIL);
        copied = true;
      }
    } catch {
      /* fall back to execCommand below for sandboxed iframes */
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = SUPPORT_EMAIL;
        ta.setAttribute('readonly', '');
        ta.className = 'fixed -left-[9999px] opacity-0 pointer-events-none';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        /* ignore copy failure */
      }
    }
    if (copied) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleMailtoTrigger = () => {
    setCopiedMailtoInfo(true);
    window.setTimeout(() => setCopiedMailtoInfo(false), 3500);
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
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setMessage('');
      setContact('');
      const okText = tr
        ? 'Geri bildiriminiz alındı! İsterseniz e-posta uygulamanızla da doğrudan gönderebilirsiniz.'
        : 'Feedback submitted! You can also send directly via your email app.';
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
          createdAt: new Date().toISOString(),
        };
        appStorage.setItem(
          LOCAL_FEEDBACK_KEY,
          JSON.stringify([entry, ...(Array.isArray(existing) ? existing : [])].slice(0, 30))
        );
      } catch {
        /* ignore local fallback failure */
      }
      setMessage('');
      setContact('');
      const fallbackText = tr
        ? 'Geri bildiriminiz yerel olarak kaydedildi. Dilerseniz e-posta uygulamanızla doğrudan gönderebilirsiniz.'
        : 'Feedback saved locally. You can also send via email.';
      setSuccessMsg(fallbackText);
      onSubmitted?.(fallbackText);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Hata Bildir / Öneri Yaz' : 'Report Bug / Send Feedback'}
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
                  ? 'Karşılaştığınız hataları veya oyun önerilerinizi doğrudan iletin.'
                  : 'Send bug reports or gameplay ideas directly.'}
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
                  ? 'Örnek: 3. sezonda transfer pazarlığında veya mobil tabloda şu iyileştirmeyi öneriyorum...'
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
          {successMsg && <div className="text-xs text-[#b7ff4a] font-medium">{successMsg}</div>}
          {copiedMailtoInfo && (
            <div role="status" className="text-[11px] text-[#00e5ff]">
              {tr
                ? `Varsayılan e-posta uygulamanız açılmadıysa ${SUPPORT_EMAIL} adresini yukarıdan kopyalayabilirsiniz.`
                : `If your mail app did not open, copy ${SUPPORT_EMAIL} above.`}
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
