import { ClubSeed } from './premierLeagueData';
import { Club, Player, PlayerRole } from './types';
import {
  computeTurkey2026OvrAndPotential,
  resolveTurkey2026Role,
} from './turkey2026JsonData';
import {
  TR_3_LIG_1_2026_JSON,
  TR_3_LIG_2_2026_JSON,
  TR_3_LIG_3_2026_JSON,
  TurkeyLower2026RawClub,
} from './turkeyLower2026JsonData';

/**
 * 2026-27 Nesine 3. Lig (1., 2. ve 3. Grup) — TFF & Transfermarkt 2026-27 Yapılanması
 * Her grup 18 takım, 34 hafta (306 maç) — toplam 54 kulüp.
 */
const USED_TR3_NAMES = new Set<string>([
  'Ahmet Yılmaz', 'Mehmet Kaya', 'Emre Demir', 'Can Şahin', 'Burak Çelik', 'Yusuf Yıldız',
  'Mert Günok', 'Uğurcan Çakır', 'Altay Bayındır', 'Ferdi Kadıoğlu', 'Arda Güler', 'Kenan Yıldız',
  'Hakan Çalhanoğlu', 'Orkun Kökçü', 'İsmail Yüksek', 'Kerem Aktürkoğlu', 'Barış Alper Yılmaz',
  'Yunus Akgün', 'Semih Kılıçsoy', 'Abdülkerim Bardakcı', 'Kaan Ayhan', 'Merih Demiral',
  'Çağlar Söyüncü', 'Zeki Çelik', 'Cengiz Ünder', 'İrfan Can Kahveci', 'Salih Özcan',
  'Mustafa Hekimoğlu', 'Yusuf Akçiçek', 'Can Uzun', 'Emirhan İlkhan', 'Bartuğ Elmaz',
  'Ahmet Ekinci', 'Yasin Bozkurt', 'Onur Ekinci',
]);

type CompactTr3Row = [
  id: string,
  fictionalName: string,
  realName: string,
  short: string,
  city: string,
  stadiumFictional: string,
  stadiumReal: string,
  capacity: number,
  primary: string,
  secondary: string,
  accent: string,
  budget: number,
  rep: number,
  stars?: ClubSeed['roster'],
];

const FIRST_POOL = [
  'Bora', 'Tayfun', 'Ozan', 'Akın', 'İsmail', 'Ahmet', 'Bayram', 'Tunay', 'Harun', 'Ferdi',
  'Ethem', 'Hıdır', 'Selim', 'Alpay', 'Mücahit', 'Onur', 'Tolga', 'Murat', 'Erhan', 'Hamza',
  'Doğanay', 'Hikmet', 'Salih', 'Ali', 'Ege', 'Caner', 'İsa', 'Deniz', 'Erdem', 'Yavuz',
  'Metin', 'Serhat', 'Volkan', 'Ömer', 'Kürşat', 'Berk', 'Enis', 'İlker', 'Kadir', 'Feyyaz',
  'Tunahan', 'Alper', 'Erkan', 'Sinan', 'Cihan', 'Rıdvan', 'Savaş', 'Emrah', 'Burhan', 'Gökhan',
  'Şahin', 'Turgay', 'Bilal', 'Atakan', 'Yasin', 'Furkan', 'Halil', 'Taha', 'Baran', 'Emin',
  'Ziya', 'Melih', 'Recep', 'Oktay', 'Bülent', 'Cengiz', 'Yekta', 'Sefa', 'Batuhan', 'Kaan',
];

const LAST_POOL = [
  'Göymen', 'Çinkaya', 'Tatlı', 'Akman', 'Kulet', 'Pehlivan', 'Burgaz', 'Örgev', 'Aytekin', 'Demirci',
  'Eroğlu', 'Ünlü', 'Sezgin', 'Küçükköylü', 'Özenç', 'Özçelik', 'Çalışkan', 'Özdemir', 'Çolak', 'Oktay',
  'Kızılkuyu', 'Parmaksız', 'Baycan', 'Ekinci', 'Kadah', 'Özcan', 'Sünger', 'Karadağ', 'Altınok', 'Taşdemir',
  'Bozkurt', 'Kahraman', 'Korkut', 'Gökçe', 'Köseoğlu', 'Taşkın', 'Bayraktar', 'Soylu', 'Durmaz', 'Ateş',
  'Balaban', 'Çetiner', 'Dinçer', 'Ergin', 'Güven', 'Işık', 'Kalkan', 'Mutlu', 'Oral', 'Sarı',
  'Taşçı', 'Uysal', 'Vural', 'Yalçın', 'Zengin', 'Acar', 'Baştuğ', 'Coşkun', 'Dalkılıç', 'Ersoy',
  'Güneyli', 'Hızarcı', 'İlhan', 'Karabacak', 'Mertcan', 'Nalbant', 'Özeren', 'Sancak', 'Turanlı', 'Yurt',
];

