import { computePlayerMarketValue, computePlayerWeeklyWage, getLeagueLabel } from './database';
import { createRng } from './rng';
import {
  Club,
  LeagueId,
  NationalTeam,
  Player,
  PlayerAppearance,
  PlayerArchetype,
  PlayerAttributes,
  PlayerCareerMilestone,
  PlayerCareerOffer,
  PlayerCareerState,
  PlayerKeyMomentKind,
  PlayerKeyMomentOption,
  PlayerKeyMomentPrompt,
  PlayerRole,
  PlayerSquadRole,
  PositionGroup,
  TacticsConfig,
  TrainingFocus,
} from './types';

export interface ArchetypeDef {
  id: PlayerArchetype;
  labelTr: string;
  labelEn: string;
  descTr: string;
  recommendedRoles: PlayerRole[];
  secondaryRoles: PlayerRole[];
  bonusAttrs: Partial<PlayerAttributes>;
}

export const PLAYER_ARCHETYPES: ArchetypeDef[] = [
  {
    id: 'POACHER',
    labelTr: 'Bitirici Golcü',
    labelEn: 'Clinical Poacher',
    descTr: 'Ceza sahasında soğukkanlı son vuruş ve pozisyon alma ustası.',
    recommendedRoles: ['ST'],
    secondaryRoles: ['LW', 'RW'],
    bonusAttrs: { shooting: 8, pace: 4, physical: 3 },
  },
  {
    id: 'PLAYMAKER',
    labelTr: 'Oyun Kurucu Maestro',
    labelEn: 'Deep & Advanced Playmaker',
    descTr: 'Ara paslar, vizyon ve teknik pas kalitesiyle oyunu yönlendirir.',
    recommendedRoles: ['CAM', 'CM'],
    secondaryRoles: ['CDM', 'LW'],
    bonusAttrs: { passing: 8, dribbling: 6, stamina: 2 },
  },
  {
    id: 'SPEED_WINGER',
    labelTr: 'Süratli Kanat',
    labelEn: 'Explosive Winger',
    descTr: 'Patlayıcı hız ve bire bir adam eksiltmeyle savunmayı açar.',
    recommendedRoles: ['LW', 'RW'],
    secondaryRoles: ['CAM', 'ST'],
    bonusAttrs: { pace: 9, dribbling: 7, shooting: 2 },
  },
  {
    id: 'BOX_TO_BOX',
    labelTr: 'Çift Yönlü Orta Saha',
    labelEn: 'Box-to-Box Engine',
    descTr: '90 dakika dinmeyen dayanıklılık, top kapma ve ceza sahası koşuları.',
    recommendedRoles: ['CM', 'CDM'],
    secondaryRoles: ['CAM', 'RB'],
    bonusAttrs: { stamina: 9, defending: 5, passing: 4 },
  },
  {
    id: 'BALL_PLAYING_CB',
    labelTr: 'Pasör Savunmacı',
    labelEn: 'Ball-Playing Defender',
    descTr: 'Hava toplarında hakimiyet, keskin müdahale ve geriden oyun kurma.',
    recommendedRoles: ['CB', 'LB', 'RB'],
    secondaryRoles: ['CDM'],
    bonusAttrs: { defending: 9, physical: 6, passing: 4 },
  },
  {
    id: 'SWEEPER_KEEPER',
    labelTr: 'Modern Libero Kaleci',
    labelEn: 'Sweeper Keeper',
    descTr: 'Refleks kurtarışlar, bire birde açıyı kapatma ve uzun dağıtım.',
    recommendedRoles: ['GK'],
    secondaryRoles: [],
    bonusAttrs: { goalkeeping: 12, passing: 3 },
  },
];

function roleGroup(role: PlayerRole): PositionGroup {
  if (role === 'GK') return 'GK';
  if (role === 'CB' || role === 'LB' || role === 'RB') return 'DEF';
  if (role === 'CDM' || role === 'CM' || role === 'CAM') return 'MID';
  return 'FWD';
}

export interface CreateWonderkidParams {
  firstName: string;
  lastName: string;
  nationality: string;
  role: PlayerRole;
  archetype: PlayerArchetype;
  shirtNumber: number;
  club: Club;
  leagueId: LeagueId;
  appearance: PlayerAppearance;
}

