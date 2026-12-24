import { useRef, useState } from 'react';

const PLAY_URL = 'https://zephyrmanager27.ai.studio';
const APK_DOWNLOAD_URL =
  'https://github.com/KULLANICI_ADI/zephyr-manager-27/releases/latest/download/app-debug.apk';
const APK_READY = !APK_DOWNLOAD_URL.includes('KULLANICI_ADI');
const VERSION = 'v27.40.3 • Android';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

const STATS = [['18', 'aktif lig'], ['350', 'kulüp'], ['9.480+', 'oyuncu']];
const FEATURES = [
  ['2D + Canlı 3D Maç Motoru', 'Maçı FM tarzı 2D görünümde ya da canlı 3D sahnede takip et.'],
  ['Modüler Gece Stadyumu', 'Projektör ışıkları altında 3D maç atmosferi.'],
  ['Animasyonlu Modeller', 'Sahada hareket eden futbolcu ve kaleci modelleri.'],
  ['Sürükle-Bırak Taktik Sahası', 'Oyuncularını taşıyarak dizilişini kur.'],
  ['Haftalık Antrenman', 'Detaylı antrenman planıyla kadronu geliştir.'],
  ['Transfer ve Kiralık', 'Kadronu satın alma, satış ve kiralamayla şekillendir.'],
];
// Dosyalar: public/screenshots/<ad>.png
const SHOTS = [
  ['ana-menu', 'Ana menü'],
  ['stadyum', '3D stadyum'],
  ['oyuncular', '3D oyuncular'],
  ['kaleci', 'Kaleci ve kale'],
  ['surum-notlari', 'Sürüm notları'],
];

function Actions({ onPlay }: { onPlay?: () => void }) {
  return (
    <div className="zm-actions">
      <a className="zm-btn zm-play" href={PLAY_URL} {...ext}
        onClick={(e) => { if (onPlay) { e.preventDefault(); onPlay(); } }}>
        Tarayıcıda Hemen Oyna
      </a>
      <a className="zm-btn" href={APK_DOWNLOAD_URL} {...ext} aria-disabled={!APK_READY}
        onClick={(e) => { if (!APK_READY) e.preventDefault(); }}>
        Android APK İndir (Ücretsiz)
      </a>
      <small>{VERSION}{APK_READY ? '' : ' • yakında'}</small>
    </div>
  );
}

function Shot({ file, label, onOpen }: { file: string; label: string; onOpen: (src: string, label: string) => void }) {
  const [missing, setMissing] = useState(false);
  const src = `/screenshots/${file}.png`;
  return (
    <button type="button" className="zm-shot" disabled={missing} onClick={() => onOpen(src, label)}>
      {missing
        ? <span className="zm-img">Görsel yakında</span>
        : <img className="zm-img" src={src} alt={label} loading="lazy" onError={() => setMissing(true)} />}
      <b>{label}</b>
    </button>
  );
}

