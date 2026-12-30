export type GuideWatermarkId =
  | 'PITCH_2D'
  | 'TACTICAL_RADAR'
  | 'TRANSFER_CHART'
  | 'ECG_DISK'
  | 'TROPHY_18'
  | 'WIREFRAME_CAMERA'
  | 'FULL_SEAL';

export interface GuideSectionData {
  id: string;
  number: string;
  column: 'LEFT' | 'RIGHT';
  titleTr: string;
  titleEn: string;
  badgeTr: string;
  badgeEn: string;
  watermark: GuideWatermarkId;
  bulletsTr: readonly string[];
  bulletsEn: readonly string[];
  detailSummaryTr: string;
  detailSummaryEn: string;
  proTipsTr: readonly string[];
  proTipsEn: readonly string[];
}

export const GUIDE_SECTIONS: readonly GuideSectionData[] = [
  {
    id: 'PITCH',
    number: '01',
    column: 'LEFT',
    titleTr: '01 – 3D & 2D TAKTİK SAHASI',
    titleEn: '01 – 3D & 2D TACTICS PITCH',
    badgeTr: 'TAKTİK',
    badgeEn: 'TACTICS',
    watermark: 'PITCH_2D',
    bulletsTr: [
      'Taktik ekranının sağ üstünden anlık olarak 3D Saha ile 2D Tahta görünümü arasında geçiş yapılabilir.',
      'Oyuncular sürüklenip bırakılarak saha içi mevkileri değiştirilebilir. Üç sütunlu kadro planlayıcısından ilk 11, yedek kulübesi (9) ve kadro dışı listesi belirlenebilir.',
      'Ayarlar menüsünden varsayılan taktik ve maç görünümü (3D veya 2D) kalıcı olarak seçilebilir.',
    ],
    bulletsEn: [
      'Switch instantly between 3D Pitch and 2D Tactical Board from the top-right of the Tactics screen.',
      'Drag and drop players on the pitch to reassign roles, and manage Starting XI, Bench (9), and Reserves in the 3-column planner.',
      'Set your permanent default tactics and match view (3D or 2D) inside Settings.',
    ],
    detailSummaryTr:
      'Zephyr Manager 27 taktik ekranı, sahadaki her bölgenin kapsama alanını ve oyuncu rol uyumunu anlık olarak analiz eder. Hem 3D perspektiften oyuncu dizilimini görebilir hem de 2D tahta moduna geçerek hatlar arası mesafeyi milimetrik ayarlayabilirsiniz.',
    detailSummaryEn:
      'The Zephyr Manager 27 tactics workspace calculates role fit and pitch coverage in real time across both 3D pitch and 2D tactical views.',
    proTipsTr: [
      'Aynı mevki uyumu yüksek oyuncuları sürükle-bırak ile yan yana yerleştirerek pas üçgenleri kurun.',
      '9 kişilik yedek kulübesinde en az bir kaleci, bir stoper, bir çok yönlü orta saha ve iki hızlı hücumcu bulundurun.',
      'Düşük donanımlı cihazlarda Ayarlar üzerinden varsayılan görünümü 2D Tahta seçerek batarya ve akıcılık kazanabilirsiniz.',
    ],
    proTipsEn: [
      'Pair high-affinity roles side-by-side via drag-and-drop to sharpen passing triangles.',
      'Keep a balanced 9-player bench with defensive, central, and pace options.',
      'Lock 2D view in Settings on battery-constrained devices for instant responsiveness.',
    ],
  },
  {
    id: 'MATCH',
    number: '02',
    column: 'LEFT',
    titleTr: '02 – CANLI 3D/2D MAÇ MOTORU & KONUŞMALAR',
    titleEn: '02 – LIVE 3D/2D MATCH ENGINE & TEAM TALKS',
    badgeTr: 'MAÇ MOTORU',
    badgeEn: 'MATCH ENGINE',
    watermark: 'TACTICAL_RADAR',
    bulletsTr: [
      'Maç öncesi, devre arası ve maç sonu soyunma odası konuşmaları menajer karakteriyle (Despot, Cesaretlendirici, Taktik Dehası) sinerji oluşturur.',
      'Canlı maç sırasında üst paneldeki 2D Mod butonuyla simülasyonu sıfırlamadan taktik radara geçilebilir.',
      'Şutlar gerçekçi balistik uçuşla kaleye gider. Kaleci topa müdahale eder ve yalnızca gol olduğunda ilgili kalenin ağı dalgalanır.',
    ],
    bulletsEn: [
      'Pre-match, half-time, and full-time team talks synergize with your manager persona (Taskmaster, Motivator, Tactical Genius).',
      'Toggle 2D Mode in the live header anytime to switch to the tactical radar without resetting the match.',
      'Shots follow ballistic trajectories; keepers react laterally and goal nets ripple strictly on scored goals.',
    ],
    detailSummaryTr:
      'Canlı maç motoru her pozisyonu fizik ve oyuncu özellikleri üzerinden hesaplar. Soyunma odası konuşmaları takım moralini, baskı direncini ve ikinci yarı reaksiyonlarını doğrudan etkiler.',
    detailSummaryEn:
      'The live engine simulates ball physics and player attributes frame-by-frame while dressing room talks shift team morale and composure.',
    proTipsTr: [
      'Gerideyken devre arasında Taktik Dehası veya Cesaretlendirici tonu seçmek geri dönüş ivmesini artırır.',
      'Rakip kanatlardan yükleniyorsa 2D Mod radarına geçip bek oyuncularının bindirme sıklığını gözlemleyin.',
      'Gol tekrarlarını ve şut açılarını izleyerek forvetlerinizin hangi bölgeden daha verimli bitirdiğini analiz edin.',
    ],
    proTipsEn: [
      'Use Tactical Genius or Motivator tones at half-time when trailing to spark a second-half response.',
      'Switch to 2D Radar mid-match to spot opponent wide overloads quickly.',
      'Inspect ballistic shot angles to identify your strikers’ highest-percentage zones.',
    ],
  },
  {
    id: 'TRANSFERS',
    number: '03',
    column: 'LEFT',
    titleTr: '03 – İNATÇI TRANSFER PAZARLIĞI & FİNANS',
    titleEn: '03 – STUBBORN TRANSFERS & FINANCE',
    badgeTr: 'TRANSFER',
    badgeEn: 'TRANSFERS',
    watermark: 'TRANSFER_CHART',
    bulletsTr: [
      'Kulüpler ilk teklifleri reddedebilir veya karşı teklif sunabilir. Kurt Pazarlık karakteri bonservis ve maaş taleplerini %7 aşağı çeker.',
      'Nakit bütçesi sıkı olan kulüplerde Serbest Oyuncular (€0) ve Kiralık opsiyonları kullanılabilir. LCPD / PSR / FFP sınırlarına dikkat edilmelidir.',
      'Transfer ve Oyuncu Arama tablolarındaki yıldız ikonuyla oyuncular Takip Listesi’ne eklenebilir. Dürbün ikonuyla Gözlemci Raporu çıkarılabilir.',
    ],
    bulletsEn: [
      'Clubs reject lowballs or send counter-offers; Hard Negotiator lowers fee and wage demands by 7%.',
      'Use Free Agents (€0) and Loan deals when cash is tight, staying compliant with LCPD / PSR / FFP limits.',
      'Star icons add targets to your Shortlist and binocular icons generate full Scout Reports.',
    ],
    detailSummaryTr:
      'Zephyr Manager 27 transfer piyasası sabırlı ve disiplinli pazarlık gerektirir. Kulüp itibarı, sözleşme bitiş süresi ve LCPD/FFP mali kuralları her imza sürecini belirler.',
    detailSummaryEn:
      'Transfer negotiations enforce realistic club valuations, contract leverage, and strict LCPD/PSR/FFP sustainability ceilings.',
    proTipsTr: [
      'Sözleşmesinin son 6 ayına giren oyuncuları Takip Listesi’ne alıp sezon sonunda bonservissiz kadroya katın.',
      'Görüşme masasını terk etmeden önce karşı teklifteki taksit ve bonus dengesini optimize edin.',
      'Gözlemci Raporu çıkarmadan yüksek bedelli genç yeteneklere teklif göndermeyin.',
    ],
    proTipsEn: [
      'Shortlist players entering their final 6 contract months for zero-fee signings.',
      'Watch LCPD/FFP wage-to-revenue thresholds before triggering high-salary clauses.',
      'Always scout young prospects fully before committing major transfer funds.',
    ],
  },
  {
    id: 'CLUB',
    number: '04',
    column: 'LEFT',
    titleTr: '04 – ANTRENMAN, SAĞLIK, EKİP & KAYIT',
    titleEn: '04 – TRAINING, MEDICAL, STAFF & SAVES',
    badgeTr: 'KULÜP',
    badgeEn: 'CLUB',
    watermark: 'ECG_DISK',
    bulletsTr: [
      'Antrenman ekranından haftalık 6 günlük idman planı seçilerek oyunculara bireysel gelişim odağı atanabilir.',
      'Sağlık Merkezi’nde sakat oyuncular için Güvenli Rehabilitasyon veya Riskli Ağır Antrenman arasında karar verilebilir.',
      'Kayıt Yuvaları menüsünden kariyer 5 farklı yuvaya kaydedilebilir. Oyundan Çık seçeneğiyle ana menüye dönülebilir.',
    ],
    bulletsEn: [
      'Pick a 6-day weekly training schedule and assign individual development focuses for each player.',
      'Decide between Safe Rehabilitation or Risky Heavy Load / Painkiller Return for injured players in the Medical Center.',
      'Save careers across 5 local slots in Save Slots, or return to the Main Menu anytime via Exit Game.',
    ],
    detailSummaryTr:
      'Saha dışı kulüp yönetimi uzun vadeli şampiyonlukların temelidir. İdman yükünü fikstür yoğunluğuyla dengeleyerek sakatlık riskini azaltabilir, kayıt yuvalarıyla farklı kariyer senaryolarını güvende tutabilirsiniz.',
    detailSummaryEn:
      'Off-pitch club operations balance squad sharpness, injury prevention, specialist staff, and 5-slot local career backups.',
    proTipsTr: [
      'Çift maç haftalarında yoğun fizik yüklemesi yerine taktik ve yenilenme günlerini öne çıkarın.',
      'Kritik final öncesi yıldız oyuncunuz hafif sakatsa risk analizini kontrol ederek karar verin.',
      'Önemli transfer dönemleri öncesinde Kayıt Yuvaları üzerinden ayrı bir yedek yuva ve JSON yedeği alın.',
    ],
    proTipsEn: [
      'Ease physical load during congested double-fixture weeks to avoid soft-tissue injuries.',
      'Save a separate backup slot before decisive knockout rounds or transfer windows.',
    ],
  },
  {
    id: 'CAREER',
    number: '05',
    column: 'RIGHT',
    titleTr: '05 – 18 LİG & ÇOKLU LİG KARİYERİ',
    titleEn: '05 – 18 LEAGUES & MULTI-LEAGUE CAREER',
    badgeTr: 'KARİYER',
    badgeEn: 'CAREER',
    watermark: 'TROPHY_18',
    bulletsTr: [
      'Menajer Kurulumu’nda kariyer boyunca aynı anda simüle edilecek ligler seçilebilir.',
      'Trendyol Süper Lig, 1. Lig, Nesine 2. Lig Beyaz/Kırmızı, Nesine 3. Lig 1/2/3. Grup, Premier League, EFL Championship, EA Sports La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Liga Portugal, Belçika Pro League, MLS ve Roshn Saudi Pro League desteklenir.',
      'Türkiye’deki dört kademe ve İngiltere’deki iki kademe arasında sezon sonunda küme düşme, yükselme ve Play-Off sistemi otomatik uygulanır.',
    ],
    bulletsEn: [
      'Choose which leagues run simultaneously in your save during Manager Setup.',
      'Includes Trendyol Süper Lig, 1. Lig, Nesine 2. Lig Beyaz/Kırmızı, Nesine 3. Lig Groups 1/2/3, Premier League, EFL Championship, EA Sports La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Liga Portugal, Belgian Pro League, MLS, and Roshn Saudi Pro League.',
      'Automatic promotion, relegation, and Play-Offs operate across 4 Turkish tiers and 2 English tiers each season.',
    ],
    detailSummaryTr:
      '18 ligden oluşan dev dünya ekosistemi; alt liglerden zirveye tırmanış, Avrupa kupaları, kıtasal rekabetler ve iş piyasası geçişleriyle kesintisiz çoklu sezon deneyimi sunar.',
    detailSummaryEn:
      'An 18-league interconnected football world with multi-tier pyramid movement, continental cups, and cross-league job mobility.',
    proTipsTr: [
      'Nesine 3. Lig veya 2. Lig takımıyla başlayıp dört kademeli piramidi tırmanarak kulüp efsanesi olabilirsiniz.',
      'İş Piyasası üzerinden aktif tüm liglerdeki boş teknik direktörlük koltuklarına başvurabilirsiniz.',
      'Çoklu lig seçimi transfer havuzunu ve sezon sonu Ballon d’Or rekabetini zenginleştirir.',
    ],
    proTipsEn: [
      'Climb from Nesine 3. Lig all the way to Süper Lig and European glory in one continuous save.',
      'Explore open vacancies across all active leagues in the Job Market screen.',
    ],
  },
  {
    id: 'STUDIO',
    number: '06',
    column: 'RIGHT',
    titleTr: '06 – 3D/2D MENAJER STÜDYOSU & FOTOĞRAF / KAMERA',
    titleEn: '06 – 3D/2D MANAGER STUDIO & PHOTO / CAMERA',
    badgeTr: 'STÜDYO',
    badgeEn: 'STUDIO',
    watermark: 'WIREFRAME_CAMERA',
    bulletsTr: [
      'Menajer Kurulumu ekranındaki 3D/2D Görünüm anahtarıyla karakter 3D stüdyo mankeni veya 2D teknik direktör portresi olarak düzenlenebilir.',
      'Bilgisayar veya telefondan resim yüklenebilir ya da canlı kamerayla fotoğraf çekilebilir.',
      'Fotoğraf profil menüsü, dashboard ve soyunma odası konuşmalarında otomatik görüntülenir.',
    ],
    bulletsEn: [
      'Switch between a live 3D studio mannequin and a 2D coach portrait using the 3D/2D toggle in Manager Setup.',
      'Upload a photo from your device or snap a picture using your live camera.',
      'Your portrait automatically appears in the profile menu, dashboard, and dressing room talks.',
    ],
    detailSummaryTr:
      'Kendi teknik direktör kimliğinizi oluşturun: saha kenarı kıyafetini, saç stilini ve yüz detaylarını 3D/2D stüdyoda kişiselleştirin veya kendi fotoğrafınızı tek tıkla oyuna entegre edin.',
    detailSummaryEn:
      'Customize your touchline look in the 3D/2D Manager Studio or import a custom portrait via upload or live webcam.',
    proTipsTr: [
      'Kameradan veya dosyadan yüklenen görseller yerel olarak kırpılıp optimize edilir, sunucuya gönderilmez.',
      'Maç önü ve soyunma odası ekranlarında menajer portreniz güncel takım renkleriyle sergilenir.',
    ],
    proTipsEn: [
      'Uploaded or captured portraits are processed locally in your browser without leaving your device.',
      'Your portrait updates automatically across headers and team talk panels.',
    ],
  },
  {
    id: 'LICENSE',
    number: '07',
    column: 'RIGHT',
    titleTr: '07 – FULL LİSANS (ZEPHYR-FULL) MODU',
    titleEn: '07 – FULL LICENSE (ZEPHYR-FULL) MODE',
    badgeTr: 'LİSANS',
    badgeEn: 'LICENSE',
    watermark: 'FULL_SEAL',
    bulletsTr: [
      'Lisans Yönetimi ekranına ZEPHYR-FULL kodu girildiğinde 18 ligdeki 350 kulüp, stadyum, teknik ekip ve {PLAYER_COUNT} oyuncu gerçek isimleriyle oynanır.',
      'No Data modunda kurgusal isimler ve özel çizilmiş vektör armalar kullanılır.',
    ],
    bulletsEn: [
      'Entering ZEPHYR-FULL in License Management unlocks real names across 18 leagues, 350 clubs, stadiums, staff, and {PLAYER_COUNT} players.',
      'No Data mode uses fictionalized names paired with bespoke vector crests.',
    ],
    detailSummaryTr:
      'Zephyr Manager 27 hem sıfırdan kurgusal evrenle (No Data) hem de ZEPHYR-FULL aktivasyonuyla tam gerçekçi 2026–2027 sezonu veri tabanıyla oynanabilir.',
    detailSummaryEn:
      'Play either in No Data mode with custom vector crests or activate ZEPHYR-FULL for authentic 2026-2027 club, stadium, and player names.',
    proTipsTr: [
      'Ana menüdeki sağ üst Lisans rozetine veya sol menüdeki Lisans sekmesine tıklayarak ZEPHYR-FULL kodunu anında girebilirsiniz.',
      'Mevcut bir kariyerin ortasında da lisans modunu değiştirip gerçek isimlere geçebilirsiniz.',
    ],
    proTipsEn: [
      'Click the top-right License indicator or License menu item anytime to enter ZEPHYR-FULL.',
      'License switching works cleanly without losing your ongoing career.',
    ],
  },
];

