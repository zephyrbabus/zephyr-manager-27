import { computePlayerMarketValue, computePlayerWeeklyWage, generatePlayerAppearance } from './database';
import { createRng } from './rng';
import {
  Club,
  LeagueId,
  Player,
  PlayerAttributes,
  PlayerRole,
  PositionGroup,
  SponsorDeal,
  YouthAcademyProspect,
} from './types';

const FIRST_NAMES_BY_NAT: Record<string, string[]> = {
  TUR: ['Arda', 'Emirhan', 'Kerem', 'Yusuf', 'Berat', 'Kaan', 'Mert', 'Can'],
  ENG: ['Jude', 'Mason', 'Oliver', 'Ethan', 'Charlie', 'Alfie', 'Harry', 'Callum'],
  ESP: ['Pablo', 'Hugo', 'Mateo', 'Lucas', 'Daniel', 'Gavi', 'Mario', 'Sergio'],
  GER: ['Jonas', 'Lukas', 'Felix', 'Leon', 'Paul', 'Finn', 'Maximilian', 'Noah'],
  ITA: ['Matteo', 'Lorenzo', 'Alessandro', 'Federico', 'Davide', 'Nicolo', 'Marco', 'Simone'],
  FRA: ['Lucas', 'Enzo', 'Theo', 'Mathis', 'Hugo', 'Antoine', 'Nathan', 'Gabriel'],
  NED: ['Daan', 'Sem', 'Milan', 'Luuk', 'Tijn', 'Sander', 'Jesse', 'Bram'],
  POR: ['Joao', 'Tiago', 'Rafael', 'Diogo', 'Rodrigo', 'Martim', 'Goncalo', 'Duarte'],
  BEL: ['Arthur', 'Noah', 'Louis', 'Jules', 'Kobe', 'Seppe', 'Wout', 'Tibo'],
  USA: ['Tyler', 'Connor', 'Brandon', 'Caleb', 'Dylan', 'Owen', 'Mason', 'Cole'],
  KSA: ['Abdullah', 'Sultan', 'Faisal', 'Salman', 'Khalid', 'Nasser', 'Fahad', 'Rayan'],
};

const LAST_NAMES_BY_NAT: Record<string, string[]> = {
  TUR: ['Kaya', 'Yılmaz', 'Demir', 'Çelik', 'Aksoy', 'Arslan', 'Koç', 'Şahin'],
  ENG: ['Taylor', 'Wright', 'Walker', 'Bennett', 'Hughes', 'Carter', 'Green', 'Brooks'],
  ESP: ['Ruiz', 'Navarro', 'Moreno', 'Serrano', 'Ortega', 'Molina', 'Castro', 'Vidal'],
  GER: ['Weber', 'Hoffmann', 'Richter', 'Bauer', 'Klein', 'Krüger', 'Schäfer', 'Werner'],
  ITA: ['Rossi', 'Conti', 'Moretti', 'Esposito', 'Barbieri', 'Galli', 'Ferrara', 'Marini'],
  FRA: ['Laurent', 'Mercier', 'Roux', 'Fournier', 'Morel', 'Girard', 'Dupont', 'Chevalier'],
  NED: ['De Vries', 'Bakker', 'Jansen', 'Van Dijk', 'Visser', 'Smit', 'Meijer', 'Bos'],
  POR: ['Silva', 'Ferreira', 'Costa', 'Pereira', 'Martins', 'Sousa', 'Gomes', 'Almeida'],
  BEL: ['Peeters', 'Janssens', 'Maes', 'Mertens', 'Willems', 'Claes', 'Goossens', 'Wouters'],
  USA: ['Miller', 'Adams', 'Brooks', 'Turner', 'Morris', 'Reynolds', 'Palmer', 'Bennett'],
  KSA: ['Al-Dosari', 'Al-Harbi', 'Al-Shahrani', 'Al-Shehri', 'Al-Qahtani', 'Al-Otaibi', 'Al-Ghamdi', 'Al-Zahrani'],
};

function defaultNationalityForLeague(leagueId: LeagueId): string {
  switch (leagueId) {
    case 'SUPER_LIG':
    case 'TR_1_LIG':
    case 'TR_2_LIG_BEYAZ':
    case 'TR_2_LIG_KIRMIZI':
    case 'TR_3_LIG_1':
    case 'TR_3_LIG_2':
    case 'TR_3_LIG_3':
      return 'TUR';
    case 'PREMIER_LEAGUE':
    case 'EFL_CHAMPIONSHIP':
      return 'ENG';
    case 'LA_LIGA':
      return 'ESP';
    case 'BUNDESLIGA':
      return 'GER';
    case 'SERIE_A':
      return 'ITA';
    case 'LIGUE_1':
      return 'FRA';
    case 'EREDIVISIE':
      return 'NED';
    case 'LIGA_PORTUGAL':
      return 'POR';
    case 'BELGIAN_PRO_LEAGUE':
      return 'BEL';
    case 'MLS':
      return 'USA';
    case 'SAUDI_PRO_LEAGUE':
      return 'KSA';
  }
}

