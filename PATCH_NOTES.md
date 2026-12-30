## v27.40.8 (30.12.2026)

- Takım Raporu'ndaki "En Formda 3 Oyuncu" ve "Formsuz 3 Oyuncu" kartlarının veri alanları ve etiketleri eşitlendi; henüz maç oynanmadığında veya tüm formlar eşitken bilgilendirici boş durum eklendi.
- Kılavuz ve Transfer ekranlarındaki toplam oyuncu sayısı tek kaynaktan beslenecek şekilde eşitlendi; oyuncu ve sözleşme sayaçlarına Türkçe binlik ayraç (`9.494`, `2.167`) eklendi.
- Gelen Kutusu'ndaki "Baş Gözlemci" unvanındaki İngilizce parantez kaldırıldı; Genel Bakış ve Fikstür maç kartlarındaki "V / VS" farkı "VS" olarak standartlaştırıldı.
- Aktif Ligler çubuğunda hem sol hem sağ kaydırma okunun kenar geçişi yumuşatıldı.
- Kılavuz ekranındaki 2 sütunlu kart düzeni simetrik hale getirildi.

---

# Zephyr Manager 27 — Sürüm Notları (v27.40.7)

**Tarih:** 27.12.2026

## Hata Düzeltmeleri

- **Takım Raporu Ortalama Hesabı:** "Kadro Ort. GÜÇ" değeri mevki grubu kartlarıyla (kaleci, savunma, orta saha, hücum) uyumlu olacak şekilde `82.4` olarak düzeltildi; tüm kadro ortalaması (`78.8`) parantez içinde ayrıca gösteriliyor.
- **Sayfa Geçişlerinde Scroll Sıfırlama:** Ekran veya sekme değiştirildiğinde (ör. 3D/2D Taktik → Kılavuz / Ayarlar / Takım Raporu) hem içerik alanı hem pencere otomatik olarak en başa (`0`) kaydırılıyor.
- **Gelen Kutusu Okundu Takibi:** Gelen Kutusu açıldığında sağ panelde gösterilen ilk mesaj ve başka bir mesaja geçildiğinde önceki açık mesaj otomatik olarak okundu işaretleniyor.
- **Kılavuz Oyuncu Havuzu Sayısı:** Kılavuz "07 – FULL LİSANS" bölümündeki sayı canlı Transfer havuzuyla eşitlenerek **9.493 oyuncu** olarak güncellendi.
- **Türkçe Dil Tutarlılığı:** Albüm & Başarımlar kategori etiketleri (`Maç`, `Transfer`, `Yönetim`, `Zorlu`) Türkçeleştirildi, "Akademi Meyvesi" kartında `OVR` → `GÜÇ` yapıldı, Taktik sahası mevki rozetlerinde Türkçe kısaltmalar (`CDM` → `MDO` dahil) kullanıldı ve Takım Raporu’nda `vs` yerine `—` gösterildi.

## Arayüz İyileştirmeleri

- **3D/2D Taktik Ekranı:** 2D modunda veya WebGL kullanılamadığında başlık **"2D Taktik Sahası"** olarak değişiyor; "SAHA İÇİ İLK 11" kartlarındaki `GÜÇ · Uyum · Kond.` satır kırpılması giderildi ve oyuncu seçim kutularının sağ boşluğu genişletildi.
- **Transfer Filtre Satırı:** Masaüstünde (`1280×800`) **"Kadromdan Sat / Kirala"** dahil 6 sekmenin tamamı tek satıra sığdırıldı.
- **Genel Bakış Bütçe Etiketi:** Sol bütçe kartı **"Kalan Bütçe (Yönetim Sınırı)"** olarak güncellendi.
- **Puan Durumu:** Avrupa / küme düşme bölgesi renk açıklaması yalnızca **Puan Tablosu** sekmesinde gösteriliyor.
- **Takım Raporu Kart Başlıkları:** Yıldız puanları başlık altına taşınarak **"Hücum & Kanatlar"** yazısının kırpılması veya taşması önlendi.
- **Izgara Simetrisi & Ayarlar:** Hazır Taktik Sistemi son kartı 2 sütuna, Diziliş'teki **"Özel (Serbest Diziliş)"** tam satıra yayıldı; Ayarlar'da ses kaydırıcı renkleri (`#b7ff4a`) eşitlendi ve "3D Grafik Kalitesi" yanındaki boş sütun **"3D Sahada Oyuncu İsimleri"** ayarıyla dolduruldu.

## Eklenen Özellikler

- **Gol Krallığı Sıralama & G+A:** Gol Krallığı sekmesine **Gol / Asist / G+A / GÜÇ** sıralama butonları, **G+A** sütunu ve Türkçe mevki kısaltmaları eklendi.
- **Takım Raporu Form Kartları:** **"En Formda 3 Oyuncu"** ve **"Formsuz 3 Oyuncu"** özet kartları eklendi.
- **Albüm & Başarımlar 15. Başarım:** `3×5` simetrik ızgara için Zorlu kategorisinde **"İstikrar Abidesi"** (20 galibiyet) başarımı eklendi.
- **Gelen Kutusu:** **"Tümünü Okundu İşaretle"** butonu doğrulandı.

---

# Zephyr Manager 27 — Önceki Sürüm (v27.40.6)

**Tarih:** 27.12.2026

## Yenilikler & İyileştirmeler

- **CC0 3D Animasyon Kütüphanesi (26 Klip):**
  - **Quaternius Universal Animation Library 1 & 2** (21 klip: `idle`, `walk`, `jog`, `sprint`, `slide`, `jump`, `dance`, `yes`, `throw`, `hit_chest`, `hit_knockback`, `roll`, `lay_to_idle`, `fold_arms`, `crouch` vb.)
  - **Mesh2Motion CC0** (5 ek klip: `victory-fist-pump`, `cheer-two-arms`, `clapping`, `walk-injured`, `tired-hunched`)
  - Dünya uzayı kuaterniyon retargeting ile mevcut `player_rig.glb` ve `goalkeeper_rig.glb` modellerine uygulandı; kulüp forma/şort/çorap renkleri ve eski klipler yedek olarak korundu.
- **Gerçek CC0 Stadyum ve Maç Sesleri (10 Kayıt):**
  - Freesound CC0 lisanslı tribün atmosferi, gol uğultusu, tezahürat, hayıflanma, direk/kaçan pozisyon tepkisi (`ooh`), alkış, uzun/kısa hakem düdüğü ve 2 top vuruş sesi eklendi. Çevrimdışı veya hata durumunda Web Audio sentezine otomatik düşer.
- **PBR Çim Detayı:**
  - `ambientCG Grass005` CC0 `normal` ve `roughness` dokuları 3D saha materyaline eklendi. Stadyum ve kale modelleri beklemeden yüklenir.
- **Deterministik RNG & Test Bütünlüğü:**
  - `SplashAndMenu.tsx` içindeki son 7 `Math.random()` çağrısı `createRng()` ile değiştirildi; tüm test paketi hatasız geçiyor.
- **Lisans & Küçültülmüş Boyut:**
  - Tüm yeni varlıklar **CC0 1.0 (Public Domain)** lisanslıdır (`public/assets/cc0/NOTICE.txt`). Toplam ek boyut yalnızca ~3,7 MB.