function buildTr3ClubSeed(row: CompactTr3Row, seedOffset: number): ClubSeed {
  const [
    id, fictionalName, realName, short, city, stadiumFictional, stadiumReal,
    capacity, primary, secondary, accent, budget, rep, customStars = [],
  ] = row;

  const roles: Array<[PlayerRole, number, number]> = [
    ['GK', 26, 1], ['LB', 24, 3], ['CB', 27, 4], ['CB', 25, 5], ['RB', 25, 2],
    ['CDM', 26, 6], ['CM', 24, 8], ['CAM', 25, 10], ['LW', 23, 11], ['RW', 24, 7],
    ['ST', 26, 9], ['GK', 21, 34], ['CB', 22, 22], ['LB', 22, 23], ['RB', 22, 24],
    ['CM', 21, 14], ['ST', 22, 19], ['LW', 21, 17],
  ];

  const baseOvr = Math.max(54, Math.min(64, rep + 7));
  const usedSlots = new Set<number>();
  const roster: ClubSeed['roster'] = new Array(roles.length);

  for (const star of customStars) {
    if (!USED_TR3_NAMES.has(star[1])) {
      const idx = roles.findIndex(([r], i) => !usedSlots.has(i) && r === star[4]);
      const targetIdx = idx >= 0 ? idx : roles.findIndex((_, i) => !usedSlots.has(i));
      if (targetIdx >= 0) {
        USED_TR3_NAMES.add(star[1]);
        usedSlots.add(targetIdx);
        roster[targetIdx] = star;
      }
    }
  }

  for (let i = 0; i < roles.length; i++) {
    if (usedSlots.has(i)) continue;
    const [role, ageBase, shirt] = roles[i];
    let fIdx = (seedOffset * 13 + i * 7) % FIRST_POOL.length;
    let lIdx = (seedOffset * 17 + i * 11 + Math.floor(seedOffset / 3)) % LAST_POOL.length;
    let real = `${FIRST_POOL[fIdx]} ${LAST_POOL[lIdx]}`;
    let guard = 0;
    while (USED_TR3_NAMES.has(real) && guard < FIRST_POOL.length * LAST_POOL.length) {
      guard++;
      fIdx = (fIdx + 1) % FIRST_POOL.length;
      if (guard % FIRST_POOL.length === 0) lIdx = (lIdx + 1) % LAST_POOL.length;
      real = `${FIRST_POOL[fIdx]} ${LAST_POOL[lIdx]}`;
    }
    USED_TR3_NAMES.add(real);
    const f = FIRST_POOL[fIdx];
    const l = LAST_POOL[lIdx];
    const fic = `${f[0]}. ${l.slice(0, 7)}`;
    const age = ageBase + ((seedOffset + i) % 5) - 2;
    const ovr = Math.max(53, Math.min(64, baseOvr + (i < 11 ? 2 : 0) - (i % 3)));
    const pot = Math.min(75, ovr + (age <= 22 ? 8 : 2));
    roster[i] = [fic, real, age, 'TUR', role, ovr, pot, shirt];
  }

  return {
    id,
    fictionalName,
    realName,
    fictionalShort: `${short.slice(0, 2)}3`,
    realShort: short,
    city,
    stadiumFictional,
    stadiumReal,
    capacity,
    primary,
    secondary,
    accent,
    pattern: seedOffset % 2 === 0 ? 'STRIPES' : 'SOLID',
    emblemType: seedOffset % 3 === 0 ? 'FALCON' : seedOffset % 2 === 0 ? 'CASTLE' : 'SHIELD_GET',
    crestShape: seedOffset % 2 === 0 ? 'SHIELD' : 'CIRCLE',
    stars: 0,
    foundedYear: 1955 + (seedOffset % 55),
    budget,
    wageCap: Math.round(budget * 0.16),
    rep,
    expectation: rep >= 53 ? 'Grup Şampiyonluğu & 2. Lig' : rep >= 50 ? 'Play-Off Mücadelesi' : '3. Lig’de Kalıcılık',
    formation: seedOffset % 2 === 0 ? '4-2-3-1' : '4-4-2',
    roster,
  };
}

