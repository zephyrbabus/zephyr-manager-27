import { getLeagueMeta } from './database';
import { getClubDisplayName, getPlayerDisplayName, sanitizeNameValue } from './hardcoreRules';
import { createRng } from './rng';
import { validateImportBackupPayload } from './saveMigration';
import {
  Club,
  LeagueId,
  LicenseMode,
  Player,
  PlayerNegotiationPersonality,
  PlayerRole,
  PositionGroup,
  PreMatchScenario,
  PreMatchScenarioChoice,
  SocialFeedPost,
} from './types';

// =========================================================================
// 1. SANITIZATION & SECURITY HELPERS (Trail of Bits XSS/Injection Rules)
// =========================================================================

export function sanitizePlainText(raw: string, maxLen = 400): string {
  return String(raw ?? '')
    .replace(/<[^>]*>?/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export interface FeedbackSubmissionInput {
  category: string;
  message: string;
  contact?: string;
}

export function sanitizeFeedbackInput(input: FeedbackSubmissionInput): {
  valid: boolean;
  reason?: string;
  category: 'BUG' | 'SUGGESTION' | 'BALANCE';
  message: string;
  contact: string;
} {
  const rawCat = String(input.category || '').toUpperCase();
  const category: 'BUG' | 'SUGGESTION' | 'BALANCE' =
    rawCat === 'BUG' || rawCat === 'HATA'
      ? 'BUG'
      : rawCat === 'BALANCE' || rawCat === 'DENGE'
        ? 'BALANCE'
        : 'SUGGESTION';

  const message = sanitizePlainText(input.message, 600);
  const contact = sanitizePlainText(input.contact ?? '', 80);

  if (message.length < 5) {
    return {
      valid: false,
      reason: 'Lütfen en az 5 karakterlik anlaşılır bir mesaj yazın.',
      category,
      message,
      contact,
    };
  }

  return { valid: true, category, message, contact };
}

export const SUPPORT_EMAIL = 'zephyrmanager27@gmail.com' as const;

export interface FeedbackMailtoPayload {
  recipient: string;
  subject: string;
  body: string;
  href: string;
}

const FEEDBACK_CATEGORY_LABELS = {
  tr: {
    BUG: 'Hata Bildirimi',
    SUGGESTION: 'Öneri',
    BALANCE: 'Denge / Veri',
  },
  en: {
    BUG: 'Bug Report',
    SUGGESTION: 'Suggestion',
    BALANCE: 'Balance / Data',
  },
} as const;

/**
 * RFC 6068 uyumlu mailto: URI üretir.
 * - Başlık (subject) içinde CR/LF enjeksiyonunu temizler.
 * - Boşlukları '+' yerine '%20', satır sonlarını CRLF ('%0D%0A') olarak kodlar.
 * - E-posta istemcilerinin URI sınırını aşmamak için gövdeyi güvenli uzunlukta tutar.
 */
export function buildFeedbackMailtoHref(input: {
  category: string;
  message?: string;
  contact?: string;
  language?: string;
  appVersion?: string;
}): FeedbackMailtoPayload {
  const tr = (input.language ?? 'tr') === 'tr';
  const rawCat = String(input.category || '').toUpperCase();
  const category: 'BUG' | 'SUGGESTION' | 'BALANCE' =
    rawCat === 'BUG' || rawCat === 'HATA'
      ? 'BUG'
      : rawCat === 'BALANCE' || rawCat === 'DENGE'
        ? 'BALANCE'
        : 'SUGGESTION';

  const catLabel = FEEDBACK_CATEGORY_LABELS[tr ? 'tr' : 'en'][category];
  const cleanMessage = sanitizePlainText(input.message ?? '', 600);
  const cleanContact = sanitizePlainText(input.contact ?? '', 80);
  const cleanVersion = input.appVersion ? sanitizePlainText(input.appVersion, 24) : '';

  // Strip CR/LF strictly from subject to prevent mailto header injection
  const subjectBase = cleanVersion
    ? `[Zephyr Manager 27 v${cleanVersion}] ${catLabel}`
    : `[Zephyr Manager 27] ${catLabel}`;
  const subject = sanitizePlainText(subjectBase, 120).replace(/[\r\n]+/g, ' ');

  const lines = tr
    ? [
        ...(cleanVersion ? [`Sürüm: v${cleanVersion}`] : []),
        `Kategori: ${catLabel}`,
        `İletişim: ${cleanContact || 'Belirtilmedi'}`,
        '',
        'Mesaj:',
        cleanMessage || '(Buraya hata detayını veya önerinizi yazabilirsiniz)',
      ]
    : [
        ...(cleanVersion ? [`Version: v${cleanVersion}`] : []),
        `Category: ${catLabel}`,
        `Contact: ${cleanContact || 'Not provided'}`,
        '',
        'Message:',
        cleanMessage || '(Write your bug details or suggestion here)',
      ];

  const body = lines.join('\r\n');
  const href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    recipient: SUPPORT_EMAIL,
    subject,
    body,
    href,
  };
}

// =========================================================================
// 2. SAVE CODE TEXT EXPORT / IMPORT (UTF-8 Safe Base64 with ZM27: Prefix)
// =========================================================================

export const SAVE_CODE_PREFIX = 'ZM27:' as const;

export function encodeSaveCode(rawJson: string): string {
  const trimmed = String(rawJson ?? '').trim();
  if (!trimmed) return '';
  const bytes = new TextEncoder().encode(trimmed);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary);
  return `${SAVE_CODE_PREFIX}${b64}`;
}