export default function Showcase({ onPlay }: { onPlay?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [big, setBig] = useState({ src: '', label: '' });
  const open = (src: string, label: string) => {
    setBig({ src, label });
    dialog.current?.showModal();
  };

  return (
    <div className="zm">
      <style>{CSS}</style>
      <header>
        <h1>Sıfırdan Geliştirilen Ücretsiz 3D Futbol Menajerlik Oyunu</h1>
        <p>Zephyr Manager 27’de kulübünü yönet: kadronu kur, haftayı planla, taktiğini çiz ve maçı sahada izle.</p>
        <Actions onPlay={onPlay} />
        <div className="zm-stats">
          {STATS.map(([n, t]) => <div key={t}><b>{n}</b>{t}</div>)}
        </div>
      </header>

      <section>
        <h2>Oyunda neler var?</h2>
        <div className="zm-grid">
          {FEATURES.map(([t, d]) => <article key={t} className="zm-card"><h3>{t}</h3><p>{d}</p></article>)}
        </div>
      </section>

      <section>
        <h2>Oyundan görseller</h2>
        <div className="zm-gal">
          {SHOTS.map(([f, l]) => <Shot key={f} file={f} label={l} onOpen={open} />)}
        </div>
      </section>

      <section>
        <h2>Sahaya çıkmaya hazır mısın?</h2>
        <Actions onPlay={onPlay} />
      </section>

      <footer>
        <a href="https://www.youtube.com/@zephyrmanager" {...ext}>YouTube: @zephyrmanager</a>
        <a href="https://www.tiktok.com/@zephyrgamestr" {...ext}>TikTok: @zephyrgamestr</a>
        <a href="mailto:zephyrmanager27@gmail.com" {...ext}>zephyrmanager27@gmail.com</a>
      </footer>

      <dialog ref={dialog} aria-label={big.label} onClick={() => dialog.current?.close()}>
        {big.src && <img src={big.src} alt={big.label} />}
        <button type="button" className="zm-btn">Kapat</button>
      </dialog>
    </div>
  );
}

const CSS = `
.zm{--c:#18D2F0;--n:#A3FF47;height:100vh;height:100dvh;overflow-y:auto;background:radial-gradient(circle at 80% 0,rgba(24,210,240,.18),transparent 45%),#081C33;color:#EAF6FF;font-family:system-ui,sans-serif;line-height:1.6;text-align:left}
.zm *{box-sizing:border-box}
.zm header,.zm section,.zm footer{width:min(1080px,100% - 32px);margin:0 auto;padding:44px 0}
.zm h1{font-size:clamp(2rem,6vw,3.5rem);font-weight:800;line-height:1.15;max-width:20ch;margin:0 0 16px}
.zm h2{font-size:1.7rem;font-weight:700;color:var(--c);margin:0 0 20px}
.zm h3{font-size:1.05rem;font-weight:700;color:var(--n);margin:0 0 6px}
.zm p{color:#B7CBE0;max-width:62ch;margin:0}
.zm-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:24px}
.zm .zm-btn{padding:13px 22px;border:2px solid var(--c);border-radius:10px;color:var(--c);background:transparent;font-weight:700;text-decoration:none;cursor:pointer}
.zm .zm-play{background:var(--n);border-color:var(--n);color:#081C33}
.zm .zm-btn[aria-disabled=true]{opacity:.55;cursor:default}
.zm small{border:1px solid #ffffff33;border-radius:99px;padding:3px 10px;color:#B7CBE0}
.zm-stats{display:flex;flex-wrap:wrap;gap:36px;margin-top:36px}
.zm-stats b{display:block;font-size:2.4rem;line-height:1.1;color:var(--n)}
.zm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.zm-card{padding:20px;border:1px solid #18d2f033;border-radius:14px;background:#ffffff0a}
.zm-gal{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}
.zm-shot{flex:0 0 82%;scroll-snap-align:start;padding:0;border:1px solid #18d2f033;border-radius:12px;overflow:hidden;background:#0d2745;color:inherit;cursor:zoom-in}
.zm-shot:disabled{cursor:default}
.zm-img{display:grid;place-items:center;width:100%;aspect-ratio:16/9;object-fit:contain}
.zm-shot b{display:block;padding:10px}
@media(min-width:760px){.zm-gal{display:grid;grid-template-columns:repeat(3,1fr)}}
.zm footer{display:flex;flex-wrap:wrap;gap:24px;border-top:1px solid #ffffff1f}
.zm footer a{color:var(--c)}
.zm dialog{margin:auto;padding:0;border:0;background:transparent;text-align:center}
.zm dialog::backdrop{background:#020a14e6}
.zm dialog img{display:block;max-width:92vw;max-height:80vh;margin:0 auto 12px;animation:zm-in .25s}
@keyframes zm-in{from{transform:scale(.85);opacity:0}}
@media(prefers-reduced-motion:reduce){.zm *{animation:none!important}}
`;