export function createWonderkidCareer(params: CreateWonderkidParams): {
  player: Player;
  career: PlayerCareerState;
} {
  const arch = PLAYER_ARCHETYPES.find((a) => a.id === params.archetype) ?? PLAYER_ARCHETYPES[0];
  const baseOvr = Math.max(66, Math.min(73, Math.round(params.club.reputation * 0.84)));
  const potential = Math.max(88, Math.min(95, baseOvr + 21));
  const grp = roleGroup(params.role);

  const baseAttrs: PlayerAttributes = {
    pace: grp === 'GK' ? 46 : baseOvr + (grp === 'FWD' ? 4 : 1),
    shooting: grp === 'GK' ? 28 : grp === 'FWD' ? baseOvr + 3 : grp === 'MID' ? baseOvr - 4 : baseOvr - 12,
    passing: grp === 'MID' ? baseOvr + 3 : grp === 'GK' ? 58 : baseOvr - 3,
    dribbling: grp === 'GK' ? 40 : grp === 'FWD' || grp === 'MID' ? baseOvr + 2 : baseOvr - 8,
    defending: grp === 'DEF' ? baseOvr + 4 : grp === 'MID' ? baseOvr - 5 : baseOvr - 24,
    physical: baseOvr - 4,
    stamina: baseOvr + 2,
    goalkeeping: grp === 'GK' ? baseOvr + 5 : 14,
  };

  for (const [k, delta] of Object.entries(arch.bonusAttrs)) {
    const attrKey = k as keyof PlayerAttributes;
    baseAttrs[attrKey] = Math.max(15, Math.min(94, baseAttrs[attrKey] + (delta ?? 0)));
  }

  const fullName = `${params.firstName.trim()} ${params.lastName.trim()}`.trim() || 'Genç Yetenek';
  const shortName = `${params.firstName.trim().slice(0, 1).toUpperCase()}. ${params.lastName.trim() || 'Yıldız'}`;
  const marketValue = computePlayerMarketValue(baseOvr, 17, potential);
  const weeklyWage = computePlayerWeeklyWage(baseOvr, 17, marketValue);

  const player: Player = {
    id: `pc_wk_${params.club.id}_${params.shirtNumber}`,
    fictionalName: shortName,
    realName: fullName,
    age: 17,
    nationality: params.nationality,
    naturalRole: params.role,
    positionGroup: grp,
    ovr: baseOvr,
    potential,
    growthProgress: 0,
    condition: 96,
    morale: 84,
    sharpness: 82,
    injuredWeeks: 0,
    injuryName: null,
    marketValue,
    weeklyWage,
    contractYears: 4,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    shirtNumber: params.shirtNumber,
    attributes: baseAttrs,
    trainingFocus: grp === 'GK' ? 'GOALKEEPING' : grp === 'FWD' ? 'FINISHING' : grp === 'MID' ? 'PLAYMAKING' : grp === 'DEF' ? 'DEFENSE' : 'BALANCED',
    appearance: params.appearance,
    releaseClause: Math.round(marketValue * 2.4),
    secondaryRoles: arch.secondaryRoles.filter((r) => r !== params.role),
  };

  const goalTarget = grp === 'FWD' ? 10 : grp === 'MID' ? 6 : 2;
  const career: PlayerCareerState = {
    playerId: player.id,
    clubId: params.club.id,
    leagueId: params.leagueId,
    origin: 'CREATED_WONDERKID',
    archetype: arch.id,
    managerTrust: 52,
    squadRole: 'ROTATION',
    coachCrisisActive: false,
    coachPromise: null,
    agentName: 'Murat Demirhan (Apex Pro Agency)',
    agentTrust: 70,
    transferRequestStatus: 'NONE',
    incomingOffers: [],
    weeklyTrainingFocus: player.trainingFocus,
    personalFunds: 35_000,
    privateCoachLevel: 0,
    matchesPlayed: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    careerGoals: 0,
    careerAssists: 0,
    careerMatches: 0,
    recentRatings: [],
    seasonGoalTarget: goalTarget,
    nationalCallUp: false,
    nationalTeamId: null,
    internationalCaps: 0,
    internationalGoals: 0,
    milestones: [
      {
        id: 'ms_debut',
        seasonNumber: 1,
        week: 1,
        title: 'Profesyonel Sözleşme',
        detail: `${params.club.realName} A Takım kadrosuna 17 yaşında katıldı.`,
        category: 'DEBUT',
      },
    ],
    retired: false,
  };

  return { player, career };
}

export function inferArchetypeForPlayer(player: Player): PlayerArchetype {
  if (player.naturalRole === 'GK') return 'SWEEPER_KEEPER';
  if (player.naturalRole === 'CB' || player.naturalRole === 'LB' || player.naturalRole === 'RB') return 'BALL_PLAYING_CB';
  if (player.naturalRole === 'LW' || player.naturalRole === 'RW') return 'SPEED_WINGER';
  if (player.naturalRole === 'CAM' || player.naturalRole === 'CM') {
    return player.attributes.defending >= player.attributes.passing ? 'BOX_TO_BOX' : 'PLAYMAKER';
  }
  if (player.naturalRole === 'CDM') return 'BOX_TO_BOX';
  return 'POACHER';
}