export function decodeSaveCode(
  rawCode: string
): { valid: true; jsonText: string; parsed: Record<string, unknown> } | { valid: false; reason: string } {
  const cleaned = String(rawCode ?? '').trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { valid: false, reason: 'Kayıt kodu boş.' };
  }
  let jsonText = '';
  if (cleaned.startsWith(SAVE_CODE_PREFIX)) {
    const b64 = cleaned.slice(SAVE_CODE_PREFIX.length);
    if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) {
      return { valid: false, reason: 'Geçersiz kayıt kodu biçimi.' };
    }
    try {
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      jsonText = new TextDecoder().decode(bytes);
    } catch {
      return { valid: false, reason: 'Kayıt kodu çözülemedi.' };
    }
  } else if (cleaned.startsWith('{')) {
    jsonText = String(rawCode).trim();
  } else {
    return { valid: false, reason: 'Kayıt kodu "ZM27:" ile başlamalıdır.' };
  }

  const check = validateImportBackupPayload(jsonText);
  if (!check.valid) {
    return { valid: false, reason: check.reason };
  }
  return { valid: true, jsonText, parsed: check.parsed };
}

// =========================================================================
// 3. CANLI SPOR MEDYASI & TARAFTAR SOSYAL AKIŞI
// =========================================================================

const PUNDIT_PERSONAS = [
  { author: 'Serdar Çelik', handle: '@serdar_analiz', role: 'Spor Yorumcusu' },
  { author: 'Önder Özenli', handle: '@taktik_tahta', role: 'Teknik Analist' },
  { author: 'Ece Demirtaş', handle: '@saha_kenari', role: 'Baş Muhabir' },
  { author: 'Kerem Aktan', handle: '@futbol_gundem', role: 'Tartışma Masası' },
];

export interface PostMatchMediaInput {
  seasonNumber: number;
  week: number;
  myClub: Club;
  oppClub: Club | null;
  myGoals: number;
  oppGoals: number;
  isHome: boolean;
  derbyLabel: string | null;
  topScorerName: string | null;
  possessionPct: number;
  licenseMode: LicenseMode;
}