const ROLES: PlayerRole[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];

function roleGroup(role: PlayerRole): PositionGroup {
  if (role === 'GK') return 'GK';
  if (role === 'CB' || role === 'LB' || role === 'RB') return 'DEF';
  if (role === 'CDM' || role === 'CM' || role === 'CAM') return 'MID';
  return 'FWD';
}

export function generateYouthAcademyProspects(
  club: Club,
  youthDirectorRating: number,
  seasonNumber: number,
  seed: number | string
): YouthAcademyProspect[] {
  const rng = createRng(`ya_${club.id}_${seasonNumber}_${seed}`);
  const nat = defaultNationalityForLeague(club.leagueId);
  const firstPool = FIRST_NAMES_BY_NAT[nat] ?? FIRST_NAMES_BY_NAT.ENG;
  const lastPool = LAST_NAMES_BY_NAT[nat] ?? LAST_NAMES_BY_NAT.ENG;
  const directorBonus = Math.round((youthDirectorRating - 65) * 0.22);

  const count = 4;
  const prospects: YouthAcademyProspect[] = [];
  for (let i = 0; i < count; i++) {
    const fn = firstPool[Math.floor(rng() * firstPool.length)];
    const ln = lastPool[Math.floor(rng() * lastPool.length)];
    const role = ROLES[Math.floor(rng() * ROLES.length)];
    const age = 16 + Math.floor(rng() * 3); // 16-18
    const ovr = Math.max(54, Math.min(68, Math.round(club.reputation * 0.72 + (rng() - 0.35) * 8 + directorBonus * 0.35)));
    const potCenter = Math.max(ovr + 10, Math.min(93, Math.round(club.reputation * 0.92 + 6 + directorBonus + (rng() - 0.3) * 10)));
    const potMin = Math.max(ovr + 4, potCenter - 4);
    const potMax = Math.min(96, potCenter + 5);

    prospects.push({
      id: `ya_${club.id}_s${seasonNumber}_${i}_${Math.floor(rng() * 999)}`,
      name: `${fn} ${ln}`,
      age,
      nationality: nat,
      role,
      ovr,
      potentialMin: potMin,
      potentialMax: potMax,
      confidencePct: Math.max(55, Math.min(96, Math.round(youthDirectorRating * 0.94))),
      readiness: Math.max(45, Math.min(96, Math.round(52 + (age - 16) * 14 + rng() * 20))),
      archetypeLabel: role === 'GK' ? 'Refleks Kaleci' : role === 'ST' ? 'Bitirici Forvet' : role === 'CB' ? 'Stoper Adayı' : 'Genç Yetenek',
      seed: Math.floor(rng() * 100000),
    });
  }
  return prospects.sort((a, b) => b.potentialMax - a.potentialMax || b.ovr - a.ovr);
}

export function promoteYouthProspect(
  club: Club,
  prospect: YouthAcademyProspect,
  seed: number | string = 1
): Player {
  const rng = createRng(`promote_${prospect.id}_${seed}`);
  const grp = roleGroup(prospect.role);
  const realPot = Math.round(
    prospect.potentialMin + (prospect.potentialMax - prospect.potentialMin) * (0.35 + rng() * 0.55)
  );
  const ovr = prospect.ovr;
  const marketValue = computePlayerMarketValue(ovr, prospect.age, realPot);
  const weeklyWage = Math.max(1_800, computePlayerWeeklyWage(ovr, prospect.age, marketValue));

  const usedNumbers = new Set(club.players.map((p) => p.shirtNumber));
  let shirtNumber = 40;
  while (usedNumbers.has(shirtNumber) && shirtNumber < 99) shirtNumber++;

  const parts = prospect.name.trim().split(' ');
  const short = parts.length >= 2 ? `${parts[0][0]}. ${parts.slice(1).join(' ')}` : prospect.name;

  const attrs: PlayerAttributes = {
    pace: grp === 'GK' ? 42 : ovr + (grp === 'FWD' ? 6 : 2),
    shooting: grp === 'GK' ? 22 : grp === 'FWD' ? ovr + 4 : ovr - 8,
    passing: grp === 'MID' ? ovr + 4 : ovr - 2,
    dribbling: grp === 'GK' ? 35 : ovr + 2,
    defending: grp === 'DEF' ? ovr + 5 : grp === 'MID' ? ovr - 4 : ovr - 22,
    physical: ovr - 3,
    stamina: ovr + 4,
    goalkeeping: grp === 'GK' ? ovr + 6 : 14,
  };

  return {
    id: `pl_ya_${prospect.id}`,
    fictionalName: short,
    realName: prospect.name,
    age: prospect.age,
    nationality: prospect.nationality,
    naturalRole: prospect.role,
    positionGroup: grp,
    ovr,
    potential: realPot,
    growthProgress: 0,
    condition: 96,
    morale: 86,
    sharpness: 80,
    injuredWeeks: 0,
    injuryName: null,
    marketValue,
    weeklyWage,
    contractYears: 4,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    shirtNumber,
    attributes: attrs,
    trainingFocus: grp === 'GK' ? 'GOALKEEPING' : grp === 'FWD' ? 'FINISHING' : grp === 'MID' ? 'PLAYMAKING' : 'BALANCED',
    appearance: generatePlayerAppearance(Math.floor(rng() * 10000), prospect.nationality, prospect.role),
    releaseClause: Math.round(marketValue * 3),
  };
}