export function createExistingStarCareer(
  player: Player,
  club: Club,
  leagueId: LeagueId
): PlayerCareerState {
  const clubAvgOvr =
    club.players.reduce((s, p) => s + p.ovr, 0) / Math.max(1, club.players.length);
  const diff = player.ovr - clubAvgOvr;
  const squadRole: PlayerSquadRole =
    diff >= 4 ? 'KEY_PLAYER' : diff >= -1 ? 'STARTER' : 'ROTATION';
  const managerTrust = squadRole === 'KEY_PLAYER' ? 80 : squadRole === 'STARTER' ? 68 : 54;
  const goalTarget =
    player.positionGroup === 'FWD'
      ? Math.max(10, Math.round((player.ovr - 58) * 0.72))
      : player.positionGroup === 'MID'
      ? Math.max(5, Math.round((player.ovr - 62) * 0.45))
      : 2;

  return {
    playerId: player.id,
    clubId: club.id,
    leagueId,
    origin: 'EXISTING_STAR',
    archetype: inferArchetypeForPlayer(player),
    managerTrust,
    squadRole,
    coachCrisisActive: false,
    coachPromise: null,
    agentName: 'Elena Vasquez (Continental Sports)',
    agentTrust: 75,
    transferRequestStatus: 'NONE',
    incomingOffers: [],
    weeklyTrainingFocus: player.trainingFocus,
    personalFunds: Math.max(120_000, player.weeklyWage * 8),
    privateCoachLevel: player.ovr >= 84 ? 1 : 0,
    matchesPlayed: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    careerGoals: Math.max(0, player.goals),
    careerAssists: Math.max(0, player.assists),
    careerMatches: 0,
    recentRatings: [],
    seasonGoalTarget: goalTarget,
    nationalCallUp: player.ovr >= 79,
    nationalTeamId: player.nationalTeamId ?? null,
    internationalCaps: player.ovr >= 82 ? Math.max(4, player.age - 18) : 0,
    internationalGoals: player.ovr >= 82 && player.positionGroup === 'FWD' ? 4 : 0,
    milestones: [
      {
        id: 'ms_star_start',
        seasonNumber: 1,
        week: 1,
        title: 'Yıldız Kariyer Başlangıcı',
        detail: `${club.realName} formasıyla 2026–27 sezonuna ${squadRole === 'KEY_PLAYER' ? 'kilit oyuncu' : 'ilk 11 adayı'} olarak başlıyor.`,
        category: 'DEBUT',
      },
    ],
    retired: false,
  };
}

export interface PlayerMatchdayPlan {
  status: 'STARTER' | 'BENCH' | 'RESERVE';
  subOnMinute: number | null;
}

export function determinePlayerMatchdayPlan(
  career: PlayerCareerState,
  club: Club,
  tactics: TacticsConfig,
  seed: number | string
): PlayerMatchdayPlan {
  const player = club.players.find((p) => p.id === career.playerId);
  if (!player || player.injuredWeeks > 0) {
    return { status: 'RESERVE', subOnMinute: null };
  }
  const inXI = tactics.slots.some((s) => s.playerId === player.id);
  if (inXI && career.managerTrust >= 35) {
    return { status: 'STARTER', subOnMinute: null };
  }
  if (career.squadRole === 'KEY_PLAYER' || (career.squadRole === 'STARTER' && career.managerTrust >= 52)) {
    return { status: 'STARTER', subOnMinute: null };
  }
  const rng = createRng(`pc_plan_${seed}_${career.matchesPlayed}`);
  if (career.managerTrust >= 34 || inXI || tactics.benchPlayerIds.includes(player.id)) {
    const subOnMinute = Math.round(54 + rng() * 18); // 54..72
    return { status: 'BENCH', subOnMinute };
  }
  // Low trust: mostly bench cameo or reserve
  if (rng() < 0.65) {
    return { status: 'BENCH', subOnMinute: Math.round(68 + rng() * 12) };
  }
  return { status: 'RESERVE', subOnMinute: null };
}