export function generatePostMatchMediaFeed(input: PostMatchMediaInput): SocialFeedPost[] {
  const {
    seasonNumber,
    week,
    myClub,
    oppClub,
    myGoals,
    oppGoals,
    isHome,
    derbyLabel,
    topScorerName,
    possessionPct,
    licenseMode,
  } = input;

  const rng = createRng(`social_media_s${seasonNumber}_w${week}_${myClub.id}_${myGoals}_${oppGoals}`);
  const clubName = sanitizePlainText(getClubDisplayName(myClub, licenseMode), 40);
  const oppName = oppClub ? sanitizePlainText(getClubDisplayName(oppClub, licenseMode), 40) : 'Rakip';
  const clubShort = sanitizePlainText(
    licenseMode === 'FULL_LICENSE' ? myClub.realShort : myClub.fictionalShort,
    8
  ).toLowerCase();
  const won = myGoals > oppGoals;
  const drew = myGoals === oppGoals;
  const goalDiff = myGoals - oppGoals;
  const scoreStr = isHome ? `${myGoals}-${oppGoals}` : `${oppGoals}-${myGoals}`;
  const starName = topScorerName ? sanitizePlainText(topScorerName, 32) : 'Takımın yıldızları';

  const pundit = PUNDIT_PERSONAS[Math.floor(rng() * PUNDIT_PERSONAS.length)];
  let headlineBody = '';
  if (derbyLabel && won) {
    headlineBody = `${derbyLabel} zaferi (${scoreStr})! ${clubName} sadece 3 puan değil, psikolojik üstünlüğü de aldı. ${starName} manşetleri tek başına kapattı — şimdi "şampiyonluk yürüyüşü başladı" demek erken mi?`;
  } else if (derbyLabel && !won && !drew) {
    headlineBody = `${derbyLabel} gecesinde ağır yara (${scoreStr})! ${clubName} taraftarı oyundaki geçiş hatalarını tartışıyor. Teknik heyet bu baskıyı nasıl yönetecek?`;
  } else if (won && goalDiff >= 3) {
    headlineBody = `GÖVDE GÖSTERİSİ: ${clubName}, ${oppName} karşısında ${scoreStr} ile gövde gösterisi yaptı! %${possessionPct} topa sahip olma ile rakibi sahadan sildiler.`;
  } else if (won) {
    const venueClause = isHome ? `${oppName} karşısında evinde` : `${oppName} deplasmanında`;
    headlineBody = `${clubName}, ${venueClause} kritik 3 puanı (${scoreStr}) cebine koydu. Tartışma yaratan konu: Son dakikalardaki pres şiddeti sürdürülebilir mi?`;
  } else if (drew) {
    headlineBody = `${clubName} ile ${oppName} arasındaki ${scoreStr}’lik mücadele iki puanlık tartışma bıraktı. %${possessionPct} topa sahip olma skora neden yetmedi?`;
  } else {
    headlineBody = `ŞOK KAYIP! ${clubName}, ${oppName} önünde ${scoreStr} kaybetti. Spor yorumcuları ilk 11 tercihini ve savunma çizgisini masaya yatırdı.`;
  }

  const posts: SocialFeedPost[] = [
    {
      id: `media_pundit_s${seasonNumber}_w${week}`,
      week,
      type: 'PUNDIT_DEBATE',
      authorName: pundit.author,
      handle: pundit.handle,
      sentiment: won ? 'POSITIVE' : drew ? 'MIXED' : 'CRITICAL',
      body: headlineBody,
      likes: 1800 + Math.floor(rng() * 5400),
      reposts: 320 + Math.floor(rng() * 1400),
    },
  ];

  const fanWinLines = [
    `${starName} sahada resmen ders verdi! Bu takım bu sezon çok can yakar. #${clubShort}`,
    `Sonunda sahada ne oynadığını bilen bir ${clubName} izliyoruz. Pres kalitemiz muazzam!`,
    `Skor ${scoreStr} ama oyun çok daha fazlasını söylüyor. Hocaya tam destek.`,
  ];
  const fanDrawLines = [
    `${oppName} kapandı, kilidi açacak son pas eksikti. Yine de mücadele fena değil #${clubShort}`,
    `Kaçan net fırsatlar aklımda kaldı, 2 puan bıraktık resmen.`,
    `Orta saha temposunu 70'ten sonra biraz düşürdük ama kayıp olmaması da önemli.`,
  ];
  const fanLossLines = [
    `Bu taktikle ${oppName} karşısında açık vermemiz kaçınılmazdı. Acil reaksiyon şart! #${clubShort}`,
    `Savunma arkasına atılan her top tehlike oldu. Haftaya ilk 11'de değişiklik bekliyoruz.`,
    `Yönetim sabırlı olabilir ama tribün reaksiyon istiyor. Toparlanmak zorundayız.`,
  ];

  const pool = won ? fanWinLines : drew ? fanDrawLines : fanLossLines;
  const fanHandles = [
    { author: 'Tribün Ruhu', handle: `@tribun_${clubShort}` },
    { author: '12. Adam Analiz', handle: `@kale_arkasi_${(week % 9) + 1}` },
    { author: 'Kombine 1907', handle: `@forma_aski_${(seasonNumber % 7) + 1}` },
  ];

  fanHandles.forEach((fan, idx) => {
    const counterReaction =
      idx === 2 && !won
        ? `Yine de pes etmek yok, önümüzdeki hafta ${clubName} geri dönecektir.`
        : pool[(idx + week) % pool.length];
    posts.push({
      id: `media_fan_s${seasonNumber}_w${week}_${idx}`,
      week,
      type: 'FAN_REACTION',
      authorName: fan.author,
      handle: fan.handle,
      sentiment: won ? 'POSITIVE' : idx === 2 ? 'MIXED' : drew ? 'MIXED' : 'CRITICAL',
      body: counterReaction,
      likes: 140 + Math.floor(rng() * 1900),
      reposts: 18 + Math.floor(rng() * 290),
    });
  });

  return posts;
}

