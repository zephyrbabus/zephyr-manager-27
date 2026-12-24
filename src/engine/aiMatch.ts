/** AI kulüp maçlarını matchEngine ile oynatan uyarlayıcı (App.tsx'ten ayrıldı, test edilebilir). */
import { buildTacticsForClub, resolveValidFormation } from './database';
import { calculateTacticalStrength } from './hardcoreRules';
import { simulateMatch, type EngineResult, type EngineTeam } from './matchEngine';
import type { Club, Fixture, TacticsConfig } from './types';

function createFallbackClub(clubId: string): Club {
  const short = clubId.slice(0, 3).toUpperCase();
  return {
    id: clubId,
    leagueId: 'SUPER_LIG',
    fictionalName: clubId,
    realName: clubId,
    fictionalShort: short,
    realShort: short,
    city: '',
    stadiumFictional: '',
    stadiumReal: '',
    stadiumCapacity: 15000,
    primaryColor: '#0f172a',
    secondaryColor: '#38bdf8',
    accentColor: '#b7ff4a',
    kitPattern: 'SOLID',
    emblemType: 'STARS_4',
    crestShape: 'SHIELD',
    stars: 1,
    foundedYear: 1990,
    realBadgeUrl: '',
    realKitUrl: '',
    transferBudget: 500_000,
    wageBudgetWeekly: 100_000,
    cashBalance: 1_000_000,
    reputation: 62,
    boardExpectation: '',
    boardConfidence: 65,
    preferredFormation: '4-2-3-1',
    players: [],
  };
}

export function buildEngineTeam(
  club: Club,
  customTactics?: TacticsConfig | null,
  strengthModifier: number = 1
): EngineTeam {
  const safeFormation = resolveValidFormation(customTactics?.formation ?? club?.preferredFormation);
  const safePlayers = Array.isArray(club?.players) ? club.players : [];
  const hasCustomSlots = Boolean(customTactics && Array.isArray(customTactics.slots) && customTactics.slots.length > 0);
  const tactics: TacticsConfig = hasCustomSlots
    ? { ...customTactics!, formation: safeFormation }
    : {
        formation: safeFormation,
        mentality: customTactics?.mentality ?? 'BALANCED',
        pressing: customTactics?.pressing ?? 'MEDIUM',
        tempo: customTactics?.tempo ?? 'NORMAL',
        defensiveLine: customTactics?.defensiveLine ?? 55,
        slots: buildTacticsForClub(club, safeFormation),
        benchPlayerIds: customTactics?.benchPlayerIds ?? [],
      };
  const s = calculateTacticalStrength(club, tactics);
  const byId = new Map(safePlayers.map((p) => [p.id, p]));
  const starters = tactics.slots
    .map((sl) => (sl.playerId ? byId.get(sl.playerId) : undefined))
    .filter((p): p is NonNullable<typeof p> => !!p && p.injuredWeeks === 0);
  const used = new Set(starters.map((p) => p.id));
  const bench = safePlayers
    .filter((p) => !used.has(p.id) && p.injuredWeeks === 0)
    .sort((a, b) => b.ovr - a.ovr)
    .slice(0, 9);
  const scale = Math.max(0.85, Math.min(1.12, strengthModifier));
  return {
    clubId: club.id,
    attack: s.attack * scale,
    midfield: s.midfield * scale,
    defense: s.defense * scale,
    mentality: tactics.mentality,
    pressing: tactics.pressing,
    tempo: tactics.tempo,
    defensiveLine: tactics.defensiveLine,
    starters,
    bench,
  };
}

export function simulateAiFixture(
  f: Fixture,
  clubs: Club[],
  options?: {
    userClubId?: string | null;
    userTactics?: TacticsConfig | null;
    userStrengthModifier?: number;
  }
): {
  fixture: Fixture;
  scorers: Map<string, { goals: number; assists: number; yellowCards: number }>;
  result: EngineResult;
} {
  const hClub = clubs.find((c) => c.id === f.homeClubId) ?? createFallbackClub(f.homeClubId);
  const aClub = clubs.find((c) => c.id === f.awayClubId) ?? createFallbackClub(f.awayClubId);
  const hIsUser = Boolean(options?.userClubId && hClub.id === options.userClubId);
  const aIsUser = Boolean(options?.userClubId && aClub.id === options.userClubId);
  const hTeam = buildEngineTeam(
    hClub,
    hIsUser ? options?.userTactics : undefined,
    hIsUser ? options?.userStrengthModifier ?? 1 : 1
  );
  const aTeam = buildEngineTeam(
    aClub,
    aIsUser ? options?.userTactics : undefined,
    aIsUser ? options?.userStrengthModifier ?? 1 : 1
  );
  const result = simulateMatch(hTeam, aTeam, {
    seed: `ai:${f.id}:${f.week}`,
    neutralVenue: f.stage === 'FINAL' && !!f.competitionId,
  });
  const scorers = new Map<string, { goals: number; assists: number; yellowCards: number }>();
  const bump = (id: string, g: number, a: number, y: number) => {
    const cur = scorers.get(id) ?? { goals: 0, assists: 0, yellowCards: 0 };
    scorers.set(id, {
      goals: cur.goals + g,
      assists: cur.assists + a,
      yellowCards: cur.yellowCards + y,
    });
  };
  for (const e of result.events) {
    if (e.type === 'GOAL') {
      bump(e.playerId, 1, 0, 0);
      if (e.assistId) bump(e.assistId, 0, 1, 0);
    } else if (e.type === 'YELLOW' || e.type === 'RED') {
      bump(e.playerId, 0, 0, 1);
    }
  }
  return {
    fixture: {
      ...f,
      played: true,
      homeGoals: result.homeGoals,
      awayGoals: result.awayGoals,
      homeXg: result.homeXg,
      awayXg: result.awayXg,
      homeShots: result.homeShots,
      awayShots: result.awayShots,
      homePossession: result.homePossession,
    },
    scorers,
    result,
  };
}