export function buildKeyMomentPrompt(
  kind: PlayerKeyMomentKind,
  minute: number,
  player: Player,
  opponentName: string,
  scoreDiff: number,
  seed: number | string
): PlayerKeyMomentPrompt {
  const rng = createRng(`km_${seed}_${minute}_${kind}`);
  const shootSkill = player.attributes.shooting;
  const passSkill = player.attributes.passing;
  const dribSkill = player.attributes.dribbling;
  const defSkill = player.attributes.defending;
  const paceSkill = player.attributes.pace;
  const clampPct = (v: number) => Math.max(28, Math.min(89, Math.round(v)));

  if (kind === 'FINISHING_1V1') {
    const options: PlayerKeyMomentOption[] = [
      {
        id: 'finesse',
        labelTr: 'Plase Köşeye',
        labelEn: 'Finesse Corner',
        hintTr: 'Teknik bitiricilikle uzak köşeyi yokla',
        hintEn: 'Place curled shot into far corner',
        actionType: 'FINESSE_SHOT',
        successChancePct: clampPct(38 + (shootSkill - 60) * 0.85 + (dribSkill - 60) * 0.25 + (rng() - 0.5) * 4),
      },
      {
        id: 'power',
        labelTr: 'Sert Yerden Vuruş',
        labelEn: 'Driven Power Shot',
        hintTr: 'Kaleciyi refleks hatasına zorla',
        hintEn: 'Low driven strike past the keeper',
        actionType: 'POWER_SHOT',
        successChancePct: clampPct(35 + (shootSkill - 60) * 0.78 + (player.attributes.physical - 60) * 0.35),
      },
      {
        id: 'layoff',
        labelTr: 'Boştaki Arkadaşına Bırak',
        labelEn: 'Square Pass Assist',
        hintTr: 'Kaleciyi üzerine çekip garanti gol pası ver',
        hintEn: 'Draw keeper and square for a tap-in',
        actionType: 'LAYOFF_PASS',
        successChancePct: clampPct(46 + (passSkill - 60) * 0.8 + (rng() - 0.5) * 4),
      },
    ];
    return {
      id: `km_${minute}_fin`,
      minute,
      kind,
      titleTr: `${minute}' Kritik An · Ceza Sahasında Bire Bir!`,
      titleEn: `${minute}' Key Moment · 1v1 Inside the Box!`,
      situationTr: `${opponentName} savunması arkaya sarktığını fark etmedi (${scoreDiff === 0 ? 'beraberlik anı' : scoreDiff > 0 ? 'farkı açma şansı' : 'geri dönüş fırsatı'}). Top ayağında!`,
      situationEn: `You broke clear against ${opponentName} with the goalkeeper closing down.`,
      options,
    };
  }

  if (kind === 'ATTACKING_BUILDUP') {
    const options: PlayerKeyMomentOption[] = [
      {
        id: 'through',
        labelTr: 'Savunma Arkasına Ara Pas',
        labelEn: 'Through Ball',
        hintTr: 'Forvet koşusunu savunma arkasında buluştur',
        hintEn: 'Thread pass behind the defensive line',
        actionType: 'THROUGH_BALL',
        successChancePct: clampPct(42 + (passSkill - 60) * 0.9),
      },
      {
        id: 'dribble',
        labelTr: 'Çalım At & İçeri Kat Et',
        labelEn: 'Beat Defender & Cut In',
        hintTr: 'Rakibi ekarte edip tehlikeli bölgeye gir',
        hintEn: 'Dribble past marker into shooting lane',
        actionType: 'DRIBBLE_CUT',
        successChancePct: clampPct(40 + (dribSkill - 60) * 0.75 + (paceSkill - 60) * 0.3),
      },
      {
        id: 'cross',
        labelTr: 'Adrese Teslim Orta / Pas',
        labelEn: 'Whipped Cross / Switch',
        hintTr: 'Uzak direğe yüksek isabetli servis',
        hintEn: 'Deliver curved ball toward far post',
        actionType: 'CROSS_BOX',
        successChancePct: clampPct(48 + (passSkill - 60) * 0.72),
      },
    ];
    return {
      id: `km_${minute}_bld`,
      minute,
      kind,
      titleTr: `${minute}' Kritik An · Hücum Organizasyonu`,
      titleEn: `${minute}' Key Moment · Attacking Transition`,
      situationTr: `${opponentName} orta sahası dengesiz yakalandı. Takımın gözleri sende — oyunu nasıl çözeceksin?`,
      situationEn: `${opponentName} is stretched on the counter. Pick your play.`,
      options,
    };
  }

  // DEFENSIVE_DUEL
  const options: PlayerKeyMomentOption[] = [
    {
      id: 'intercept',
      labelTr: 'Pas Yolunu Kes (Hamle)',
      labelEn: 'Anticipate & Intercept',
      hintTr: 'Erken okuma ile topu temiz kazan',
      hintEn: 'Read the pass and step ahead',
      actionType: 'INTERCEPT_STEP',
      successChancePct: clampPct(44 + (defSkill - 55) * 0.8 + (paceSkill - 60) * 0.2),
    },
    {
      id: 'contain',
      labelTr: 'Açıyı Kapat & Yavaşlat',
      labelEn: 'Jockey & Contain',
      hintTr: 'Risk almadan rakibi çizgiye sür',
      hintEn: 'Force attacker wide safely',
      actionType: 'CONTAIN_HOLD',
      successChancePct: clampPct(58 + (defSkill - 55) * 0.55),
    },
    {
      id: 'tackle',
      labelTr: 'Kayarak Müdahale',
      labelEn: 'Aggressive Slide Tackle',
      hintTr: 'Yüksek ödül ama faul riski taşır',
      hintEn: 'High reward ball win with foul risk',
      actionType: 'SLIDE_TACKLE',
      successChancePct: clampPct(38 + (defSkill - 55) * 0.85 + (player.attributes.physical - 60) * 0.3),
    },
  ];
  return {
    id: `km_${minute}_def`,
    minute,
    kind,
    titleTr: `${minute}' Kritik An · Savunma Düellosu`,
    titleEn: `${minute}' Key Moment · Defensive Duel`,
    situationTr: `${opponentName} tehlikeli bir kontra atak geliştiriyor. Rakip kanat oyuncusuyla bire bir kaldın!`,
    situationEn: `${opponentName} launches a fast break and you are 1v1 with the carrier.`,
    options,
  };
}