// =========================================================================
// 4. KİŞİLİKLİ TRANSFER PAZARLIKLARI
// =========================================================================

export interface NegotiationPersonalityProfile {
  trait: PlayerNegotiationPersonality;
  labelTr: string;
  labelEn: string;
  stanceQuoteTr: string;
  wageMultiplier: number;
  prestigeBonusThreshold: number; // negative lowers prestige gate, positive raises it
  bonusSensitivity: number; // >1 likes goal/signing bonuses more
}

const PERSONALITY_PROFILES: Record<
  PlayerNegotiationPersonality,
  Omit<NegotiationPersonalityProfile, 'trait'>
> = {
  MONEY_DRIVEN: {
    labelTr: 'Finans Odaklı',
    labelEn: 'Money-Driven',
    stanceQuoteTr: 'Menajeri en yüksek haftalık maaşı ve imza parasını masada ilk şart olarak görüyor.',
    wageMultiplier: 1.16,
    prestigeBonusThreshold: -3,
    bonusSensitivity: 1.25,
  },
  TROPHY_HUNTER: {
    labelTr: 'Kupa & ŞL Avcısı',
    labelEn: 'Trophy Hunter',
    stanceQuoteTr: 'Şampiyonluk ve Avrupa hedefi olan yüksek prestijli kulüplerde maaşında %10 indirime gidebilir.',
    wageMultiplier: 0.9,
    prestigeBonusThreshold: 5,
    bonusSensitivity: 1.0,
  },
  MINUTES_SEEKER: {
    labelTr: 'İlk 11 Garantisi İsteyen',
    labelEn: 'Minutes Seeker',
    stanceQuoteTr: 'Maaştan çok sahada düzenli forma şansı ve düşük serbest kalma maddesi talep ediyor.',
    wageMultiplier: 0.96,
    prestigeBonusThreshold: -4,
    bonusSensitivity: 1.15,
  },
  LOYAL_VETERAN: {
    labelTr: 'İstikrar & Sadakat Odaklı',
    labelEn: 'Loyal Pro',
    stanceQuoteTr: 'Uzun vadeli güven veren projelerde dengeli maaş ve saygılı pazarlık bekler.',
    wageMultiplier: 1.0,
    prestigeBonusThreshold: 0,
    bonusSensitivity: 0.95,
  },
};

export function getPlayerNegotiationPersonality(
  player: Pick<Player, 'id' | 'age' | 'ovr' | 'weeklyWage'>,
  targetClubReputation?: number
): NegotiationPersonalityProfile {
  const rng = createRng(`neg_pers:${player.id}`);
  const roll = rng();

  let trait: PlayerNegotiationPersonality;
  if (player.age >= 30 && roll < 0.45) {
    trait = 'LOYAL_VETERAN';
  } else if (player.age <= 24 && roll < 0.52) {
    trait = 'MINUTES_SEEKER';
  } else if (player.ovr >= 78 && roll < 0.65) {
    trait = 'TROPHY_HUNTER';
  } else if (roll < 0.5) {
    trait = 'MONEY_DRIVEN';
  } else {
    const list: PlayerNegotiationPersonality[] = [
      'MONEY_DRIVEN',
      'TROPHY_HUNTER',
      'MINUTES_SEEKER',
      'LOYAL_VETERAN',
    ];
    trait = list[Math.floor(roll * list.length) % list.length];
  }

  const base = PERSONALITY_PROFILES[trait];
  let effectiveWageMult = base.wageMultiplier;
  // Trophy hunter gives extra discount to high-reputation clubs (>=78)
  if (trait === 'TROPHY_HUNTER' && targetClubReputation !== undefined) {
    effectiveWageMult = targetClubReputation >= 78 ? 0.88 : targetClubReputation < 68 ? 1.14 : 0.96;
  }

  return {
    trait,
    ...base,
    wageMultiplier: effectiveWageMult,
  };
}

// =========================================================================
// 5. REGEN (ALTYAPI) DUYGUSAL HİKAYELERİ
// =========================================================================