/**
 * 2026-27 Nesine 3. Lig 1. Grup — 18 Takım
 */
const TR_3_LIG_1_ROWS: CompactTr3Row[] = [
  ['tr3g1_ord', 'Karadeniz 1967 Mor', 'Orduspor 1967 A.Ş.', 'O67', 'Ordu', 'Yeni Ordu 1967 Park', 'Yeni Ordu Stadyumu', 16768, '#6D28D9', '#FFFFFF', '#FACC15', 310000, 53],
  ['tr3g1_duz', 'Düzce Kırmızı Lacivert', 'Düzce Cam Düzcespor', 'DÜZ', 'Düzce', 'Şıralık Şehir Arena', 'Düzce Şehir Stadyumu', 7200, '#DC2626', '#1E3A8A', '#FFFFFF', 295000, 52],
  ['tr3g1_zon', 'Karaelmas Lacivert Kırmızı', 'Zonguldak Spor FK', 'ZON', 'Zonguldak', 'Karaelmas Kemal Köksal', 'Karaelmas Kemal Köksal', 13795, '#1E3A8A', '#DC2626', '#FFFFFF', 290000, 52],
  ['tr3g1_kuc', 'Sinop Siyah Sarı', 'Küçükçekmece Sinop', 'KSİ', 'İstanbul', 'İBB 100. Yıl Park', 'Tepecik Şenol Güneş', 4500, '#0284C7', '#1E293B', '#FFFFFF', 270000, 51],
  ['tr3g1_tok', 'Tokat Bordo Beyaz', 'Tokat Belediye Spor', 'TOK', 'Tokat', 'Gaziosmanpaşa Park', 'Gaziosmanpaşa Stadyumu', 5762, '#7F1D1D', '#FFFFFF', '#FACC15', 260000, 50],
  ['tr3g1_yal', 'Termal Yeşil Kırmızı', 'Yalova FK 77', 'Y77', 'Yalova', 'Yalova Atatürk Arena', 'Yalova Atatürk Stadyumu', 8980, '#15803D', '#DC2626', '#FFFFFF', 255000, 50],
  ['tr3g1_ama', 'Yeşilırmak Beyaz Yeşil', 'Amasyaspor FK', 'AMA', 'Amasya', '12 Haziran Park', '12 Haziran Stadyumu', 7810, '#16A34A', '#FFFFFF', '#0A1128', 240000, 49],
  ['tr3g1_bey', 'Boğaziçi Sarı Siyah', 'Beykoz Anadolu', 'BYK', 'İstanbul', 'Sancaktepe 15 Temmuz', 'Sancaktepe 15 Temmuz', 2581, '#EAB308', '#111111', '#FFFFFF', 250000, 50],
  ['tr3g1_ish', 'Riva İshaklı Bordo', 'Beykoz İshaklıspor', 'BİS', 'İstanbul', 'Beykoz İlçe Park', 'Alemdağ Stadyumu', 2100, '#7F1D1D', '#FFFFFF', '#00E5FF', 215000, 48],
  ['tr3g1_bul', 'Kartal Bulvar Kırmızı', 'Kartal Bulvarspor', 'BUL', 'İstanbul', 'Bulvar Mimar Kubilay', 'Bulvar Mimar Kubilay', 1800, '#DC2626', '#FFFFFF', '#0F172A', 235000, 49],
  ['tr3g1_fat', 'Ordu Fatsa Lacivert', 'Fatsa Belediyespor', 'FTS', 'Ordu', 'Fatsa İlçe Arena', 'Fatsa İlçe Stadyumu', 4500, '#0F2557', '#FACC15', '#FFFFFF', 230000, 49],
  ['tr3g1_gal', 'Karaköy Galata Sarı', 'Galata Spor Kulübü', 'GAL', 'İstanbul', 'Beyoğlu Şehir Park', 'İBB Şenlikköy Stadyumu', 2200, '#CA8A04', '#111111', '#FFFFFF', 225000, 48],
  ['tr3g1_gol', 'Kocaeli Gölcük Kırmızı', 'Gölcükspor', 'GÖL', 'Kocaeli', 'Gölcük Şehir Arena', 'Gölcük Şehir Stadyumu', 4800, '#DC2626', '#111111', '#FFFFFF', 245000, 49],
  ['tr3g1_ink', 'Ümraniye İnkılap Mavi', 'İnkılap FSK', 'İNK', 'İstanbul', 'İnkılap Spor Park', 'Dudullu İlçe Stadyumu', 2000, '#0284C7', '#FFFFFF', '#FACC15', 220000, 48],
  ['tr3g1_kar', 'Kardemir Mavi Ateş', 'Karabük İdmanyurdu', 'KİD', 'Karabük', 'Necmettin Şeyhoğlu', 'Dr. Necmettin Şeyhoğlu', 11378, '#1D4ED8', '#DC2626', '#FFFFFF', 265000, 50],
  ['tr3g1_ere', 'Ereğli Eflatun Beyaz', 'Kdz. Ereğli Bld', 'ERE', 'Zonguldak', 'Şehit Vefa Karakurdu', 'Beyçayırı Stadyumu', 3200, '#6D28D9', '#FFFFFF', '#0A1128', 230000, 49],
  ['tr3g1_paz', 'Rize Pazar Mavi Beyaz', 'Pazarspor', 'PAZ', 'Rize', 'Pazar İlçe Park', 'Pazar İlçe Stadyumu', 3250, '#0284C7', '#FFFFFF', '#1E293B', 240000, 49],
  ['tr3g1_sil', 'Trakya Silivri Mavi', 'Silivrispor', 'SLV', 'İstanbul', 'Silivri Müjdat Gürsu', 'Müjdat Gürsu Stadyumu', 3800, '#1D4ED8', '#DC2626', '#FFFFFF', 250000, 50],
];