export interface KeyMomentOutcome {
  success: boolean;
  cue: 'GOAL' | 'SAVE' | 'ASSIST' | 'PASS_OK' | 'TACKLE_WON' | 'TURNOVER';
  scoredGoal: boolean;
  assisted: boolean;
  defAction: boolean;
  ratingDelta: number;
  summaryTr: string;
  summaryEn: string;
}

export function resolveKeyMomentChoice(
  prompt: PlayerKeyMomentPrompt,
  optionId: string,
  seed: number | string
): KeyMomentOutcome {
  const opt = prompt.options.find((o) => o.id === optionId) ?? prompt.options[0];
  const rng = createRng(`km_res_${seed}_${prompt.id}_${opt.id}`);
  const roll = rng() * 100;
  const success = roll <= opt.successChancePct;

  if (prompt.kind === 'FINISHING_1V1') {
    if (opt.actionType === 'LAYOFF_PASS') {
      return success
        ? {
            success: true,
            cue: 'ASSIST',
            scoredGoal: false,
            assisted: true,
            defAction: false,
            ratingDelta: 0.7,
            summaryTr: 'Harika pas! Takım arkadaşın boş kaleye yuvarladı — ASİST!',
            summaryEn: 'Clinical square pass for a teammate tap-in — ASSIST!',
          }
        : {
            success: false,
            cue: 'TURNOVER',
            scoredGoal: false,
            assisted: false,
            defAction: false,
            ratingDelta: -0.2,
            summaryTr: 'Savunma pas arasına girdi, fırsat kaçtı.',
            summaryEn: 'Defender cut out the square pass.',
          };
    }
    return success
      ? {
          success: true,
          cue: 'GOAL',
          scoredGoal: true,
          assisted: false,
          defAction: false,
          ratingDelta: 1.1,
          summaryTr: 'MEŞİN YUVARLAK AĞLARDA! Soğukkanlı vuruşla GOOOL!',
          summaryEn: 'BACK OF THE NET! Clinical finish for the GOAL!',
        }
      : {
          success: false,
          cue: 'SAVE',
          scoredGoal: false,
          assisted: false,
          defAction: false,
          ratingDelta: -0.1,
          summaryTr: 'Kaleci parmak uçlarıyla çıkardı! Çok yaklaştın.',
          summaryEn: 'Keeper fingertips parry it away — agonizingly close!',
        };
  }

  if (prompt.kind === 'ATTACKING_BUILDUP') {
    return success
      ? {
          success: true,
          cue: roll < opt.successChancePct * 0.48 ? 'ASSIST' : 'PASS_OK',
          scoredGoal: false,
          assisted: roll < opt.successChancePct * 0.48,
          defAction: false,
          ratingDelta: roll < opt.successChancePct * 0.48 ? 0.7 : 0.35,
          summaryTr:
            roll < opt.successChancePct * 0.48
              ? 'Savunmayı tek hamlede yarıp asist yaptın!'
              : 'Harika kilit pas ile takımını pozisyona soktun.',
          summaryEn: 'You unlocked the defense cleanly.',
        }
      : {
          success: false,
          cue: 'TURNOVER',
          scoredGoal: false,
          assisted: false,
          defAction: false,
          ratingDelta: -0.2,
          summaryTr: 'Rakip kademesi hamleni okudu ve topu kesti.',
          summaryEn: 'Opponent read your move and won possession.',
        };
  }

  return success
    ? {
        success: true,
        cue: 'TACKLE_WON',
        scoredGoal: false,
        assisted: false,
        defAction: true,
        ratingDelta: 0.45,
        summaryTr: 'Tertemiz müdahale! Tehlikeyi büyümeden önledin.',
        summaryEn: 'Clean defensive intervention stops the attack.',
      }
    : {
        success: false,
        cue: 'TURNOVER',
        scoredGoal: false,
        assisted: false,
        defAction: false,
        ratingDelta: -0.25,
        summaryTr: 'Rakip sıyrılmayı başardı — kademeden destek geldi.',
        summaryEn: 'Attacker slipped past — cover defender intervened.',
      };
}

export const PRIVATE_COACH_UPGRADE_COSTS: Record<1 | 2 | 3, number> = {
  1: 120_000,
  2: 380_000,
  3: 900_000,
};

export function upgradePrivateCoach(career: PlayerCareerState): {
  career: PlayerCareerState;
  ok: boolean;
  message: string;
} {
  if (career.privateCoachLevel >= 3) {
    return { career, ok: false, message: 'Özel performans koçu zaten maksimum seviyede (Sv. 3).' };
  }
  const nextLevel = (career.privateCoachLevel + 1) as 1 | 2 | 3;
  const cost = PRIVATE_COACH_UPGRADE_COSTS[nextLevel];
  if (career.personalFunds < cost) {
    return { career, ok: false, message: `Yetersiz kişisel bakiye (€${(cost / 1000).toFixed(0)}K gerekli).` };
  }
  return {
    career: {
      ...career,
      personalFunds: career.personalFunds - cost,
      privateCoachLevel: nextLevel,
    },
    ok: true,
    message: `Özel Bireysel Koçluk Seviye ${nextLevel} aktif edildi!`,
  };
}