export function generateRegenBackstory(
  player: Pick<Player, 'id' | 'realName' | 'age' | 'naturalRole' | 'potential'>,
  clubName: string,
  retiredLegendName?: string | null,
  seasonNumber = 2
): string {
  const rng = createRng(`regen_story:${player.id}:s${seasonNumber}`);
  const cleanClub = sanitizePlainText(clubName, 40) || 'Kulüp';
  const cleanPlayer = sanitizeNameValue(player.realName, 'Genç Yetenek');
  const cleanLegend = retiredLegendName ? sanitizeNameValue(retiredLegendName, '') : '';

  const roleNotes: Record<string, string> = {
    GK: 'refleksleri ve kaleci antrenmanlarındaki soğukkanlılığıyla',
    CB: 'ikili mücadele sertliği ve geriden oyun kurma vizyonuyla',
    LB: 'bitmeyen çizgi koşuları ve sol ayak ortalarıyla',
    RB: 'savunma-hücum dengesi ve enerjisiyle',
    CDM: 'top kapma zamanlaması ve saha görüşüyle',
    CM: 'pas temposu ve merkez kontrolüyle',
    CAM: 'dar alanda kilit pasları ve şut tehdidiyle',
    LW: 'patlayıcı driplingi ve içe kat eden süratiyle',
    RW: 'birebir çalımları ve ters ayak vuruşlarıyla',
    ST: 'ceza sahası içgüdüsü ve bitiriciliğiyle',
  };

  const roleNote = roleNotes[player.naturalRole] ?? 'sahadaki özverisiyle';

  if (cleanLegend) {
    const templates = [
      `${cleanLegend} formayı astıktan hemen sonra akademiden yükselen ${player.age} yaşındaki ${cleanPlayer}, ${roleNote} ${cleanClub} tribünlerine "yeni efsane geliyor" dedirtiyor.`,
      `${cleanClub} altyapısında ${cleanLegend} posterleriyle büyüyen ${cleanPlayer}, idolünün vedasının ardından A takım kadrosuna (${player.potential} POT) yükseldi.`,
    ];
    return templates[Math.floor(rng() * templates.length)];
  }

  const genericTemplates = [
    `10 yaşından beri ${cleanClub} tesislerinin kapısından ayrılmayan ${cleanPlayer}, ${roleNote} akademi hocalarını mest ederek A takıma çağrıldı.`,
    `Bölgesel turnuvalarda keşfedilip ${cleanClub} akademisine kazandırılan ${cleanPlayer}, ${roleNote} gelecek yılların kilit ismi olmaya aday (${player.potential} POT).`,
    `Yağmurlu sabah idmanlarında ekstra şut çalışmasıyla bilinen ${cleanPlayer}, ${cleanClub} camiasının yeni gözbebeği olarak A takıma adım attı.`,
  ];
  return genericTemplates[Math.floor(rng() * genericTemplates.length)];
}

// =========================================================================
// 6. DERBİ VE KRİZ ATMOSFERİ SENARYOLARI
// =========================================================================