export function estimateScoutPotentialUncertainty(
  truePotential: number,
  chiefScoutRating: number,
  seed: number | string
): { min: number; max: number; confidencePct: number; label: string } {
  const rng = createRng(`scout_unc_${seed}_${truePotential}_${chiefScoutRating}`);
  const spread = Math.max(1, Math.round((95 - chiefScoutRating) / 6));
  const bias = Math.round((rng() - 0.5) * spread);
  const center = Math.max(55, Math.min(95, truePotential + bias));
  const min = Math.max(50, center - spread);
  const max = Math.min(98, center + spread);
  const confidencePct = Math.max(55, Math.min(97, Math.round(chiefScoutRating * 0.98)));
  return {
    min,
    max,
    confidencePct,
    label: min === max ? `${min}` : `${min}–${max}`,
  };
}

export const SPONSOR_CATALOG: SponsorDeal[] = [
  {
    id: 'sp_local_energy',
    name: 'Anatolia Enerji A.Ş.',
    tier: 'LOCAL',
    weeklyIncome: 48_000,
    titleBonus: 450_000,
    minReputation: 50,
    durationWeeks: 18,
    remainingWeeks: 18,
  },
  {
    id: 'sp_local_bank',
    name: 'Kuzey Finans Yatırım',
    tier: 'LOCAL',
    weeklyIncome: 62_000,
    titleBonus: 600_000,
    minReputation: 58,
    durationWeeks: 18,
    remainingWeeks: 18,
  },
  {
    id: 'sp_nat_air',
    name: 'Bosphorus Airlines',
    tier: 'NATIONAL',
    weeklyIncome: 135_000,
    titleBonus: 1_200_000,
    minReputation: 70,
    durationWeeks: 24,
    remainingWeeks: 24,
  },
  {
    id: 'sp_nat_telecom',
    name: 'Veloce Telekom 5G',
    tier: 'NATIONAL',
    weeklyIncome: 170_000,
    titleBonus: 1_600_000,
    minReputation: 75,
    durationWeeks: 24,
    remainingWeeks: 24,
  },
  {
    id: 'sp_global_tech',
    name: 'Aether Cloud Systems',
    tier: 'GLOBAL',
    weeklyIncome: 310_000,
    titleBonus: 3_000_000,
    minReputation: 83,
    durationWeeks: 30,
    remainingWeeks: 30,
  },
  {
    id: 'sp_global_sports',
    name: 'Kronos Athletic Pro',
    tier: 'GLOBAL',
    weeklyIncome: 420_000,
    titleBonus: 4_500_000,
    minReputation: 88,
    durationWeeks: 30,
    remainingWeeks: 30,
  },
];

export function getAvailableSponsorOffers(clubReputation: number): SponsorDeal[] {
  const unlocked = SPONSOR_CATALOG.filter((s) => clubReputation >= s.minReputation);
  return unlocked.length >= 2 ? unlocked.slice(-3) : SPONSOR_CATALOG.slice(0, 2);
}

export function computeTicketRevenueAndFanDelta(
  club: Club,
  ticketPriceEur: number,
  isDerby: boolean = false,
  fanSupport: number = 72
): {
  attendance: number;
  fillRatePct: number;
  gateRevenue: number;
  fanSupportDelta: number;
} {
  const clampedPrice = Math.max(12, Math.min(95, ticketPriceEur));
  const idealPrice = Math.max(18, Math.min(68, Math.round(club.reputation * 0.62)));
  const priceDiff = clampedPrice - idealPrice;
  const baseFill = Math.max(
    0.42,
    Math.min(0.98, 0.78 - priceDiff * 0.0085 + (fanSupport - 65) * 0.003)
  );
  const fillRate = isDerby ? Math.min(1.0, baseFill + 0.14) : baseFill;
  const attendance = Math.round(club.stadiumCapacity * fillRate);
  const gateRevenue = Math.round(attendance * clampedPrice);
  const fanSupportDelta = priceDiff >= 18 ? -2 : priceDiff <= -8 ? 1 : 0;
  return {
    attendance,
    fillRatePct: Math.round(fillRate * 100),
    gateRevenue,
    fanSupportDelta,
  };
}