export function applyPlayerWeeklyTraining(
  player: Player,
  career: PlayerCareerState,
  seed: number | string
): { player: Player; grewOvr: boolean } {
  const rng = createRng(`pc_train_${seed}_${career.matchesPlayed}_${player.ovr}`);
  const ageMult = player.age <= 20 ? 1.45 : player.age <= 24 ? 1.15 : player.age <= 28 ? 0.85 : 0.45;
  const coachMult = 1 + career.privateCoachLevel * 0.38;
  const focus = career.weeklyTrainingFocus;
  const delta = (0.14 + rng() * 0.08) * ageMult * coachMult;

  const updatedAttrs = { ...player.attributes };
  const bump = (k: keyof PlayerAttributes, amt = 1) => {
    if (updatedAttrs[k] < player.potential + 3) {
      updatedAttrs[k] = Math.min(97, updatedAttrs[k] + amt);
    }
  };

  let nextGrowth = player.growthProgress + delta;
  let nextOvr = player.ovr;
  let grewOvr = false;
  if (nextGrowth >= 1 && player.ovr < player.potential) {
    nextGrowth -= 1;
    nextOvr += 1;
    grewOvr = true;
    if (focus === 'FINISHING' || focus === 'ATTACK') bump('shooting', 1);
    else if (focus === 'PLAYMAKING') bump('passing', 1);
    else if (focus === 'DEFENSE') bump('defending', 1);
    else if (focus === 'PHYSICAL') bump('stamina', 1);
    else bump(player.positionGroup === 'GK' ? 'goalkeeping' : 'dribbling', 1);
  }

  const nextVal = computePlayerMarketValue(nextOvr, player.age, player.potential);
  return {
    player: {
      ...player,
      ovr: nextOvr,
      growthProgress: Number(nextGrowth.toFixed(3)),
      trainingFocus: focus,
      attributes: updatedAttrs,
      marketValue: nextVal,
      sharpness: Math.min(99, player.sharpness + 3),
      condition: focus === 'RECOVERY' ? Math.min(99, player.condition + 8) : Math.max(76, player.condition - 1),
    },
    grewOvr,
  };
}

export function generatePlayerCareerOffers(
  player: Player,
  career: PlayerCareerState,
  clubs: Club[],
  currentWeek: number,
  seed: number | string
): PlayerCareerOffer[] {
  const rng = createRng(`pc_offers_${seed}_${currentWeek}_${player.ovr}`);
  const eligibleClubs = clubs.filter(
    (c) =>
      c.id !== career.clubId &&
      Math.abs(c.reputation - player.ovr) <= 13
  );
  const pool =
    eligibleClubs.length >= 3
      ? eligibleClubs
      : clubs.filter((c) => c.id !== career.clubId);

  const ranked = [...pool].sort(
    (a, b) =>
      Math.abs(b.reputation - (player.ovr + 2)) - Math.abs(a.reputation - (player.ovr + 2)) * -1 + (rng() - 0.5) * 6
  );

  return ranked.slice(0, 3).map((c, idx) => {
    const repDiff = player.ovr - c.reputation;
    const promisedRole: PlayerSquadRole =
      repDiff >= 3 ? 'KEY_PLAYER' : repDiff >= -2 ? 'STARTER' : 'ROTATION';
    const wageBoost = career.transferRequestStatus === 'LOAN_REQUESTED' ? 1.05 : 1.25 + rng() * 0.2;
    const offeredWage = Math.round(player.weeklyWage * wageBoost);
    return {
      id: `pco_${c.id}_${currentWeek}_${idx}`,
      clubId: c.id,
      clubName: c.realName,
      leagueId: c.leagueId,
      clubReputation: c.reputation,
      offeredWage,
      contractYears: career.transferRequestStatus === 'LOAN_REQUESTED' ? 1 : 4,
      promisedRole,
      releaseClause: Math.round(player.marketValue * 2.2),
      signingBonus: Math.round(offeredWage * 4),
      expiresWeek: currentWeek + 4,
    };
  });
}