export function formatGuideBullet(
  text: string,
  playerCount: number | undefined,
  language: 'tr' | 'en' | string = 'tr'
): string {
  if (!text.includes('{PLAYER_COUNT}')) return text;
  const locale = language === 'tr' ? 'tr-TR' : 'en-US';
  if (typeof playerCount === 'number' && Number.isFinite(playerCount) && playerCount > 0) {
    return text.replace(/\{PLAYER_COUNT\}/g, playerCount.toLocaleString(locale));
  }
  return text.replace(/\{PLAYER_COUNT\}\s*/g, '');
}

export function filterGuideSections(
  sections: readonly GuideSectionData[],
  query: string,
  language: 'tr' | 'en' | string = 'tr'
): GuideSectionData[] {
  const q = query.trim().toLocaleLowerCase(language === 'tr' ? 'tr-TR' : 'en-US');
  if (!q) return [...sections];
  const tr = language === 'tr';
  return sections.filter((s) => {
    const title = (tr ? s.titleTr : s.titleEn).toLocaleLowerCase(tr ? 'tr-TR' : 'en-US');
    const badge = (tr ? s.badgeTr : s.badgeEn).toLocaleLowerCase(tr ? 'tr-TR' : 'en-US');
    const bullets = tr ? s.bulletsTr : s.bulletsEn;
    return (
      title.includes(q) ||
      badge.includes(q) ||
      s.number.includes(q) ||
      bullets.some((b) => b.toLocaleLowerCase(tr ? 'tr-TR' : 'en-US').includes(q))
    );
  });
}