export function generatePreMatchScenario(input: {
  club: Club;
  oppClub: Club;
  week: number;
  seasonNumber: number;
  derbyLabel: string | null;
  standingsRank: number;
  totalClubs: number;
  winlessStreak: number;
  licenseMode: LicenseMode;
}): PreMatchScenario | null {
  const {
    club,
    oppClub,
    week,
    seasonNumber,
    derbyLabel,
    standingsRank,
    totalClubs,
    winlessStreak,
    licenseMode,
  } = input;

  const oppName = sanitizePlainText(getClubDisplayName(oppClub, licenseMode), 38);
  const clubName = sanitizePlainText(getClubDisplayName(club, licenseMode), 38);

  if (derbyLabel) {
    const bonusCost = Math.min(Math.max(150_000, Math.round(club.cashBalance * 0.03)), 850_000);
    return {
      id: `scen_derby_s${seasonNumber}_w${week}`,
      week,
      type: 'DERBY',
      title: `${derbyLabel} Özel Atmosferi`,
      description: `Şehirde derbi ateşi yanıyor! Yönetim ve taraftar grupları ${oppName} maçından önce soyunma odasına özel bir mesaj gönderdi. Nasıl bir hamle yapacaksın?`,
      choices: [
        {
          id: 'derby_bonus',
          label: `Galibiyet Primi Vaat Et (-${Math.round(bonusCost / 1000)}K€ kasa)`,
          hint: 'Moral +8 · Yönetim güveni +2 · Galibiyette ekstra etki',
          moraleDelta: 8,
          cashDelta: -bonusCost,
          confidenceDelta: 2,
          resultNote: `Takıma €${Math.round(bonusCost / 1000)}K değerinde derbi galibiyet primi açıklandı; soyunma odasında motivasyon zirvede!`,
        },
        {
          id: 'derby_rally',
          label: 'Taraftar Açık İdmanı Düzenle',
          hint: 'Moral +5 · Kasa masrafı yok · Risk sıfır',
          moraleDelta: 5,
          cashDelta: 0,
          confidenceDelta: 1,
          resultNote: `${clubName} taraftarları son idmanda meşalelerle takımı uğurladı; oyuncular maça kenetlendi.`,
        },
        {
          id: 'derby_calm',
          label: 'Kampa Kapanıp Baskıyı Azalt',
          hint: 'Moral +3 · Yönetim güveni +3 (soğukkanlı liderlik)',
          moraleDelta: 3,
          cashDelta: 0,
          confidenceDelta: 3,
          resultNote: 'Takım medya gürültüsünden izole edilip taktik analiz kampına alındı.',
        },
      ],
    };
  }

  const inRelegationOrBelowTarget = standingsRank >= Math.max(10, totalClubs - 4);
  if (club.boardConfidence < 48 || winlessStreak >= 3 || (week >= 8 && inRelegationOrBelowTarget && week % 3 === 0)) {
    return {
      id: `scen_crisis_s${seasonNumber}_w${week}`,
      week,
      type: 'CRISIS',
      title: 'Kriz Masası & Taraftar Baskısı',
      description: `Son haftalardaki puan kayıpları sonrası ${clubName} tesislerinde tansiyon yükseldi. ${oppName} maçı öncesi acil bir liderlik adımı gerekiyor:`,
      choices: [
        {
          id: 'crisis_meeting',
          label: 'Kaptanlarla Kriz Toplantısı Yap',
          hint: 'Moral +7 · Yönetim güveni +3',
          moraleDelta: 7,
          cashDelta: 0,
          confidenceDelta: 3,
          resultNote: 'Kaptanlarla yapılan açık yüzleşme sonrası soyunma odasındaki gerginlik yerini odaklanmaya bıraktı.',
        },
        {
          id: 'crisis_guarantee',
          label: 'Yönetime 3 Puan Sözü Ver',
          hint: 'Moral +4 · Yönetim güveni +5 (kazanamazsan baskı artar)',
          moraleDelta: 4,
          cashDelta: 0,
          confidenceDelta: 5,
          resultNote: 'Yönetim kuruluna net zafer sözü verildi; basın önünde kredi tazelendi.',
        },
        {
          id: 'crisis_discipline',
          label: 'Katı Disiplin & Ekstra Kondisyon',
          hint: 'Moral -2 · Disiplin ve kondisyon +3',
          moraleDelta: -2,
          cashDelta: 0,
          confidenceDelta: 2,
          resultNote: 'Çift idman ve katı disiplin kararı sonrası kadro ciddiyet seviyesini yükseltti.',
        },
      ],
    };
  }

  return null;
}

export function resolvePreMatchScenario(
  club: Club,
  choice: PreMatchScenarioChoice
): { updatedClub: Club; note: string } {
  const updatedPlayers = club.players.map((p) => ({
    ...p,
    morale: Math.max(20, Math.min(99, p.morale + choice.moraleDelta)),
    condition:
      choice.id === 'crisis_discipline'
        ? Math.max(40, Math.min(99, p.condition + 3))
        : p.condition,
  }));

  const updatedClub: Club = {
    ...club,
    cashBalance: club.cashBalance + choice.cashDelta,
    boardConfidence: Math.max(5, Math.min(99, club.boardConfidence + choice.confidenceDelta)),
    players: updatedPlayers,
  };

  return { updatedClub, note: choice.resultNote };
}

// =========================================================================
// 7. EKONOMİ & ZORLUK DENGESİ (Stadyum Gideri, Vergi, Şampiyonluk Zammı)
// =========================================================================

export interface WeeklyClubFinanceBreakdown {
  weeklyWages: number;
  stadiumUpkeep: number;
  taxAmount: number;
  netOperatingExpense: number;
}