export function stepPlayerCareerAfterMatch(
  player: Player,
  career: PlayerCareerState,
  clubs: Club[],
  params: {
    rating: number;
    goals: number;
    assists: number;
    playedMinutes: number;
    isNationalMatch: boolean;
    currentWeek: number;
    seasonNumber: number;
  },
  seed: number | string
): {
  updatedPlayer: Player;
  updatedCareer: PlayerCareerState;
  trustDelta: number;
  newMilestones: PlayerCareerMilestone[];
} {
  const played = params.playedMinutes > 0;
  const rating = played ? params.rating : 6.0;
  const goalBonus = params.goals * Math.max(4_000, Math.round(player.weeklyWage * 0.15));
  const salaryEarned = player.weeklyWage + goalBonus;

  let trustDelta = 0;
  if (played) {
    if (rating >= 8.0) trustDelta = 6;
    else if (rating >= 7.2) trustDelta = 3;
    else if (rating >= 6.5) trustDelta = 1;
    else if (rating < 6.0) trustDelta = -5;
    else trustDelta = -2;
    if (params.goals > 0) trustDelta += params.goals * 2;
  } else {
    trustDelta = -1;
  }

  const nextTrust = Math.max(12, Math.min(99, career.managerTrust + trustDelta));
  const nextSquadRole: PlayerSquadRole =
    nextTrust >= 82 ? 'KEY_PLAYER' : nextTrust >= 60 ? 'STARTER' : nextTrust >= 36 ? 'ROTATION' : 'RESERVE';

  let coachCrisisActive = nextTrust < 40;
  let coachPromise = career.coachPromise ? { ...career.coachPromise } : null;
  const milestones = [...career.milestones];
  const newMilestones: PlayerCareerMilestone[] = [];

  const pushMilestone = (m: PlayerCareerMilestone) => {
    if (!milestones.some((x) => x.id === m.id)) {
      milestones.unshift(m);
      newMilestones.push(m);
    }
  };

  if (coachPromise && coachPromise.active && played) {
    coachPromise.matchesDone += 1;
    coachPromise.matchesRemaining = Math.max(0, coachPromise.matchesRemaining - 1);
    coachPromise.accumulatedRating += rating;
    coachPromise.accumulatedContrib += params.goals + params.assists;
    if (coachPromise.matchesRemaining === 0) {
      const avg = coachPromise.accumulatedRating / Math.max(1, coachPromise.matchesDone);
      const passed = avg >= coachPromise.minAvgRating || coachPromise.accumulatedContrib >= coachPromise.minGoalContrib;
      coachPromise.active = false;
      if (passed) {
        coachCrisisActive = false;
      }
    }
  } else if (coachCrisisActive && (!coachPromise || !coachPromise.active)) {
    coachPromise = {
      active: true,
      minAvgRating: 6.9,
      minGoalContrib: 2,
      matchesRemaining: 3,
      matchesDone: 0,
      accumulatedRating: 0,
      accumulatedContrib: 0,
      description: 'Önümüzdeki 3 maçta en az 6.9 ortalama puan veya 2 gol/asist katkısı üret.',
    };
  }

  const seasonGoals = career.seasonGoals + (params.isNationalMatch ? 0 : params.goals);
  const seasonAssists = career.seasonAssists + (params.isNationalMatch ? 0 : params.assists);
  const careerGoals = career.careerGoals + params.goals;
  const careerAssists = career.careerAssists + params.assists;
  const matchesPlayed = career.matchesPlayed + (played && !params.isNationalMatch ? 1 : 0);
  const careerMatches = career.careerMatches + (played ? 1 : 0);
  const recentRatings = played ? [rating, ...career.recentRatings].slice(0, 8) : career.recentRatings;

  if (careerGoals >= 1 && career.careerGoals === 0) {
    pushMilestone({
      id: 'ms_first_goal',
      seasonNumber: params.seasonNumber,
      week: params.currentWeek,
      title: 'İlk Profesyonel Gol',
      detail: `${params.seasonNumber}. sezonda resmi ağları ilk kez havalandırdı.`,
      category: 'GOAL',
    });
  }
  if (careerGoals >= 25 && career.careerGoals < 25) {
    pushMilestone({
      id: 'ms_25_goals',
      seasonNumber: params.seasonNumber,
      week: params.currentWeek,
      title: '25 Kariyer Golü Barajı',
      detail: 'Kariyerinde 25 resmi gol barajını geride bıraktı.',
      category: 'GOAL',
    });
  }
  if (careerMatches >= 50 && career.careerMatches < 50) {
    pushMilestone({
      id: 'ms_50_caps',
      seasonNumber: params.seasonNumber,
      week: params.currentWeek,
      title: '50 Resmi Maç',
      detail: 'Profesyonel kulüp ve milli forma altında 50. maçına çıktı.',
      category: 'DEBUT',
    });
  }

  const avgRecent =
    recentRatings.length > 0
      ? recentRatings.reduce((a, b) => a + b, 0) / recentRatings.length
      : 6.5;
  const nationalCallUp =
    career.nationalCallUp ||
    player.ovr >= 78 ||
    (player.ovr >= 74 && avgRecent >= 7.3 && seasonGoals >= 5);

  if (nationalCallUp && !career.nationalCallUp) {
    pushMilestone({
      id: 'ms_nat_callup',
      seasonNumber: params.seasonNumber,
      week: params.currentWeek,
      title: 'İlk A Milli Takım Daveti',
      detail: `${player.nationality} A Milli Takım kampına davet edildi.`,
      category: 'NATIONAL',
    });
  }

  let incomingOffers = career.incomingOffers.filter((o) => o.expiresWeek >= params.currentWeek);
  const wantsMove = career.transferRequestStatus !== 'NONE' || avgRecent >= 7.6;
  if (wantsMove && incomingOffers.length === 0 && params.currentWeek % 2 === 0) {
    incomingOffers = generatePlayerCareerOffers(player, career, clubs, params.currentWeek, seed);
  }

  return {
    updatedPlayer: {
      ...player,
      goals: player.goals + (params.isNationalMatch ? 0 : params.goals),
      assists: player.assists + (params.isNationalMatch ? 0 : params.assists),
    },
    updatedCareer: {
      ...career,
      managerTrust: nextTrust,
      squadRole: nextSquadRole,
      coachCrisisActive,
      coachPromise,
      personalFunds: career.personalFunds + salaryEarned,
      matchesPlayed,
      seasonGoals,
      seasonAssists,
      careerGoals,
      careerAssists,
      careerMatches,
      recentRatings,
      nationalCallUp,
      internationalCaps: career.internationalCaps + (params.isNationalMatch && played ? 1 : 0),
      internationalGoals: career.internationalGoals + (params.isNationalMatch ? params.goals : 0),
      incomingOffers,
      milestones,
    },
    trustDelta,
    newMilestones,
  };
}

