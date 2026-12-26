# Zephyr Manager 27 — Sürüm Notları (v27.40.6)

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
