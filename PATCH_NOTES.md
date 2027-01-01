# Zephyr Manager 27 — Sürüm Notları

## v27.40.10 (01.01.2027)
- Aktif kariyerden Menajer ekranı açıldığında dönüş etiketi "Kariyere Dön" olarak düzeltildi ve çoklu lig kurulum akışından ayrıldı.
- Transfer sonuç sayacı Türkçe binlik ayraçla (`9.494 oyuncu listelendi`) düzeltildi ve ortak sayı formatlayıcısına bağlandı; filtre satırı hizalaması ve "Kulüp" başlığı sadeleştirildi.
- Antrenman "Hedef Rol / Mevki" menüsündeki `GK` kodu `KL` olarak Türkçeleştirildi ve 7 günlük haftalık ızgara dengelendi.
- Ayarlar ekranındaki ses ve isim gösterim kontrollerine belirgin ok/anahtar ipuçları eklendi.
- Kadro tablosuna sütun başlıklarından artan/azalan sıralama (GÜÇ ve diğer sayısal sütunlar) eklendi.
- Gelişim Merkezi'ne mevcut eşleştirmeleri gösteren **Aktif Mentorluk** özet alanı eklendi.

---

## v27.40.9 (31.12.2026)

## 3D Maç Motoru & Animasyon Yenilemesi

- **İskelet Animasyon Düzeltmesi (`src/rig.ts` & `Match3DEngineCanvas.tsx`):**
  - Retarget edilmiş CC0 kliplerin kol ters dönmesi, zemine batma ve `Slide_Loop`/`Victory` bozulmalarına yol açtığı tespit edildi; futbolcular, kaleciler, hakem ve ısınan yedekler **anatomisi doğrulanmış yerel futbol kliplerine** (`idle`, `walk`, `jog`, `sprint`, `dribble`, `pass`, `shoot`, `tackle`, `header`, `celebrate`, `gk_*`, `footYmin = 0.09m`) geçirildi.
  - Tek seferlik aksiyonların (`shoot`, `pass`, `tackle`, `header`, `gk_dive_*`, `celebrate`) tekrarlayan çağrılarda kare 0'da donma sorunu giderildi.
  - Geçiş ağırlıkları her karede toplam `1.0` olarak normalize ediliyor (bind-pose parlaması yok).
  - Adım hızı (`timeScale`) doğrudan gerçek yer hızına ve maç hızına (`1x`/`2x`/`4x`) bağlandı (buzda kayma hissi kaldırıldı).
  - 22 oyuncu farklı adım fazlarıyla (`setPhaseOffset`) sahaya çıkar; dönüşlerde doğal vücut yatışı (`banking`), sakatlık/yorgunlukta hafif öne eğilme uygulanır.
  - Isınan yedek oyuncular koşu yönüne dönerek senkronize jog yapıyor.
- **Yayın Kalitesinde Yeni Görsel Efektler (`src/three/matchFx.ts`):**
  - Gece stadyumu **gökyüzü gradyan kubbesi** (düz siyah boşluk yerine derin gece mavisi ufuk).
  - 4 köşe projektörden inen yumuşak **hacimsel ışık huzmeleri** (`MEDIUM`/`HIGH`; `LOW` modda 60 FPS için kapalı).
  - **Hıza duyarlı top izi** (paslarda mavi, sert şutlarda altın/kehribar).
  - Kayarak müdahale ve sert dönüşlerde **çim/toprak partikülleri**; şutlarda **vuruş halkası**.
  - Gollerde **takım renkli kıvılcım/konfeti patlaması** ve **genişleyen şok dalgası halkası**.
  - Top havadayken alıcıyı gösteren **titreşimli pas hedef halkası**, nefes alan **top taşıyıcı halkası**, yüksekliğe duyarlı **top temas gölgesi** ve sert şutlarda hafif **dinamik FOV vuruşu**.
- **Testler:** `src/rig.test.ts` ve `src/three/matchFx.test.ts` eklendi.