function inferLeagueTier(leagueId: LeagueId): 1 | 2 | 3 {
  const meta = getLeagueMeta(leagueId);
  if (meta.countryEn.includes('Tier 3') || meta.countryEn.includes('Tier 4') || meta.marketScale < 0.35) return 3;
  if (meta.countryEn.includes('Tier 2') || meta.marketScale < 0.7) return 2;
  return 1;
}

export function computeWeeklyClubFinances(
  club: Club,
  gateRevenue: number,
  leagueId: LeagueId,
  seasonNumber = 1
): WeeklyClubFinanceBreakdown {
  const weeklyWages = club.players.reduce((s, p) => s + p.weeklyWage, 0);
  const metaTier = inferLeagueTier(leagueId);
  const tierFactor = metaTier === 1 ? 1.15 : metaTier === 2 ? 0.85 : 0.65;

  // Realistic stadium maintenance & matchday security/staff upkeep scaled by capacity + reputation
  const stadiumUpkeep = Math.round(
    (club.stadiumCapacity * 3.4 + club.reputation * 950) * tierFactor
  );

  // Progressive tax: 18% gate tax + solidarity wealth tax when cash hoards exceed €22M
  const gateTax = Math.round(Math.max(0, gateRevenue) * 0.18);
  const surplusCash = Math.max(0, club.cashBalance - 22_000_000);
  const luxuryWealthTax = Math.round(surplusCash * (0.008 + Math.min(0.006, (seasonNumber - 1) * 0.0005)));
  const taxAmount = gateTax + luxuryWealthTax;

  return {
    weeklyWages,
    stadiumUpkeep,
    taxAmount,
    netOperatingExpense: weeklyWages + stadiumUpkeep + taxAmount,
  };
}

export function applyChampionSalaryInflation(club: Club, finalRank: number): Club {
  // Players demand realistic raises after championships or European finishes so cash doesn't snowball endlessly
  const raiseRate = finalRank === 1 ? 0.14 : finalRank <= 3 ? 0.07 : finalRank <= 6 ? 0.03 : 0;
  if (raiseRate === 0) return club;

  let newTotalWage = 0;
  const nextPlayers = club.players.map((p) => {
    const perfFactor = p.goals + p.assists >= 10 || p.ovr >= 78 ? 1.25 : 0.85;
    const nextWage = Math.round(p.weeklyWage * (1 + raiseRate * perfFactor));
    newTotalWage += nextWage;
    return {
      ...p,
      weeklyWage: nextWage,
    };
  });

  return {
    ...club,
    wageBudgetWeekly: Math.max(club.wageBudgetWeekly, Math.round(newTotalWage * 1.12)),
    players: nextPlayers,
  };
}

// =========================================================================
// 8. YAPAY ZEKA TRANSFER DENGESİ (10-15+ Sezonluk Akış İçin Koruma)
// =========================================================================

const POSITION_MIN_QUOTAS: Record<PositionGroup, number> = {
  GK: 2,
  DEF: 6,
  MID: 5,
  FWD: 4,
};

const POSITION_MAX_QUOTAS: Record<PositionGroup, number> = {
  GK: 3,
  DEF: 9,
  MID: 8,
  FWD: 7,
};

function countByPosition(players: Player[]): Record<PositionGroup, number> {
  const counts: Record<PositionGroup, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  for (const p of players) {
    counts[p.positionGroup] = (counts[p.positionGroup] ?? 0) + 1;
  }
  return counts;
}

/**
 * Sezon geçişlerinde YZ kulüplerinin birbirleriyle bütçe ve pozisyon kotasına uygun,
 * lig seviyesine göre OVR tavanlı dengeli transferler yapmasını sağlar.
 * Kullanıcının kulübünden asla habersiz oyuncu almaz.
 */