export function stepGuideSelection(
  visibleIds: readonly string[],
  currentId: string | null,
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight'
): string | null {
  if (visibleIds.length === 0) return null;
  if (!currentId || !visibleIds.includes(currentId)) {
    return visibleIds[0];
  }
  const idx = visibleIds.indexOf(currentId);
  if (key === 'ArrowDown') {
    return visibleIds[(idx + 1) % visibleIds.length];
  }
  if (key === 'ArrowUp') {
    return visibleIds[(idx - 1 + visibleIds.length) % visibleIds.length];
  }
  // Left/Right jump between left column (01-04) and right column (05-07) when available
  const leftCount = visibleIds.filter((id) => {
    const sec = GUIDE_SECTIONS.find((s) => s.id === id);
    return sec?.column === 'LEFT';
  }).length;
  if (leftCount > 0 && leftCount < visibleIds.length) {
    if (key === 'ArrowRight' && idx < leftCount) {
      return visibleIds[Math.min(leftCount + idx, visibleIds.length - 1)];
    }
    if (key === 'ArrowLeft' && idx >= leftCount) {
      const rightOffset = idx - leftCount;
      return visibleIds[Math.min(rightOffset, leftCount - 1)];
    }
  }
  return key === 'ArrowRight'
    ? visibleIds[(idx + 1) % visibleIds.length]
    : visibleIds[(idx - 1 + visibleIds.length) % visibleIds.length];
}