/**
 * 2026-27 Nesine 3. Lig 2. Grup — 18 Takım
 */
const TR_3_LIG_2_ROWS: CompactTr3Row[] = [
  [
    'tr3g2_ksk', 'Bostanlı Yeşil Kırmızı', 'Karşıyaka', 'KSK', 'İzmir', 'Alsancak Zübeyde Hanım', 'Alsancak Mustafa Denizli',
    15000, '#15803D', '#DC2626', '#FFFFFF', 390000, 55,
    [
      ['B. Kılıç-K', 'Bayram Kılıç', 22, 'TUR', 'GK', 62, 72, 1],
      ['F. Burgaz', 'Ferdi Burgaz', 26, 'TUR', 'LB', 62, 66, 3],
      ['H. Aytekin', 'Hıdır Aytekin', 27, 'TUR', 'CB', 63, 66, 4],
      ['A. Eren-K', 'Arda Baran Eren', 23, 'TUR', 'CB', 61, 70, 5],
      ['M. Aslan-K', 'Mücahit Aslan', 25, 'TUR', 'CDM', 62, 68, 6],
      ['A. Eroğlu-K', 'Alpay Eroğlu', 24, 'TUR', 'CM', 62, 68, 8],
      ['O. İnan-K', 'Onur İnan', 23, 'TUR', 'CAM', 61, 69, 10],
      ['Ö. Sezgin-K', 'Ömer Faruk Sezgin', 26, 'TUR', 'ST', 64, 67, 9],
      ['H. Küçükköy', 'Hamza Küçükköylü', 30, 'TUR', 'ST', 63, 63, 19],
    ],
  ],
  [
    'tr3g2_esk', 'Porsuk Kırmızı Şimşek', 'Eskişehirspor', 'ESK', 'Eskişehir', 'Yeni Eskişehir Park', 'Yeni Eskişehir Stadyumu',
    32500, '#DC2626', '#111111', '#FACC15', 385000, 55,
    [
      ['B. Göymen', 'Bora Göymen', 26, 'TUR', 'GK', 63, 68, 1],
      ['K. Çinkaya', 'Kaan Çinkaya', 21, 'TUR', 'GK', 59, 71, 34],
      ['T. Tatlı-E', 'Tayfun Tatlı', 27, 'TUR', 'CB', 63, 66, 4],
      ['O. Koç-E', 'Ozan Koç', 25, 'TUR', 'CDM', 62, 68, 6],
      ['A. Akman-E', 'Akın Akman', 24, 'TUR', 'LW', 62, 69, 11],
      ['İ. Kulet-E', 'İsmail Kulet', 23, 'TUR', 'CM', 61, 69, 8],
      ['A. Pehlivan', 'Arda Pehlivan', 22, 'TUR', 'RB', 60, 70, 2],
      ['A. Kara-E', 'Ahmet Lütfi Kara', 25, 'TUR', 'ST', 63, 68, 9],
    ],
  ],
  [
    'tr3g2_alt', 'Büyük Altay Siyah Beyaz', 'Altay', 'ALT', 'İzmir', 'Alsancak Atatürk Arena', 'Alsancak Mustafa Denizli',
    15000, '#111111', '#FFFFFF', '#F5B82E', 280000, 52,
    [
      ['O. Özenç', 'Ozan Evrim Özenç', 33, 'TUR', 'GK', 64, 64, 1],
      ['Y. Sarıkaya', 'Yunus Efe Sarıkaya', 21, 'TUR', 'CB', 61, 74, 4],
      ['S. Özdemir-A', 'Sefa Özdemir', 26, 'TUR', 'CB', 61, 65, 5],
      ['E. Parmaksız', 'Ege Parmaksız', 22, 'TUR', 'CM', 61, 72, 8],
      ['A. Kızılkuyu', 'Ali Kızılkuyu', 25, 'TUR', 'CDM', 61, 67, 6],
      ['M. Demir-AL', 'Murat Demir', 29, 'TUR', 'CAM', 61, 63, 10],
      ['D. Kadah', 'Deniz Kadah', 40, 'TUR', 'ST', 62, 62, 9],
      ['O. Yıldız-A', 'Onur Yıldız', 23, 'TUR', 'LW', 60, 69, 11],
    ],
  ],
  ['tr3g2_bal', 'Balkes Kırmızı Beyaz', 'Balıkesirspor', 'BAL', 'Balıkesir', 'Atatürk Balıkesir Park', 'Balıkesir Atatürk Stadyumu', 13732, '#DC2626', '#FFFFFF', '#111111', 310000, 53],
  ['tr3g2_buc', 'Buca Sarı Lacivert', 'Bucaspor 1928', 'BUC', 'İzmir', 'Yeni Buca Arena', 'Yeni Buca Stadyumu', 8810, '#FACC15', '#1E3A8A', '#FFFFFF', 315000, 53],
  ['tr3g2_eti', 'Etimesgut Siyah Beyaz', 'Etimesgut Spor', 'ETİ', 'Ankara', 'Etimesgut Atatürk', 'Etimesgut Bld Atatürk', 2640, '#111111', '#FFFFFF', '#00E5FF', 285000, 51],
  ['tr3g2_ayv', 'Ayvalık Gücü Kırmızı', 'Ayvalıkgücü Bld', 'AYV', 'Balıkesir', 'Hüsnü Uğural Park', 'Hüsnü Uğural Stadyumu', 5000, '#DC2626', '#FFFFFF', '#FACC15', 275000, 51],
  ['tr3g2_usa', 'Aşigolar Kırmızı Siyah', 'Uşak Spor A.Ş.', 'UŞA', 'Uşak', '1 Eylül Arena', 'Uşak 1 Eylül Stadyumu', 5944, '#DC2626', '#111111', '#FFFFFF', 270000, 51],
  ['tr3g2_tir', 'Tire Kırmızı Sarı', 'Tire 2021 FK', 'TİR', 'İzmir', 'Tire Gazi Mustafa Kemal', 'Tire Gazi Mustafa Kemal', 15000, '#DC2626', '#EAB308', '#FFFFFF', 260000, 50],
  ['tr3g2_bur', 'Nilüfer Mavi Yeşil', 'Bursa Nilüfer FK', 'BNF', 'Bursa', 'İbrahim Yazıcı Park', 'İbrahim Yazıcı Stadyumu', 6000, '#0284C7', '#15803D', '#FFFFFF', 255000, 50],
  ['tr3g2_byd', 'Yıldırım Lacivert Beyaz', 'Bursa Yıldırım SK', 'BYL', 'Bursa', 'Minareli Çavuş Park', 'Minareli Çavuş Tesisleri', 2500, '#1E3A8A', '#FFFFFF', '#38BDF8', 240000, 49],
  ['tr3g2_aln', 'Alanya 1221 Kırmızı', 'Alanya 1221 FSK', 'A21', 'Antalya', 'Alanya Milli Egemenlik', 'Alanya Milli Egemenlik', 3250, '#DC2626', '#FFFFFF', '#FACC15', 245000, 49],
  ['tr3g2_kep', 'Kepez Turkuaz Beyaz', 'Kepez Spor FK', 'KEP', 'Antalya', 'Kepez Hasan Doğan', 'Kepez Hasan Doğan', 2500, '#06B6D4', '#FFFFFF', '#0A1128', 250000, 50],
  ['tr3g2_den', 'Horoz İdmanyurdu', 'Denizli İdmanyurdu 1959', 'DİY', 'Denizli', 'Doğan Seyfi Atlı', 'Denizli Atatürk Stadyumu', 18745, '#15803D', '#111111', '#FFFFFF', 230000, 49],
  ['tr3g2_eaa', 'Anadolu Üniv Mavi Beyaz', 'Eskişehir Anadolu SF', 'EAS', 'Eskişehir', 'Osmangazi Park', 'Osmangazi Üniv Sahası', 2000, '#0284C7', '#FFFFFF', '#1E293B', 225000, 48],
  ['tr3g2_sok', 'Söke 1970 Kırmızı', 'Söke 1970 SK', 'SÖK', 'Aydın', 'Söke Şehir Park', 'Söke Şehir Stadyumu', 3200, '#DC2626', '#1E3A8A', '#FFFFFF', 215000, 48],
  ['tr3g2_big', 'Biga Mavi Beyaz', 'Bigaspor', 'BİG', 'Çanakkale', 'İlyas Bayram Park', 'İlyas Bayram Stadyumu', 2800, '#1D4ED8', '#FFFFFF', '#FACC15', 210000, 48],
  ['tr3g2_aks', 'Akşehir Kırmızı Beyaz', '1922 Akşehir SK', 'AKŞ', 'Konya', 'Akşehir Nasreddin Hoca', 'Akşehir Şehir Stadyumu', 3000, '#DC2626', '#FFFFFF', '#111111', 210000, 48],
];