export function runBalancedAiTransferWindow(
  clubs: Club[],
  leagueId: LeagueId,
  seasonNumber: number,
  userClubId: string | null
): { updatedClubs: Club[]; dealsCompleted: number } {
  if (clubs.length < 4) return { updatedClubs: clubs, dealsCompleted: 0 };

  const rng = createRng(`ai_window_s${seasonNumber}_${leagueId}`);
  const tier = inferLeagueTier(leagueId);
  const maxLeagueOvr = tier === 1 ? 92 : tier === 2 ? 79 : 74;

  const working = clubs.map((c) => ({ ...c, players: [...c.players] }));
  let dealsCompleted = 0;
  const maxDeals = Math.min(8, Math.floor(clubs.length / 2));

  // Identify buyers needing positions and sellers with surplus in that position
  for (let i = 0; i < working.length && dealsCompleted < maxDeals; i++) {
    const buyer = working[(i + seasonNumber) % working.length];
    if (buyer.id === userClubId) continue;
    if (buyer.transferBudget < 1_200_000 || buyer.players.length >= 26) continue;

    const buyerCounts = countByPosition(buyer.players);
    const neededPos = (['GK', 'DEF', 'MID', 'FWD'] as PositionGroup[]).find(
      (pg) => buyerCounts[pg] <= POSITION_MIN_QUOTAS[pg] || (buyerCounts[pg] < POSITION_MAX_QUOTAS[pg] && rng() < 0.35)
    );
    if (!neededPos) continue;

    // Look for a fitting player in another AI club with surplus in neededPos
    const sellerCandidates = working.filter((s) => {
      if (s.id === buyer.id || s.id === userClubId) return false;
      const sc = countByPosition(s.players);
      return sc[neededPos] > POSITION_MIN_QUOTAS[neededPos] + 1 && s.players.length >= 19;
    });
    if (sellerCandidates.length === 0) continue;

    const seller = sellerCandidates[Math.floor(rng() * sellerCandidates.length)];
    const eligiblePlayers = seller.players.filter((p) => {
      const feeEst = Math.round(p.marketValue * 1.12);
      const realisticOvr = p.ovr <= Math.min(maxLeagueOvr, buyer.reputation + 8);
      const affordable = feeEst <= buyer.transferBudget * 0.72 && feeEst <= buyer.cashBalance * 0.55;
      return p.positionGroup === neededPos && p.age <= 32 && realisticOvr && affordable && !p.isOnLoan;
    });
    if (eligiblePlayers.length === 0) continue;

    eligiblePlayers.sort((a, b) => b.ovr - a.ovr);
    const target = eligiblePlayers[Math.min(eligiblePlayers.length - 1, Math.floor(rng() * Math.min(3, eligiblePlayers.length)))];
    const fee = Math.round(target.marketValue * (1.05 + rng() * 0.15));

    // Check buyer weekly wage budget safety
    const buyerCurrentWages = buyer.players.reduce((s, p) => s + p.weeklyWage, 0);
    if (buyerCurrentWages + target.weeklyWage > buyer.wageBudgetWeekly * 1.05) continue;

    seller.players = seller.players.filter((p) => p.id !== target.id);
    seller.cashBalance += fee;
    seller.transferBudget += Math.round(fee * 0.6);

    buyer.players.push({
      ...target,
      contractYears: 3,
      morale: Math.min(92, target.morale + 5),
    });
    buyer.transferBudget = Math.max(0, buyer.transferBudget - fee);
    buyer.cashBalance = Math.max(0, buyer.cashBalance - fee);
    dealsCompleted++;
  }

  return { updatedClubs: working, dealsCompleted };
}

// =========================================================================
// 9. KOVULMA GERİLİMİ (BEKLENTİ ÖLÇEKLİ YÖNETİM GÜVENİ)
// =========================================================================

export function computeExpectationConfidenceDelta(input: {
  club: Club;
  rank: number;
  totalClubs: number;
  won: boolean;
  drew: boolean;
  goalDiff: number;
  isDerby: boolean;
}): number {
  const { club, rank, totalClubs, won, drew, goalDiff, isDerby } = input;
  // Expected ceiling rank scales with club reputation
  const expectedTopRank =
    club.reputation >= 82 ? 2 : club.reputation >= 75 ? 4 : club.reputation >= 66 ? 8 : Math.ceil(totalClubs * 0.72);
  const underperforming = rank > expectedTopRank + 2;

  if (won) {
    let delta = 3;
    if (isDerby) delta += 2;
    if (goalDiff >= 3) delta += 1;
    if (club.reputation >= 80 && rank > 3) delta -= 1; // Giants get slightly less euphoria for routine wins
    return delta;
  }

  if (drew) {
    if (club.reputation >= 80 && rank > 2) return -2;
    if (underperforming) return -1;
    return 0;
  }

  // Loss
  let lossDelta = -4;
  if (club.reputation >= 80) lossDelta -= 2; // High expectation club punishes defeats harder
  if (underperforming) lossDelta -= 2;
  if (isDerby) lossDelta -= 2;
  if (goalDiff <= -3) lossDelta -= 2;
  return lossDelta;
}
