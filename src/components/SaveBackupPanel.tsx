import React, { useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Check, Copy, Download, FileKey2, FileText, Upload } from 'lucide-react';
import { validateImportBackupPayload } from '../engine/saveMigration';
import { careerStore } from '../engine/saveStore';
import { decodeSaveCode, encodeSaveCode } from '../engine/soulAndBalanceEngine';

interface Props {
  language: 'tr' | 'en' | string;
  /** İçe aktarılan ham kayıt nesnesini uygulama durumuna uygular. */
  onImport: (value: unknown) => void;
}

/** Kariyeri hem .json dosyası hem de tek tuşla Metin Kodu (ZM27:) olarak dışa/içe aktarır. */
export const SaveBackupPanel: React.FC<Props> = ({ language, onImport }) => {
  const tr = language === 'tr';
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [codeValue, setCodeValue] = useState<string>('');
  const [showCodeBox, setShowCodeBox] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  const doExportFile = async () => {
    careerStore.flush();
    const text = careerStore.exportText();
    if (!text) {
      setMsg(tr ? 'Dışa aktarılacak kayıt bulunamadı.' : 'No save found to export.');
      return;
    }
    const name = `zm27-kayit-${new Date().toISOString().slice(0, 10)}.json`;

    // Android / iOS Native APK: gerçek UTF-8 dosyası yaz + yerel paylaşım/kaydet menüsünü aç
    if (Capacitor.isNativePlatform()) {
      try {
        const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
        let writtenUri: string | null = null;
        let usedDir = Directory.Documents;

        try {
          const res = await Filesystem.writeFile({
            path: name,
            data: text,
            directory: Directory.Documents,
            encoding: Encoding.UTF8,
            recursive: true,
          });
          writtenUri = res.uri;
        } catch {
          usedDir = Directory.Cache;
          const res = await Filesystem.writeFile({
            path: name,
            data: text,
            directory: Directory.Cache,
            encoding: Encoding.UTF8,
            recursive: true,
          });
          writtenUri = res.uri;
        }

        if (!writtenUri) {
          const uriRes = await Filesystem.getUri({ path: name, directory: usedDir });
          writtenUri = uriRes.uri;
        }

        try {
          const { Share } = await import('@capacitor/share');
          await Share.share({
            title: tr ? 'ZM27 Kayıt Yedeği' : 'ZM27 Save Backup',
            text: name,
            url: writtenUri,
            dialogTitle: tr ? 'JSON Yedeğini Kaydet / Paylaş' : 'Save / Share JSON Backup',
          });
        } catch {
          // Kullanıcı paylaşım penceresini kapatmış olabilir; dosya yine de gerçek olarak yazıldı.
        }

        setMsg(tr ? `Yedek kaydedildi: ${name}` : `Backup saved: ${name}`);
        return;
      } catch (err) {
        const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
        setMsg(
          tr
            ? `Yedek dosyası yazılamadı${detail}. 'Metin Kodu Oluştur & Kopyala' veya 'JSON Metnini Kopyala' seçeneğini kullanın.`
            : `Could not write backup file${detail}. Use 'Copy Save Code' or 'Copy JSON Text'.`
        );
        return;
      }
    }

    // Mobil web: yalnızca destekleniyorsa yerel dosya paylaşımı dene; masaüstü doğrudan indirir.
    const isMobileWeb =
      typeof navigator !== 'undefined' &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobileWeb) {
      try {
        const file = new File([text], name, { type: 'application/json' });
        const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
        if (nav.canShare?.({ files: [file] })) {
          await nav.share({ files: [file], title: tr ? 'ZM27 kayıt yedeği' : 'ZM27 save backup' });
          setMsg(tr ? `Yedek kaydedildi: ${name}` : `Backup shared: ${name}`);
          return;
        }
      } catch {
        /* paylaşım iptal/başarısız: standart indirmeye düş */
      }
    }

    try {
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.style.display = 'none';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => a.remove(), 1000);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      setMsg(
        tr ? `JSON dosyası indiriliyor: ${name}` : `Downloading JSON file: ${name}`
      );
    } catch (err) {
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setMsg(tr ? `Dışa aktarma başarısız${detail}.` : `Export failed${detail}.`);
    }
  };

  const doCopyJsonText = async () => {
    careerStore.flush();
    const text = careerStore.exportText();
    if (!text) {
      setMsg(tr ? 'Kopyalanacak aktif kayıt bulunamadı.' : 'No save found to copy.');
      return;
    }
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('clipboard_unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2200);
      setMsg(
        tr
          ? 'JSON yedeği panoya kopyalandı. Güvenli bir dosyaya veya nota yapıştırarak saklayabilirsiniz.'
          : 'JSON backup copied to clipboard.'
      );
    } catch {
      setMsg(
        tr
          ? "Panoya kopyalama engellendi. Lütfen 'Metin Kodu Oluştur & Kopyala' seçeneğini deneyin."
          : "Clipboard copy was blocked. Please try 'Copy Save Code'."
      );
    }
  };

  const doGenerateTextCode = async () => {
    careerStore.flush();
    const text = careerStore.exportText();
    if (!text) {
      setMsg(tr ? 'Kod oluşturulacak aktif kayıt bulunamadı.' : 'No save found to encode.');
      return;
    }
    const encoded = encodeSaveCode(text);
    setCodeValue(encoded);
    setShowCodeBox(true);
    try {
      await navigator.clipboard.writeText(encoded);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2200);
      setMsg(
        tr
          ? 'Kayıt metin kodu (ZM27:) oluşturuldu ve panoya kopyalandı! Notlarınıza yapıştırıp saklayabilirsiniz.'
          : 'Save code (ZM27:) generated and copied to clipboard!'
      );
    } catch {
      setMsg(
        tr
          ? 'Kayıt metin kodu oluşturuldu; aşağıdaki kutudan kopyalayabilirsiniz.'
          : 'Save code generated below.'
      );
    }
  };

  const doImportFile = async (file: File | undefined) => {
    if (!file) return;
    let rawText = '';
    try {
      rawText = await file.text();
    } catch {
      setMsg(
        tr
          ? 'Dosya okunamadı. Dosyanın cihazda erişilebilir olduğundan emin olun.'
          : 'Could not read the selected file.'
      );
      return;
    }
    const validation = validateImportBackupPayload(rawText);
    if (!validation.valid) {
      setMsg(validation.reason);
      return;
    }
    careerStore.unlock();
    onImport(validation.parsed);
    setMsg(
      tr
        ? `JSON yedeği başarıyla yüklendi: ${file.name}`
        : `JSON backup restored: ${file.name}`
    );
  };

  const doImportTextCode = () => {
    const decoded = decodeSaveCode(codeValue);
    if (!decoded.valid) {
      setMsg(decoded.reason);
      return;
    }
    const value = careerStore.parseImport(decoded.jsonText);
    if (!value) {
      setMsg(tr ? 'Kayıt kodu çözüldü ancak kariyer yapısı doğrulanamadı.' : 'Invalid save payload.');
      return;
    }
    careerStore.unlock();
    onImport(value);
    setMsg(tr ? 'Metin kodundan kariyer başarıyla geri yüklendi!' : 'Career restored from text code!');
  };

  return (
    <section
      aria-label={tr ? 'Kayıt Güvencesi' : 'Save Backup'}
      className="relative overflow-hidden rounded-2xl border border-[#00e5ff]/55 bg-[#041224]/82 backdrop-blur-md p-4 sm:p-6 space-y-4 shadow-[0_0_28px_rgba(0,229,255,0.14)]"
    >
      {/* Top highlight hairline + subtle diagonal beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#00e5ff]/85 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-8 bottom-0 w-72 -skew-x-12 bg-gradient-to-b from-[#00e5ff]/10 via-[#00e5ff]/5 to-transparent"
      />

      <div className="relative z-10 flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-xl border border-[#00e5ff]/45 bg-[#061c33]/90 shadow-[inset_0_0_16px_rgba(0,229,255,0.22),0_0_18px_rgba(0,229,255,0.16)] flex items-center justify-center shrink-0"
        >
          <FileText className="w-5 h-5 text-[#00e5ff]" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
            {tr ? 'Kayıt Güvencesi (JSON & Metin Kodu)' : 'Save Backup (JSON & Text Code)'}
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-300/90 mt-0.5 leading-relaxed">
            {tr
              ? 'Tarayıcı önbelleği temizlense bile emeğinizin gitmemesi için tek tuşla .json dosyası veya ZM27 metin kodu alın.'
              : 'Export your career as a .json file or a copyable ZM27 text code.'}
          </p>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={doExportFile}
          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#b7ff4a] hover:bg-[#c8ff70] text-[#041008] font-display font-extrabold text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(183,255,74,0.32)] transition-all cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{tr ? 'JSON Dışa Aktar' : 'Export JSON'}</span>
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#00e5ff]/35 bg-[#06172a]/90 hover:border-[#00e5ff]/80 hover:bg-[#09213a] text-slate-100 font-display font-semibold text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-[#7dd3fc] shrink-0" />
          <span>{tr ? 'JSON Yükle' : 'Import JSON'}</span>
        </button>

        <button
          type="button"
          onClick={() => void doGenerateTextCode()}
          className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#00e5ff]/55 bg-[#07213a]/90 hover:border-[#00e5ff] hover:bg-[#0b2b4a] text-white font-display font-semibold text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(0,229,255,0.14)] transition-all cursor-pointer whitespace-nowrap"
        >
          {copiedCode ? (
            <Check className="w-4 h-4 text-[#b7ff4a] shrink-0" />
          ) : (
            <Copy className="w-4 h-4 text-[#00e5ff] shrink-0" />
          )}
          <span>{tr ? 'Metin Kodu Oluştur & Kopyala' : 'Copy Save Code'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCodeBox((v) => !v)}
          aria-expanded={showCodeBox}
          className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#00e5ff]/35 bg-[#06172a]/90 hover:border-[#00e5ff]/80 hover:bg-[#09213a] text-slate-100 font-display font-semibold text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
        >
          <FileKey2 className="w-4 h-4 text-[#7dd3fc] shrink-0" />
          <span>
            {showCodeBox ? (tr ? 'Kodu Gizle' : 'Hide Code') : tr ? 'Metin Kodu Yapıştır' : 'Paste Code'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void doCopyJsonText()}
          className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#00e5ff]/35 bg-[#06172a]/90 hover:border-[#00e5ff]/80 hover:bg-[#09213a] text-slate-100 font-display font-semibold text-xs sm:text-[13px] inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
        >
          {copiedJson ? (
            <Check className="w-4 h-4 text-[#b7ff4a] shrink-0" />
          ) : (
            <Copy className="w-4 h-4 text-[#7dd3fc] shrink-0" />
          )}
          <span>{tr ? 'JSON Metnini Kopyala' : 'Copy JSON Text'}</span>
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json,*/*"
          className="hidden"
          onChange={(e) => {
            void doImportFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      {showCodeBox && (
        <div className="relative z-10 pt-3 space-y-2.5 border-t border-[#00e5ff]/25">
          <label htmlFor="zm27-save-code-input" className="block text-xs text-slate-300">
            {tr
              ? 'Dışa aktardığınız ZM27:... kodunu saklayın veya buraya yapıştırıp "Koddan Geri Yükle" butonuna basın:'
              : 'Copy or paste your ZM27:... save code below:'}
          </label>
          <textarea
            id="zm27-save-code-input"
            rows={3}
            value={codeValue}
            onChange={(e) => setCodeValue(e.target.value)}
            placeholder="ZM27:..."
            className="w-full rounded-xl bg-[#030d19]/95 border border-[#00e5ff]/35 px-3.5 py-2.5 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#00e5ff]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={doImportTextCode}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-gradient-to-r from-[#22e8ff] to-[#00cce6] hover:from-[#53f0ff] hover:to-[#22e8ff] text-[#031320] text-xs font-display font-extrabold shadow-[0_0_16px_rgba(0,229,255,0.3)] cursor-pointer"
            >
              {tr ? 'Koddan Geri Yükle' : 'Restore From Code'}
            </button>
          </div>
        </div>
      )}

      {msg && (
        <div role="status" className="relative z-10 text-xs text-[#00e5ff] font-medium">
          {msg}
        </div>
      )}
    </section>
  );
};