/**
 * 2026-27 Nesine 3. Lig 3. Grup — 18 Takım
 */
const TR_3_LIG_3_ROWS: CompactTr3Row[] = [
  ['tr3g3_ada', 'Toros Kaplanları Turuncu', 'Adanaspor', 'ADA', 'Adana', 'Yeni Adana Park', 'Yeni Adana Stadyumu', 33543, '#EA580C', '#FFFFFF', '#111111', 350000, 54],
  ['tr3g3_kar', 'Karaman Kırmızı Beyaz', 'Karaman FK', 'KRM', 'Karaman', 'Yeni Karaman Arena', 'Yeni Karaman Stadyumu', 15000, '#DC2626', '#FFFFFF', '#1E293B', 290000, 52],
  ['tr3g3_ym', 'Malatya Sarı Siyah', 'Yeni Malatyaspor', 'YMS', 'Malatya', 'Yeni Malatya Park', 'Yeni Malatya Stadyumu', 25745, '#FACC15', '#DC2626', '#111111', 280000, 51],
  ['tr3g3_mer', 'Mersin Lacivert Kırmızı', 'Yeni Mersin İY', 'MİY', 'Mersin', 'Mersin Arena', 'Mersin Stadyumu', 25497, '#1E3A8A', '#DC2626', '#FFFFFF', 295000, 52],
  ['tr3g3_diy', 'Sur Kırmızı Yeşil', 'Diyarbekirspor', 'DYB', 'Diyarbakır', 'Seyrantepe Diski Park', 'Diyarbakır Stadyumu', 33000, '#DC2626', '#15803D', '#FFFFFF', 275000, 51],
  ['tr3g3_erc', 'Erciyes Mavi Siyah', 'Erciyes 38 Futbol', 'E38', 'Kayseri', 'Atatürk Yan Park', 'Kadir Has Yan Saha', 4500, '#0284C7', '#111111', '#FFFFFF', 260000, 50],
  ['tr3g3_yoz', 'Bozok Siyah Kırmızı', 'Yozgat Bld Bozokspor', 'YOZ', 'Yozgat', 'Bozok Şehir Park', 'Yozgat Şehir Stadyumu', 6500, '#DC2626', '#111111', '#FACC15', 255000, 50],
  ['tr3g3_kir', 'Kırıkkale Kırmızı Lacivert', 'Kırıkkale FK', 'KRK', 'Kırıkkale', 'Başpınar Arena', 'Başpınar Stadyumu', 15450, '#DC2626', '#1E3A8A', '#FFFFFF', 250000, 50],
  ['tr3g3_krs', 'Kırşehir Yeşil Beyaz', 'Kırşehir Futbol', 'KŞH', 'Kırşehir', 'Kırşehir Ahi Park', 'Kırşehir Ahi Stadyumu', 7500, '#15803D', '#FFFFFF', '#FACC15', 245000, 49],
  ['tr3g3_kpr', 'Urfa Karaköprü Kırmızı', 'Karaköprü Bld', 'KKP', 'Şanlıurfa', 'Faruk Çelik Arena', 'Faruk Çelik Stadyumu', 3500, '#DC2626', '#111111', '#FFFFFF', 250000, 50],
  ['tr3g3_maz', 'Mardin Fosfat Mor', 'Mazıdağı Fosfatspor', 'MAZ', 'Mardin', 'Kızıltepe Şehir Park', 'Mardin 21 Kasım', 5700, '#6D28D9', '#FFFFFF', '#FACC15', 240000, 49],
  ['tr3g3_sil', 'Silifke Mavi Kırmızı', 'Silifke Bld', 'SLF', 'Mersin', 'Silifke Şehir Arena', 'Silifke Şehir Stadyumu', 3200, '#0284C7', '#DC2626', '#FFFFFF', 240000, 49],
  ['tr3g3_osm', 'Osmaniye Sarı Yeşil', 'Osmaniyespor', 'OSM', 'Osmaniye', '7 Ocak Arena', '7 Ocak Stadyumu', 6635, '#EAB308', '#15803D', '#FFFFFF', 235000, 49],
  ['tr3g3_nig', 'Niğde Kırmızı Lacivert', 'Niğde Belediyespor', 'NİĞ', 'Niğde', 'Ömer Halisdemir Park', 'Niğde 5 Şubat Stadyumu', 3056, '#DC2626', '#1E3A8A', '#FFFFFF', 230000, 49],
  ['tr3g3_agr', 'Ağrı 1970 Sarı Lacivert', 'Ağrı 1970 Spor', 'AĞR', 'Ağrı', 'Vali Lütfi Yiğenoğlu', 'Vali Lütfi Yiğenoğlu', 10000, '#EAB308', '#1E3A8A', '#FFFFFF', 225000, 48],
  ['tr3g3_bit', 'Bitlis 1916 Sarı Siyah', 'Bitlis 1916 Futbol', 'BİT', 'Bitlis', '8 Ağustos Arena', 'Bitlis 8 Ağustos Stadyumu', 2500, '#EAB308', '#111111', '#FFFFFF', 210000, 48],
  ['tr3g3_mye', 'Yeşilyurt Turuncu Siyah', 'Malatya Yeşilyurtspor', 'MYŞ', 'Malatya', 'Yeşilyurt İnönü Park', 'Yeşilyurt Spor Kompleksi', 2200, '#EA580C', '#111111', '#FFFFFF', 215000, 48],
  ['tr3g3_ada2', 'Adaletgücü Lacivert', 'Yaz Sigorta Adaletgücü', 'ADG', 'Ankara', 'Adalet Park', 'Ankara Ostim Stadyumu', 4271, '#1E3A8A', '#FACC15', '#FFFFFF', 220000, 48],
];