export function acceptPlayerCareerOffer(
  player: Player,
  career: PlayerCareerState,
  offer: PlayerCareerOffer,
  clubs: Club[],
  seasonNumber: number,
  currentWeek: number
): {
  updatedClubs: Club[];
  updatedPlayer: Player;
  updatedCareer: PlayerCareerState;
} {
  const movedPlayer: Player = {
    ...player,
    weeklyWage: offer.offeredWage,
    contractYears: offer.contractYears,
    releaseClause: offer.releaseClause,
    goals: 0,
    assists: 0,
  };

  const updatedClubs = clubs.map((c) => {
    if (c.id === career.clubId) {
      return { ...c, players: c.players.filter((p) => p.id !== player.id) };
    }
    if (c.id === offer.clubId) {
      return { ...c, players: [movedPlayer, ...c.players.filter((p) => p.id !== movedPlayer.id)] };
    }
    return c;
  });

  const targetClub = updatedClubs.find((c) => c.id === offer.clubId);
  const leagueLabel = getLeagueLabel(offer.leagueId);
  const milestone: PlayerCareerMilestone = {
    id: `ms_tr_${offer.clubId}_${seasonNumber}_${currentWeek}`,
    seasonNumber,
    week: currentWeek,
    title: `${offer.clubName} İmzası`,
    detail: `${leagueLabel} ekibi ${targetClub?.realName ?? offer.clubName} ile ${offer.contractYears} yıllık sözleşme imzaladı.`,
    category: 'TRANSFER',
  };

  return {
    updatedClubs,
    updatedPlayer: movedPlayer,
    updatedCareer: {
      ...career,
      clubId: offer.clubId,
      leagueId: offer.leagueId,
      managerTrust: offer.promisedRole === 'KEY_PLAYER' ? 78 : offer.promisedRole === 'STARTER' ? 66 : 54,
      squadRole: offer.promisedRole,
      coachCrisisActive: false,
      coachPromise: null,
      transferRequestStatus: 'NONE',
      incomingOffers: [],
      seasonGoals: 0,
      seasonAssists: 0,
      personalFunds: career.personalFunds + offer.signingBonus,
      milestones: [milestone, ...career.milestones],
    },
  };
}

export function computeBallonDorStandingScore(player: Player, career: PlayerCareerState): number {
  const avgRating =
    career.recentRatings.length > 0
      ? career.recentRatings.reduce((a, b) => a + b, 0) / career.recentRatings.length
      : 6.5;
  return Math.round(
    player.ovr * 1.45 +
      career.seasonGoals * 3.1 +
      career.seasonAssists * 2.1 +
      (avgRating - 6.0) * 18 +
      career.internationalGoals * 2.5
  );
}

export function resolveNationalTeamForPlayer(
  player: Player,
  teams: NationalTeam[]
): NationalTeam | null {
  return (
    teams.find((t) => t.id === player.nationalTeamId) ??
    teams.find((t) => t.code === player.nationality) ??
    null
  );
}

export function retirePlayerCareer(
  career: PlayerCareerState,
  player: Player,
  seasonNumber: number,
  currentWeek: number
): PlayerCareerState {
  const summary = `${player.realName} (${player.age} yaş) ${career.careerMatches} resmi maç, ${career.careerGoals} gol ve ${career.careerAssists} asistle kramponlarını astı.`;
  return {
    ...career,
    retired: true,
    retirementNote: summary,
    milestones: [
      {
        id: `ms_retire_${seasonNumber}_${currentWeek}`,
        seasonNumber,
        week: currentWeek,
        title: 'Efsanevi Veda (Emeklilik)',
        detail: summary,
        category: 'AWARD',
      },
      ...career.milestones,
    ],
  };
}
