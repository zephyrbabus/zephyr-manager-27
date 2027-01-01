import type { ChangelogEntry } from '../engine/whatsNew';

/** Yeni sürüm çıkarken: APP_VERSION'ı artır ve yeni sürüm kaydını listenin başına ekle. */
export const APP_VERSION = '27.40.10';

const t = (tr: string, en: string) => ({ tr, en });

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '27.40.10',
    date: '01.01.2027',
    title: t(
      'Günlük QA Düzeltmeleri: Menajer Akışı, Sıralanabilir Kadro ve Arayüz İyileştirmeleri',
      'Daily QA Fixes: Manager Flow, Sortable Squad & UI Polish',
    ),
    items: [
      t(
        'Aktif kariyerden Menajer ekranı açıldığında dönüş etiketi "Kariyere Dön" olarak düzeltildi ve çoklu lig kurulum akışından ayrıldı.',
        'Changed the return label to "Back to Career" when opening Manager Studio from an active career and separated it from multi-league career setup.',
      ),
      t(
        'Transfer sonuç sayacı Türkçe binlik ayraçla (9.494 oyuncu listelendi) düzeltildi ve ortak sayı formatlayıcısına bağlandı; filtre satırı hizalaması ve "Kulüp" başlığı sadeleştirildi.',
        'Formatted the Transfer result counter with locale thousands separators via a shared helper, aligned the filter row on a single desktop line, and simplified the table header to "Club".',
      ),
      t(
        'Antrenman "Hedef Rol / Mevki" menüsündeki GK kodu KL olarak Türkçeleştirildi ve 7 günlük haftalık ızgara dengelendi.',
        'Localized the Training "Target Role" dropdown codes (GK to KL) and balanced the 7-day weekly grid layout.',
      ),
      t(
        'Ayarlar ekranındaki ses ve isim gösterim kontrollerine belirgin ok/anahtar ipuçları eklendi.',
        'Added clear toggle switch indicators to the audio and 3D player nameplate controls in Settings.',
      ),
      t(
        'Kadro tablosuna sütun başlıklarından artan/azalan sıralama (GÜÇ ve diğer sayısal sütunlar) eklendi.',
        'Added ascending/descending column sorting (GÜÇ and other numeric columns) to the Squad table.',
      ),
      t(
        'Gelişim Merkezi\'ne mevcut eşleştirmeleri gösteren Aktif Mentorluk özet alanı eklendi.',
        'Added an Active Mentoring summary section in the Development Center showing current pairs or an empty state.',
      ),
    ],
  },
  {
    version: '27.40.9',
    date: '31.12.2026',
    title: t(
      '3D Maç Motoru Yenilemesi: Akıcı İskelet Animasyonları ve Yayın Kalitesinde Efektler',
      '3D Match Engine Overhaul: Fluid Skeletal Animations & Broadcast VFX',
    ),
    items: [
      t(
        '[Animasyon Düzeltmesi] player_rig / goalkeeper_rig üzerindeki bozulma, kol ters dönmesi, zemine batma ve tek seferlik kliplerde kare-0 donma sorunu kökten giderildi; anatomisi doğrulanmış yerel futbol klipleri (idle, walk, jog, sprint, dribble, pass, shoot, tackle, header, celebrate, gk_*) ana akışa alındı.',
        '[Animation Fix] Eliminated twisted arms, ground sinking, and frame-0 restart freezes on player_rig / goalkeeper_rig; promoted anatomically verified native football clips (idle, walk, jog, sprint, dribble, pass, shoot, tackle, header, celebrate, gk_*) to the primary loop.',
      ),
      t(
        '[Akıcılık & Senkronizasyon] src/rig.ts baştan güçlendirildi: ağırlık toplamı her geçişte 1.0 olarak korunur, adım hızı oyuncu yer hızı ve maç hızıyla (1x/2x/4x) senkronize edilir, 22 oyuncunun fazları ayrıştırılır ve dönüşlerde doğal vücut yatışı (banking) uygulanır.',
        '[Fluidity & Speed Sync] Hardened src/rig.ts with strictly normalized blend weights, velocity- and match-speed-synced timeScale (1x/2x/4x), per-player stride phase offsets, and natural turn banking.',
      ),
      t(
        '[Kenar Bölgesi] Isınan yedek futbolcuların geri geri kayma sorunu düzeltildi; koşu yönüne dönerek senkronize jog animasyonu oynatıyorlar.',
        '[Touchline Fix] Fixed warming-up substitutes sliding backward; they now turn smoothly into their running direction with synced jog cycles.',
      ),
      t(
        '[Yeni Yayın Efektleri] Zero-GC matchFx.ts katmanı eklendi: gece stadyumu gökyüzü gradyanı, köşe projektör ışık huzmeleri (MEDIUM/HIGH), hıza duyarlı top izi (mavi pas / altın şut), kayarak müdahale çim tozları, takım renkli gol kıvılcım ve şok dalgası efekti, pas hedef halkası, dinamik top gölgesi ve hafif FOV vuruşu.',
        '[New Broadcast VFX] Added zero-GC matchFx.ts layer: night sky gradient dome, corner floodlight cones (MEDIUM/HIGH), speed-reactive ball trail (cyan pass / gold shot), tackle turf puffs, team-colored goal sparks & shockwave ring, pass-target ring, height-scaled ball shadow, and subtle shot FOV punch.',
      ),
    ],
  },
  {
    version: '27.40.8',
    date: '30.12.2026',
    title: t(
      'Günlük QA Düzeltmeleri: Form Kartları, Sayaç Formatı, Dil Birliği ve Arayüz Simetrisi',
      'Daily QA Fixes: Form Cards, Counter Formatting, Language Consistency & Layout Symmetry',
    ),
    items: [
      t(
        'Takım Raporu\'ndaki "En Formda 3 Oyuncu" ve "Formsuz 3 Oyuncu" kartlarının veri alanları ve etiketleri eşitlendi; henüz maç oynanmadığında veya tüm formlar eşitken bilgilendirici boş durum eklendi.',
        'Aligned data fields and labels on both Team Report form cards and added a clean empty state when no matches have been played or all forms are equal.',
      ),
      t(
        'Kılavuz ve Transfer ekranlarındaki toplam oyuncu sayısı tek kaynaktan beslenecek şekilde eşitlendi; oyuncu ve sözleşme sayaçlarına Türkçe binlik ayraç (9.494, 2.167) eklendi.',
        'Unified the Guide and Transfer total player pool count from a single source and formatted player and contract counters with locale thousands separators.',
      ),
      t(
        'Gelen Kutusu\'ndaki "Baş Gözlemci" unvanındaki İngilizce parantez kaldırıldı; Genel Bakış ve Fikstür maç kartlarındaki "V / VS" farkı "VS" olarak standartlaştırıldı.',
        'Removed the English parenthetical from the Inbox Chief Scout sender title and standardized match card separators to "VS".',
      ),
      t(
        'Aktif Ligler çubuğunda hem sol hem sağ kaydırma okunun kenar geçişi yumuşatıldı.',
        'Smoothed both left and right edge scroll fades on the Active Leagues bar.',
      ),
      t(
        'Kılavuz ekranındaki 2 sütunlu kart düzeni simetrik hale getirildi.',
        'Balanced the 2-column card layout on the Guide screen by spanning the trailing odd card across both columns.',
      ),
    ],
  },
  {
    version: '27.40.7',
    date: '27.12.2026',
    title: t(
      'Günlük QA Düzeltmeleri: Türkçe Tutarlılık, Takım Raporu Hesabı, Taktik ve Arayüz Cilası',
      'Daily QA Fixes: Turkish Consistency, Team Report Math, Tactics & UI Polish',
    ),
    items: [
      t(
        '[Hata Düzeltmesi] Takım Raporu "Kadro Ort. GÜÇ" değeri mevki grubu kartlarıyla (kaleci/savunma/orta saha/hücum) eşitlenerek 82.4 olarak düzeltildi; tüm kadro ortalaması (78.8) parantez içinde ayrıca gösteriliyor.',
        '[Bug Fix] Aligned Team Report average rating (82.4) with the four line cards, keeping the full-squad average (78.8) shown in parentheses.',
      ),
      t(
        '[Hata Düzeltmesi] Ekran ve sekme geçişlerinde (ör. Taktik → Kılavuz / Ayarlar / Takım Raporu) hem içerik alanının hem pencerenin kaydırma konumu otomatik olarak en başa (0) sıfırlanıyor.',
        '[Bug Fix] Navigation and tab switches now automatically reset both the main workspace scroll container and window scroll to top (0).',
      ),
      t(
        '[Hata Düzeltmesi] Gelen Kutusu açıldığında sağ panelde gösterilen ilk mesaj ve başka mesaja geçildiğinde önceki mesaj otomatik olarak okundu işaretleniyor.',
        '[Bug Fix] Inbox now automatically marks the initially displayed message as read on open and marks the previously active message as read when switching.',
      ),
      t(
        '[Hata Düzeltmesi] Kılavuz "07 – FULL LİSANS" bölümündeki oyuncu havuzu sayısı canlı Transfer havuzuyla eşitlenerek "9.493 oyuncu" olarak güncellendi.',
        '[Bug Fix] Updated the Guide "07 – FULL LİSANS" player pool count to match the live Transfer market (9,493 players).',
      ),
      t(
        '[Türkçeleştirme] Albüm & Başarımlar kategori etiketleri Türkçeleştirildi (Maç, Transfer, Yönetim, Zorlu), "Akademi Meyvesi" kartında "OVR" → "GÜÇ" yapıldı, 3D/2D Taktik sahası mevki rozetlerinde "CDM" → "MDO" dahil Türkçe kısaltmalar uygulandı ve Takım Raporu’nda "vs" → "—" olarak değiştirildi.',
        '[Localization] Localized achievement category badges (Maç, Transfer, Yönetim, Zorlu), changed "OVR" to "GÜÇ" on the Academy card, applied Turkish pitch abbreviations (including CDM → MDO) on 2D/3D Tactics pitches, and replaced "vs" with "—" in Team Report.',
      ),
      t(
        '[Arayüz İyileştirmesi] 2D modunda veya WebGL kullanılamadığında başlık "2D Taktik Sahası" olarak güncellendi; "SAHA İÇİ İLK 11" kartlarında GÜÇ/Uyum/Kondisyon satırındaki kırpılma giderildi; oyuncu seçim kutularına sağ boşluk eklendi.',
        '[UI Polish] Tactics heading now reads "2D Taktik Sahası" in 2D/no-WebGL mode, fixed clipped meta rows on First XI cards, and added right padding to player select dropdowns.',
      ),
      t(
        '[Arayüz İyileştirmesi] Transfer filtre satırındaki 6 sekmenin masaüstünde (1280×800) tek satıra sığması sağlandı; Genel Bakış bütçe kartı "Kalan Bütçe (Yönetim Sınırı)" yapıldı; Puan Durumu renk açıklaması yalnızca Puan Tablosu sekmesinde gösteriliyor; Takım Raporu "Hücum & Kanatlar" kırpılması yıldızları alt satıra alarak giderildi.',
        '[UI Polish] Fitted all 6 Transfer filter tabs on a single desktop row, renamed Dashboard budget card to "Kalan Bütçe (Yönetim Sınırı)", restricted standings zone legend to the Table tab, and stacked stars below "Hücum & Kanatlar" to prevent truncation.',
      ),
      t(
        '[Arayüz & Simetri] Hazır Taktik Sistemi, Diziliş ("Özel (Serbest Diziliş)") ve Albüm & Başarımlar (15. "İstikrar Abidesi" başarımıyla 3×5) ızgaraları simetrik hale getirildi; Ayarlar’da ses kaydırıcı renkleri (#b7ff4a) eşitlendi ve 3D Grafik Kalitesi yanındaki boş sütun "3D Sahada Oyuncu İsimleri" ile dolduruldu.',
        '[UI & Symmetry] Balanced Tactical Presets, Formations ("Özel (Serbest Diziliş)"), and Achievements (15th "İstikrar Abidesi" achievement for a 3×5 grid); unified Settings slider accents (#b7ff4a) and filled the empty column beside 3D Graphics Quality.',
      ),
      t(
        '[Yeni Özellik] Gol Krallığı sekmesine Gol / Asist / G+A / GÜÇ sıralama butonları, G+A sütunu ve Türkçe mevki kısaltmaları eklendi.',
        '[New Feature] Added Goals / Assists / G+A / GÜÇ sorting buttons, a G+A column, and Turkish role codes to the Top Scorers tab.',
      ),
      t(
        '[Yeni Özellik] Takım Raporu ekranına "En Formda 3 Oyuncu" ve "Formsuz 3 Oyuncu" özet kartları eklendi; Gelen Kutusu "Tümünü Okundu İşaretle" butonu doğrulandı.',
        '[New Feature] Added "Top 3 In-Form" and "Out-of-Form 3" player cards to Team Report and verified Inbox "Mark All Read".',
      ),
    ],
  },
  {
    version: '27.40.6',
    date: '27.12.2026',
    title: t(
      'CC0 3D Animasyon Kütüphanesi (26 Klip), Gerçek Stadyum Sesleri ve PBR Çim Detayı',
      'CC0 3D Animation Library (26 Clips), Real Stadium Audio & PBR Turf Detail',
    ),
    items: [
      t(
        '[3D Animasyon] Quaternius UAL (21 klip) ve Mesh2Motion (5 ek klip: zafer yumruğu, iki kol sevinç, alkış, sakat yürüyüş ve yorgun duruş) CC0 1.0 hareket kütüphaneleri eklendi ve player_rig / goalkeeper_rig iskeletine retarget edildi.',
        '[3D Animation] Added Quaternius UAL (21 clips) and Mesh2Motion (5 extra clips: victory fist pump, two-arm cheer, clapping, injured walk, tired hunched) CC0 1.0 motion libraries, retargeted to player_rig / goalkeeper_rig.',
      ),
      t(
        '[Gerçek Maç Sesleri] Freesound CC0 lisanslı 10 gerçek stadyum ve maç ses kaydı (tribün atmosferi, gol uğultusu, tezahürat, hayıflanma, direk/kaçan fırsat tepkisi, alkış, uzun/kısa düdük ve 2 şut/pas sesi) çevrimdışı Web Audio yedeğiyle entegre edildi.',
        '[Real Match Audio] Integrated 10 Freesound CC0 stadium & match recordings (crowd ambience, goal roar, cheer, groan, ooh, applause, long/short whistle, and dual kick samples) with automatic Web Audio synth fallback.',
      ),
      t(
        '[Görsel & Çim] ambientCG Grass005 CC0 PBR normal ve pürüzlülük (roughness) dokuları 3D maç sahasına mikro çim detayı olarak eklendi; stadyum yüklenişi engellenmeden paralel olarak uygulanıyor.',
        '[Visuals & Turf] Layered ambientCG Grass005 CC0 PBR normal and roughness maps onto the 3D match pitch for blade-level micro-detail without blocking stadium mounting.',
      ),
      t(
        '[Kararlılık & RNG] SplashAndMenu parçacık animasyonundaki 7 rastgele sayı çağrısı deterministik createRng() ile değiştirildi; tüm test paketi %100 yeşile döndü.',
        '[Stability & RNG] Replaced all 7 unseeded random calls in SplashAndMenu particles with deterministic createRng(), bringing the full test suite to 100% passing.',
      ),
    ],
  },
  {
    version: '27.40.5',
    date: '26.12.2026',
    title: t(
      'QA Cila Düzeltmeleri: Türkçe Tutarlılık, Personel Filtreleri ve Bütçe Etiketleri',
      'QA Polish: Turkish Consistency, Staff Filter Alignment & Budget Labels',
    ),
    items: [
      t(
        '[Türkçeleştirme] Genel Bakış ("Takımın Yıldızları"), Avrupa kupası ve Kadro antrenman odağı ekranlarında kalan "Hardcore" ifadeleri "Zorlu" olarak eşitlendi.',
        '[Localization] Unified remaining user-facing Turkish "Hardcore" labels to "Zorlu" across Dashboard, European Cup, and Squad Training screens.',
      ),
      t(
        '[Personel Filtreleri] Kulüp Çalışanları kategori filtre satırının iç boşluk ve aralıkları dengelenerek masaüstünde "Altyapı Direktörü (8)" dahil tüm butonların tek satıra sığması, mobilde ise düzenli sarılması sağlandı.',
        '[Staff Filters] Tightened staff category filter padding and gaps so all buttons fit cleanly on a single desktop row while wrapping neatly on mobile.',
      ),
      t(
        '[Bütçe Etiketi] Kulüp Çalışanları ve Transfer ekranlarındaki bütçe etiketi Finans ekranıyla uyumlu olacak şekilde "Kalan Bütçe (Yönetim Sınırı)" (dar ekranda kompakt "Kalan Bütçe" + tooltip) olarak güncellendi.',
        '[Budget Label] Aligned Staff and Transfers budget labels with Finance ("Kalan Bütçe (Yönetim Sınırı)" with compact mobile label and tooltip).',
      ),
    ],
  },
  {
    version: '27.40.4',
    date: '25.12.2026',
    title: t(
      'QA Düzeltmeleri, Personel Havuzu, Türkçe Tutarlılık ve Android Tam Ekran',
      'QA Fixes, Staff Market Pool, Turkish Consistency & Android Immersive Fullscreen',
    ),
    items: [
      t(
        '[Personel] "Kaleci Antrenörü" (6 aday) ve "Kulüp Doktoru" (6 aday) kategorilerine gerçekçi imza havuzu eklendi; 3 sütunlu çalışan ızgarasındaki boş hücre açık pozisyon kısayol kartıyla dengelendi.',
        '[Staff] Added realistic hiring pools for Goalkeeper Coach (6) and Club Doctor (6) and balanced the 3-column staff grid with vacant-role shortcut cards.',
      ),
      t(
        '[Veri & Havuz] Kvaratskhelia uyruğu "Gürcistan" (GEO) olarak düzeltildi; Oyuncu Arama ve Transfer ekranları birebir aynı küresel havuza (serbest oyuncular dahil) bağlanarak 16 oyunculuk sayı farkı giderildi.',
        '[Data & Pool] Fixed Kvaratskhelia nationality to Georgia (GEO) and unified Scouting and Transfers onto the exact same global pool (removing the 16-player count gap).',
      ),
      t(
        '[Arayüz & Filtreler] Oyuncu Arama filtre satırı esnek (`flex-wrap`) düzene alınarak "GÜÇ 72+" / "Yaş: Tümü" kesilmeleri giderildi; Fikstür "Aktif Ligler" ok kenarlarına yumuşak gradient fade eklendi.',
        '[UI & Filters] Switched Scouting filters to responsive flex-wrap to eliminate label clipping and added soft edge gradient fades beside Fixtures scroll arrows.',
      ),
      t(
        '[Türkçeleştirme & Finans] `RM/LM` (`SĞO/SLO`), `Altyapı Direktörü`, `Zorlu modda`, `GÜÇ`, `Belçika Pro League`, tam ülke adları (`Türkiye`), `0 Gol · 0 Asist`, POT açıklamaları, `Kalan Bütçe (Yönetim Sınırı)` ve yıllık gelir/gider projeksiyon özeti eklendi.',
        '[Localization & Finance] Standardized RM/LM (SĞO/SLO), Youth Director, Zorlu mode, GÜÇ, Belçika Pro League, full country names, POT tooltips, Remaining Budget label, and an annual income/expense forecast summary.',
      ),
      t(
        '[Android APK Tam Ekran] `viewport-fit=cover`, safe-area/100dvh düzeni, `@capacitor/status-bar` güvenli gizleme ve GitHub Actions `MainActivity`/`styles.xml` Immersive Sticky Fullscreen + çentik (`shortEdges`) desteği eklendi.',
        '[Android Fullscreen] Added viewport-fit=cover, safe-area/100dvh layout, safe @capacitor/status-bar hiding, and CI-applied Immersive Sticky Fullscreen + display cutout support.',
      ),
    ],
  },
  {
    version: '27.40.3',
    date: '24.12.2026',
    title: t(
      'Uyruk Eşlemeleri, Türkçe Mevki/GÜÇ Etiketleri, Transfer Dengesi ve Fikstür Kaydırma',
      'Nationality Mapping, Turkish Role/Rating Labels, Market Balance & Fixture Scrolling',
    ),
    items: [
      t(
        '[Veri] Eksik (-) uyruğu bulunan 7 Galatasaray oyuncusunun uyrukları genel haritaya eklendi: Jankat Yılmaz (Türkiye), Wilfried Singo (Fildişi Sahili), Lesley Ugochukwu (Fransa), İlkay Gündoğan (Almanya), Renato Nhaga (Gine-Bissau), Leroy Sané (Almanya) ve Deniz Gül (Türkiye).',
        '[Data] Added missing nationalities for 7 Galatasaray players to the global nationality map.',
      ),
      t(
        '[Arayüz] Oyuncu satırlarındaki `0G 0A` gol/asist rozetlerine dinamik tooltip ve erişilebilir `aria-label` açıklaması ("X Gol, Y Asist") eklendi.',
        '[UI] Added dynamic tooltips and aria-labels ("X Goals, Y Assists") to compact goal/assist badges.',
      ),
      t(
        '[Türkçeleştirme] Arayüzde OVR etiketleri GÜÇ (Min GÜÇ, En Yüksek GÜÇ), mevki kodları ise Türkçe kısaltmalarla (KL, STP, SLB, SĞB, ÖLB, MO, OOS, SLK, SĞK, SNT) gösteriliyor.',
        '[Localization] Displayed GÜÇ instead of OVR and Turkish role abbreviations across UI screens without altering internal data.',
      ),
      t(
        '[Denge] Yüksek potansiyelli/as genç yıldızlar (Pau Cubarsí, Dean Huijsen, Johan Manzambi, Antonio Nusa, Endrick, Matias Fernandez-Pardo, Josh King) otomatik Kiralık Listesinden çıkarıldı; yıldız oyunculara (Lamine Yamal, Michael Olise vb.) başlangıçta en az 2–4 yıl sözleşme tanımlandı.',
        '[Balance] Excluded high-potential young stars from automatic loan listing and guaranteed 2–4 year starting contracts for star players.',
      ),
      t(
        '[Yeni] Fikstür "Aktif Ligler" yatay sekme satırına tıklanabilir sol/sağ (`<` / `>`) kaydırma okları eklendi; dokunmatik kaydırma korundu.',
        '[New] Added clickable left/right scroll arrows to the Fixtures "Active Leagues" tab strip while preserving touch scrolling.',
      ),
    ],
  },
  {
    version: '27.40.2',
    date: '23.12.2026',
    title: t(
      'Temiz 2026-27 Lig JSON Senkronizasyonu ve Mükerrer Oyuncu Temizliği',
      'Clean 2026-27 League JSON Sync & Duplicate Player Cleanup',
    ),
    items: [
      t(
        '[Veri] Trendyol Süper Lig (18 kulüp / 488 oyuncu) temiz kaynak JSON ile birebir senkronize edildi: Konyaspor 27 oyuncu (Blaz Kramer yok), Galatasaray Rafael Leão & Aleksey Batrakov ve Trabzonspor Mohamed Salah korundu.',
        '[Data] Synced Trendyol Süper Lig (18 clubs / 488 players) verbatim with clean source JSON: Konyaspor 27 players (no Blaz Kramer), kept Galatasaray Rafael Leão & Aleksey Batrakov and Trabzonspor Mohamed Salah.',
      ),
      t(
        '[Veri] La Liga (20 kulüp / 572 oyuncu): Deportivo Alavés\'teki 21 yaş CB Álvaro García kaldırıldı (Alavés 34); Rayo Vallecano\'daki 34 yaş LW Álvaro García korundu.',
        '[Data] La Liga (20 clubs / 572 players): removed Deportivo Alavés 21yo CB Álvaro García (Alavés 34); kept Rayo Vallecano 34yo LW Álvaro García.',
      ),
      t(
        '[Veri] MLS (30 kulüp / 836 oyuncu) Seattle Sounders Danny Musovski mükerreri ve Saudi Pro League (18 kulüp / 700 oyuncu) 7 aynı-kulüp mükerreri temizlendi.',
        '[Data] Removed Seattle Sounders Danny Musovski duplicate in MLS (30 clubs / 836 players) and 7 same-club duplicates in Saudi Pro League (18 clubs / 700 players).',
      ),
      t(
        '[Veri] turkiye_2026_27_superlig_ve_1lig.json (38 kulüp / 1.078 oyuncu; İstanbulspor 38, Gençlerbirliği hocası Çağdaş Atan) güncel dosyalarla doğrulandı; diğer 13 lig ve tff_3lig_grup2 (18 kulüp / 53 oyuncu) değiştirilmedi.',
        '[Data] Verified turkiye_2026_27_superlig_ve_1lig.json (38 clubs / 1,078 players; İstanbulspor 38, Gençlerbirliği coach Çağdaş Atan); left the other 13 leagues and tff_3lig_grup2 (18 clubs / 53 players) untouched.',
      ),
    ],
  },
  {
    version: '27.40.1',
    date: '23.12.2026',
    title: t(
      '1280px Arayüz Düzeltmeleri, Transfer Dengesi ve Veri Temizliği',
      '1280px Layout Fixes, Transfer Balance & Data Cleanup',
    ),
    items: [
      t(
        '[Düzeltme] 1280px masaüstü çözünürlüğünde üst bar taşması ve sol menü boşlukları düzeltildi; hiçbir ikon veya metin kırpılmıyor.',
        '[Fix] Resolved topbar right-edge overflow and sidebar spacing at 1280px desktop so no icons or headings clip.',
      ),
      t(
        '[Denge] Transfer piyasasında satılık oranı gerçekçi %5–%15 bandına çekildi (yıldız oyuncular otomatik listelenmez) ve "Tümü" filtresindeki 40+ yaş sayaç uyuşmazlığı giderildi.',
        '[Balance] Rebalanced transfer-listed ratio to a realistic 5–15% (excluding stars unless explicitly listed) and fixed the age 40+ filter count mismatch.',
      ),
      t(
        '[Veri] Tüm oyuncu, kulüp ve kadro verileri v27.40 kaynak JSON dosyalarıyla birebir korunacak şekilde geri alındı.',
        '[Data] Preserved all player, club, and squad datasets verbatim from the v27.40 source JSON files.',
      ),
      t(
        '[Yeni] Sol menüye doğrudan "Fikstür" kısayolu eklendi; boş kayıt çıkış butonu "Açılış Ekranına Dön" olarak güncellendi.',
        '[New] Added direct "Fixtures" shortcut in the left sidebar and updated empty-save exit button copy.',
      ),
      t(
        '[İyileştirme] Kaleciler için varsayılan antrenman odağı Kalecilik yapıldı; Türkçe terminoloji (KL/DEF/ORT/FOR, Taktisyen, Gözlemci, %XX), haftalık idman kartları, taktik preset butonları ve fikstür kartı kırpılmaları düzeltildi.',
        '[Improvement] Defaulted goalkeeper training focus to Goalkeeping; standardized Turkish labels (KL/DEF/ORT/FOR, Taktisyen, %XX) and fixed training, tactics, and fixture card truncation.',
      ),
    ],
  },
  {
    version: '27.40',
    date: '22.12.2026',
    title: t(
      '3D GLB Oyuncu/Kaleci Rig ve Modüler Stadyum Entegrasyonu',
      '3D GLB Player/Goalkeeper Rig & Modular Stadium Integration',
    ),
    items: [
      t(
        '[Yeni] 3D maç motoruna yeni animasyonlu futbolcu (player_rig.glb) ve kaleci (goalkeeper_rig.glb) modelleri eklendi.',
        '[New] Added new animated outfield player (player_rig.glb) and goalkeeper (goalkeeper_rig.glb) models to the 3D match engine.',
      ),
      t(
        '[Yeni] Modüler gece stadyumu (stadium_modular.glb), FIFA ölçülerinde kale/file (goal_net.glb) ve saha kenarı ekipmanları (pitch_props.glb) sahneye entegre edildi.',
        '[New] Integrated the modular night stadium (stadium_modular.glb), FIFA-regulation goal/net (goal_net.glb), and pitch-side props (pitch_props.glb) into the scene.',
      ),
      t(
        '[İyileştirme] Kulüp forma, şort ve çorap renkleri çalışma zamanında (rig.ts) yeni 3D modellere dinamik olarak uygulanıyor.',
        '[Improvement] Club jersey, shorts, and socks colors are dynamically applied at runtime (rig.ts) to the new 3D models.',
      ),
      t(
        '[İyileştirme] Koşu, dripling, pas, şut ve kaleci kurtarış animasyonları maç motoru durumlarıyla eşleştirildi.',
        '[Improvement] Running, dribbling, passing, shooting, and goalkeeper save animations are now mapped directly to match engine states.',
      ),
    ],
  },
  {
    version: '27.39',
    date: '22.12.2026',
    title: t(
      'Oyuncu Detay Kartı Responsive Düzen, Türkçe Antrenman Odağı ve Transfer/Kiralık Panelleri',
      'Player Detail Modal Responsive Layout, Turkish Training Focus & Inline Transfer/Loan Panels',
    ),
    items: [
      t(
        '[Modal Düzeni] Oyuncu detay kartı sabit üst başlık (ad, forma no, mevki, yaş, OVR/POT, moral, gelişim ve kapatma butonu) ve ince koyu temalı özel kaydırmalı gövdeyle 1280×720 dahil tüm yatay tablet ve kısa ekranlarda taşmadan çalışacak şekilde güncellendi.',
        '[Modal Layout] Updated player detail card with fixed header and slim dark custom-scrollbar body so nothing clips on landscape tablets or short screens (including 1280×720).',
      ),
      t(
        '[Türkçe Antrenman Odağı] Dengeli, Fiziksel, Hücum, Savunma ve Toparlanma butonları Türkçeleştirildi; kalecilere özel Kalecilik odağı ile gelişim hızı, yorgunluk ve sakatlık riski (%XX) bilgi satırı eklendi.',
        '[Training Focus] Localized Balanced, Physical, Attack, Defense, and Recovery focuses; added dedicated Goalkeeping focus for GKs plus weekly growth, fatigue, and injury risk percentages.',
      ),
      t(
        '[Transfer & Kiralık Panelleri] Kadro statüsü butonları dengeli 5\'li satır düzenine alındı; Transfer Listesine Koy ve Kiralık Listesine Koy seçildiğinde modal içi detaylı ayar panelleri (bonservis kaydırıcı, fiyat tipi, takas, süre, maaş payı, satın alma maddesi, oyun süresi) açılıyor.',
        '[Transfer & Loan Panels] Balanced the 5 status buttons into a single desktop row and added inline expandable Transfer List and Loan List configuration panels directly inside the player modal.',
      ),
      t(
        '[Statü Etkileri] Satılamaz İlan Et (+4 moral, teklif akışı kısıtlama) ve Kadro Dışı Bırak (-12 moral, indirimli ilgi) seçimleri oyuncu moralini ve piyasa davranışını gerçek zamanlı etkileyip kalıcı olarak kaydediliyor.',
        '[Status Effects] Not For Sale (+4 morale, suppressed bids) and Freeze Out (-12 morale, cut-price interest) now genuinely impact morale and market behavior and persist in saves.',
      ),
      t(
        '[2D Maç HUD] 0\'-90\' zaman çizelgesi üst skor barının altına sabitlendi ve alt panel gizleme butonuyla çakışan yinelenen yazı kaldırıldı; akıllı isim etiketlerine çakışma önleme eklendi.',
        '[2D Match HUD] Anchored the 0\'-90\' timeline under the scoreboard, removed duplicate bottom canvas readout behind the HUD toggle, and added smart label collision avoidance.',
      ),
    ],
  },
  {
    version: '27.38',
    date: '22.12.2026',
    title: t(
      'FM27 2D Maç Motoru, Detaylı Antrenman, Transfer/Kiralık Listesi ve QA Düzeltmeleri',
      'FM27 2D Match Engine, Detailed Training, Transfer/Loan Listings & QA Fixes',
    ),
    items: [
      t(
        '[Kritik Düzeltme] Kulüp Seçimi ekranında lig değiştirip Esc ile Ana Menüye dönüldüğünde DEVAM ET kartının kaybolması sorunu giderildi.',
        '[Critical Fix] Fixed the active career CONTINUE card disappearing after switching leagues in Club Select and pressing Esc.',
      ),
      t(
        '[2D Maç Motoru] Tepeden bakış 2D görünümü yenilendi: yumuşak hareket interpolasyonu, kulüp renkli tokenlarda okunaklı forma numarası, gölge, hakem/yan hakem tokenları, top izi, yalnızca aktif oyuncular için akıllı isim etiketi.',
        '[2D Match Engine] Upgraded top-down 2D view with smooth interpolation, club-colored shirt-number tokens, shadows, officials, ball trail, and smart key-player labels.',
      ),
      t(
        '[Maç HUD] Olay bannerı küçültülerek köşeye taşındı; alt kısma canlı topa sahip olma/momentum çubuğu, tek satır spiker şeridi ve üst kısma 0\'-90\' önemli an noktaları eklendi.',
        '[Match HUD] Shrunk and moved event banners to the corner; added live possession/momentum bar, single-line commentary strip, and 0\'-90\' timeline dots.',
      ),
      t(
        '[Taktik İsimleri] 3D/2D taktik sahasında kırpılan futbolcu isimleri düzeltildi; oyuncu isim/soyadı ana etiket, mevki küçük ikincil rozet olarak gösteriliyor.',
        '[Tactics Pitch] Fixed truncated player names on the 3D/2D tactics pitch; full name/surname is now primary with compact role tag.',
      ),
      t(
        '[Antrenman] Pazartesi-Pazar 7 günlük program blokları, yoğunluk/sakatlık riski dengesi, bireysel rol/özellik/zayıf ayak odağı ve 4-12 haftalık gelişim trend okları eklendi.',
        '[Training] Added Mon-Sun 7-day schedule blocks, intensity/injury risk balance, individual role/attribute/weak-foot focus, and 4-12 week trend arrows.',
      ),
      t(
        '[Transfer & Kiralık] Tüm 18 ligi tarayan genişletilmiş pazar havuzu, Sözleşmesi Bitecekler sekmesi, detaylı Transfer/Kiralık Listesine Koy pencereleri (satış payı, bonuslar, maaş paylaşımı, opsiyon) ve Kadro Dışı/Satılamaz statüleri eklendi.',
        '[Transfers & Loans] Expanded market across all 18 leagues with Expiring Contracts tab, detailed Transfer/Loan Listing modals (sell-on, bonuses, wage share, buy option), and Frozen/Not For Sale statuses.',
      ),
      t(
        '[Veri & Arayüz] Gerçekçi olmayan kulüp-oyuncu eşleştirmeleri ve Trabzonspor Mohamed Salah kaydı temizlendi; üst bar kulüp adı kırpılması, boş kayıt çıkış uyarısı, ayarlar varsayılana sıfırlama, Türkçe %XX biçimi ve erişilebilirlik iyileştirildi.',
        '[Data & UI] Cleaned unrealistic player-club assignments and removed Mohamed Salah from Trabzonspor; fixed top-bar club truncation, empty-save exit text, settings reset, Turkish %XX formatting, and accessibility.',
      ),
    ],
  },
  {
    version: '27.37',
    date: '20.12.2026',
    title: t(
      '3D Maç Motoru Akıcılık ve Performans İyileştirmesi',
      '3D Match Engine Fluidity & Performance Update',
    ),
    items: [
      t(
        '[Düzeltme] 3D maç motorunda top kontrolü sonrası dripling ve şut öncesinde yaşanan duraksama (stop-and-go) sorunu giderildi.',
        '[Fix] Resolved the stop-and-go hesitation during post-control dribbling and pre-shot sequences in the 3D match engine.',
      ),
      t(
        '[İyileştirme] Oyuncu hız/ivmelenme geçişleri ve top sürme senkronizasyonu yumuşatılarak şut hazırlığı daha akıcı hale getirildi.',
        '[Improvement] Smoothed player velocity/acceleration transitions and dribble-ball synchronization for more fluid shot preparation.',
      ),
      t(
        '[Performans] Maç içi olay bildirimleri (değişiklik, kart vb.) sırasında oluşan mikro takılmalar azaltıldı.',
        '[Performance] Reduced micro-stutters triggered during in-match event banners (substitutions, cards, etc.).',
      ),
    ],
  },
  {
    version: '27.36',
    title: t(
      '18 LİGİN VERİLERİ YENİLENDİ – 2026/27 SEZONU',
      'ALL 18 LEAGUES UPDATED – 2026/27 SEASON',
    ),
    items: [
      t(
        'Oyundaki tüm 18 lig 2026/27 sezonu verileriyle güncellendi.',
        'All 18 leagues in the game are now updated with 2026/27 season data.',
      ),
      t(
        'La Liga (20 kulüp / 573 oyuncu), Serie A (20 / 571), Bundesliga (18 / 500), Ligue 1 (18 / 527), MLS (30 / 837) ve Saudi Pro League (18 / 707) veri tabanına eklendi.',
        'Added La Liga (20 clubs / 573 players), Serie A (20 / 571), Bundesliga (18 / 500), Ligue 1 (18 / 527), MLS (30 / 837), and Saudi Pro League (18 / 707).',
      ),
      t(
        'Türkiye ligleri ve önceki Avrupa ligleri korundu (toplam 350 kulüp).',
        'All Turkish leagues and previously integrated European leagues are preserved (350 clubs total).',
      ),
      t(
        'Eksik oyuncu bilgileri (forma numarası, mevki, yaş, piyasa değeri) deterministik olarak tamamlandı; sıfır null/NaN/€0 garantilendi.',
        'Missing player fields (shirt number, position, age, market value) were deterministically filled with zero null/NaN/€0 values.',
      ),
      t(
        'Geçici teknik direktörler (MLS: 6, Suudi Arabistan: 1) "Geçici" etiketiyle doğru şekilde tanımlandı.',
        'Interim/caretaker coaches (MLS: 6, Saudi Pro League: 1) are cleanly tagged with the "Interim" badge.',
      ),
      t(
        'Kulüp ve oyuncu ID bütünlüğü, lisans yapısı (ZEPHYR-FULL) ve mevcut kariyer kayıtları korundu.',
        'Club and player ID integrity, licensing (ZEPHYR-FULL), and existing career saves remain preserved.',
      ),
    ],
  },
  {
    version: '27.35',
    title: t(
      'Akıllı Duran Toplar, 3D Animasyon Düzeltmeleri & Yenilenen Arayüz',
      'Smart Set Pieces, 3D Animation Fixes & Refined Interface',
    ),
    items: [
      t(
        'Akıllı Duran Top & Kaptan Seçimi: Penaltıcı artık kaleciye, kornerler stoperlere düşmüyor; şut, pas ve mevki uyumuna göre otomatik atama ve "Otomatik En İyi Görevliler" butonu eklendi.',
        'Smart Set-Piece & Captain Picker: Goalkeepers are no longer defaulted to penalties or centre-backs to corners; automatic role-aware assignment and a one-click "Auto-Assign Best Takers" button were added.',
      ),
      t(
        '3\'lü/5\'li Savunma & İki Ayrı En İyi 11 Seçeneği: 3-5-2 ve benzeri dizilişlerde doğru LWB/RWB/LM/RM etiketleri kullanılıyor; "Mevcut Dizilişte En İyi 11" seçili dizilişi korurken "En İyi Taktik & 11 (⭐)" en güçlü şablonu kurar.',
        'Back-3/5 Roles & Dual Best XI Options: 3-5-2 and similar formations use proper LWB/RWB/LM/RM labels and natural realignment; "Best XI in Current Formation" keeps your shape while "Best Tactics & XI (⭐)" picks the strongest overall setup.',
      ),
      t(
        '3D Gol Tekrarı & Oyuncu Kariyeri Maç Düzeltmeleri: 3D gol tekrarı iskelet pozları düzeltildi, oyuncu kariyeri canlı kilit anları ve yedekten oyuna girme bağlantıları aktif edildi, 3D taktik kamerası iki kale ve kaleciyi ilk kareden gösterecek şekilde ayarlandı.',
        '3D Goal Replay & Player Career Fixes: Fixed articulated pose mapping in 3D goal replays, restored Player Career key moments and bench sub-ins inside live matches, and widened the default 3D tactics camera to frame both goals and the GK from frame one.',
      ),
      t(
        'Akıllı Yedek Önerisi & Sayaç Düzeltmesi: Canlı değişiklik önerisi artık uyumlu yan mevkilerdeki daha yüksek reytingli oyuncuları değerlendirir; değişiklik sonrası yedek kulübesindeki hatalı "kadro dışı" sayacı düzeltildi.',
        'Smarter Sub Suggestions & Bench Counter Fix: In-match substitution advice now evaluates higher-rated compatible roles across nearby positions, and the erroneous post-sub "out of squad" counter was fixed.',
      ),
      t(
        'Arayüz, Türkçe Yerelleştirme & Kararlılık: Tek satırlı üst bilgi çubuğu, tüm öğeleri (Ayarlar dahil) sığdıran sol menü, Türkçe mentalite/tempo etiketleri, çakışmayan ince çerez şeridi ve sıfır tip hatası sağlandı.',
        'UI Polish, Localization & Stability: Introduced a single-row desktop header, tighter sidebar fitting all items without clipping, localized mentality/tempo labels, a non-overlapping compact consent bar, and clean TypeScript validation.',
      ),
    ],
  },
];