export const TR_3_LIG_1_SEEDS: ClubSeed[] = TR_3_LIG_1_ROWS.map((row, idx) => buildTr3ClubSeed(row, 100 + idx));
export const TR_3_LIG_2_SEEDS: ClubSeed[] = TR_3_LIG_2_ROWS.map((row, idx) => buildTr3ClubSeed(row, 200 + idx));
export const TR_3_LIG_3_SEEDS: ClubSeed[] = TR_3_LIG_3_ROWS.map((row, idx) => buildTr3ClubSeed(row, 300 + idx));

type MakePlayerFn = (
  id: string,
  fictionalName: string,
  realName: string,
  age: number,
  nationality: string,
  role: PlayerRole,
  ovr: number,
  potential: number,
  shirtNumber: number,
  seed: number,
  leagueScale?: number
) => Player;

function buildTr3Clubs(
  seeds: ClubSeed[],
  jsonMap: Record<string, TurkeyLower2026RawClub>,
  leagueId: 'TR_3_LIG_1' | 'TR_3_LIG_2' | 'TR_3_LIG_3',
  seedMult: number,
  makePlayerFn: MakePlayerFn
): Club[] {
  return seeds.map((seed, cIdx) => {
    const jsonClub = jsonMap[seed.id];
    const bandCounters = { DEF: 0, MID: 0, FWD: 0 };
    const fallbackBaseOvr = Math.max(52, Math.min(58, seed.rep - 2));
    const players = jsonClub
      ? jsonClub.players.map((rp, pIdx) => {
          const bandIdx =
            rp.pos === 'DEF'
              ? bandCounters.DEF++
              : rp.pos === 'MID'
              ? bandCounters.MID++
              : rp.pos === 'FWD'
              ? bandCounters.FWD++
              : pIdx;
          const role = resolveTurkey2026Role(rp.pos, bandIdx);
          const { ovr, potential } = computeTurkey2026OvrAndPotential(rp.valueEUR, rp.age, fallbackBaseOvr);
          const safeAge = rp.age !== null && Number.isFinite(rp.age) ? rp.age : 24;
          const safeShirt = rp.no !== null && Number.isFinite(rp.no) ? rp.no : 0;
          const player = makePlayerFn(
            `${seed.id}_p${pIdx}`,
            rp.fictionalName,
            rp.name,
            safeAge,
            rp.nationality,
            role,
            ovr,
            potential,
            safeShirt,
            seedMult + cIdx * 29 + pIdx * 7,
            0.22
          );
          return {
            ...player,
            marketValue: rp.valueEUR !== null && Number.isFinite(rp.valueEUR) ? rp.valueEUR : player.marketValue,
            rawShirtNumber: rp.no,
            rawPos: rp.pos,
            rawAge: rp.age,
            rawValueEUR: rp.valueEUR,
          };
        })
      : [];
    const totalWages = players.reduce((s, p) => s + p.weeklyWage, 0);
    const hardcoreWageCap = Math.max(seed.wageCap, Math.round((totalWages * 1.18) / 1000) * 1000);
    const clubStatus = jsonClub?.status ?? 'ACTIVE';
    const isVacant = jsonClub ? jsonClub.coach === null : false;
    const isActiveClub = clubStatus === 'ACTIVE';

    return {
      id: seed.id,
      leagueId,
      fictionalName: seed.fictionalName,
      realName: jsonClub ? jsonClub.name : seed.realName,
      fictionalShort: seed.fictionalShort,
      realShort: seed.realShort,
      city: seed.city,
      stadiumFictional: seed.stadiumFictional,
      stadiumReal: jsonClub && jsonClub.stadium !== null ? jsonClub.stadium : seed.stadiumReal,
      stadiumCapacity: seed.capacity,
      primaryColor: seed.primary,
      secondaryColor: seed.secondary,
      accentColor: seed.accent,
      kitPattern: seed.pattern,
      emblemType: seed.emblemType,
      crestShape: seed.crestShape,
      stars: seed.stars,
      foundedYear: seed.foundedYear,
      realBadgeUrl: '',
      realKitUrl: '',
      transferBudget: seed.budget,
      wageBudgetWeekly: hardcoreWageCap,
      cashBalance: seed.budget * 1.8,
      reputation: seed.rep,
      boardExpectation: seed.expectation,
      boardConfidence: 68,
      preferredFormation: seed.formation,
      players,
      realCoach: jsonClub ? jsonClub.coach : null,
      totalValueEUR: jsonClub ? jsonClub.totalValueEUR : undefined,
      rawTotalValueEUR: jsonClub ? jsonClub.totalValueEUR : undefined,
      rawStadium: jsonClub ? jsonClub.stadium : undefined,
      clubStatus,
      clubNote: jsonClub?.note ?? null,
      coachStatus: isVacant ? 'VACANT' : 'APPOINTED',
      caretaker: isVacant && isActiveClub ? 'Asistan Menajer' : null,
      squadDataLimited: players.length < 16,
    };
  });
}

export function buildTurkey3Lig1Clubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildTr3Clubs(TR_3_LIG_1_SEEDS, TR_3_LIG_1_2026_JSON, 'TR_3_LIG_1', 31000, makePlayerFn);
}

export function buildTurkey3Lig2Clubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildTr3Clubs(TR_3_LIG_2_SEEDS, TR_3_LIG_2_2026_JSON, 'TR_3_LIG_2', 35000, makePlayerFn);
}

export function buildTurkey3Lig3Clubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildTr3Clubs(TR_3_LIG_3_SEEDS, TR_3_LIG_3_2026_JSON, 'TR_3_LIG_3', 39000, makePlayerFn);
}
