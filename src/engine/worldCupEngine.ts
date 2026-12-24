import { getLeagueLabel } from './database';
import { createRng } from './rng';
import { simulateCupFixtureOutcome } from './tournamentEngine';
import { buildWorldCupNationalTeams, nationalTeamToClub } from './tournamentsData';
import {
  Club,
  Fixture,
  KnockoutTie,
  NationalManagerJobOffer,
  NationalTeam,
  Player,
  TournamentStage,
  WorldCupGroupRow,
  WorldCupRulesConfig,
  WorldCupState,
} from './types';

export const DEFAULT_WORLD_CUP_2026_RULES: WorldCupRulesConfig = {
  totalTeams: 48,
  groupCount: 12,
  teamsPerGroup: 4,
  qualifiersPerGroup: 2,
  bestThirdPlaceCount: 8,
  squadSize: 26,
  includeThirdPlaceMatch: true,
};

const GROUP_LETTERS = 'ABCDEFGHIJKL'.split('');

function buildWorldCupFixturesForGroup(
  groupName: string,
  teamIds: string[],
  season: number
): Fixture[] {
  // Standard 4-team round-robin pairings over MD 1, 2, 3 (total 6 matches per group)
  const [a, b, c, d] = teamIds;
  const rounds: Array<[string, string][]> = [
    [
      [a, b],
      [c, d],
    ],
    [
      [a, c],
      [b, d],
    ],
    [
      [a, d],
      [b, c],
    ],
  ];
  const fixtures: Fixture[] = [];
  rounds.forEach((pairs, mdIdx) => {
    const md = mdIdx + 1;
    pairs.forEach(([homeClubId, awayClubId], pIdx) => {
      if (!homeClubId || !awayClubId) return;
      fixtures.push({
        id: `wc_${season}_g${groupName}_md${md}_${pIdx}`,
        week: md,
        homeClubId,
        awayClubId,
        played: false,
        homeGoals: 0,
        awayGoals: 0,
        homeXg: 0,
        awayXg: 0,
        homePossession: 50,
        homeShots: 0,
        awayShots: 0,
        events: [],
        competitionId: 'WORLD_CUP',
        stage: 'GROUP',
        groupCode: groupName,
        matchday: md,
      });
    });
  });
  return fixtures;
}

export function createWorldCupState(
  season: number,
  rules: WorldCupRulesConfig = DEFAULT_WORLD_CUP_2026_RULES,
  customNations?: NationalTeam[]
): WorldCupState {
  const pool =
    customNations && customNations.length >= rules.totalTeams
      ? customNations.slice(0, rules.totalTeams)
      : buildWorldCupNationalTeams(rules.squadSize).slice(0, rules.totalTeams);

  const sortedByRep = [...pool].sort((a, b) => b.reputation - a.reputation || a.id.localeCompare(b.id));
  const rng = createRng(`wc_${season}_${rules.totalTeams}`);

  const potSize = rules.groupCount;
  const groupAssignments: Record<string, string[]> = {};
  for (let g = 0; g < rules.groupCount; g++) {
    groupAssignments[GROUP_LETTERS[g]] = [];
  }

  for (let p = 0; p < rules.teamsPerGroup; p++) {
    const pot = sortedByRep.slice(p * potSize, (p + 1) * potSize);
    // Deterministic Fisher-Yates shuffle inside each pot
    for (let i = pot.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pot[i];
      pot[i] = pot[j];
      pot[j] = tmp;
    }
    pot.forEach((nation, idx) => {
      const gName = GROUP_LETTERS[idx];
      if (groupAssignments[gName]) {
        groupAssignments[gName].push(nation.id);
      }
    });
  }

  const fixtures: Fixture[] = [];
  for (let g = 0; g < rules.groupCount; g++) {
    const gName = GROUP_LETTERS[g];
    const teamIds = groupAssignments[gName] ?? [];
    if (teamIds.length === 4) {
      fixtures.push(...buildWorldCupFixturesForGroup(gName, teamIds, season));
    }
  }

  return {
    season,
    rules,
    phase: 'GROUPS',
    currentMatchday: 1,
    teams: pool,
    groupAssignments,
    fixtures,
    knockoutTies: [],
    qualifiedThirdTeamIds: [],
    championTeamId: null,
    runnerUpTeamId: null,
    thirdPlaceTeamId: null,
    goldenBootName: null,
    goldenBootGoals: 0,
  };
}

export function computeWorldCupGroupStandings(
  state: WorldCupState
): Record<string, WorldCupGroupRow[]> {
  const repMap = new Map(state.teams.map((t) => [t.id, t.reputation]));
  const result: Record<string, WorldCupGroupRow[]> = {};

  for (const [groupName, teamIds] of Object.entries(state.groupAssignments)) {
    const rowMap = new Map<string, WorldCupGroupRow>();
    for (const id of teamIds) {
      rowMap.set(id, {
        teamId: id,
        group: groupName,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        points: 0,
        form: [],
      });
    }

    const groupFixtures = state.fixtures.filter(
      (f) => f.stage === 'GROUP' && f.groupCode === groupName && f.played
    );

    for (const f of groupFixtures) {
      const h = rowMap.get(f.homeClubId);
      const a = rowMap.get(f.awayClubId);
      if (!h || !a) continue;
      h.played += 1;
      a.played += 1;
      h.gf += f.homeGoals;
      h.ga += f.awayGoals;
      a.gf += f.awayGoals;
      a.ga += f.homeGoals;
      if (f.homeGoals > f.awayGoals) {
        h.won += 1;
        h.points += 3;
        a.lost += 1;
        h.form.push('W');
        a.form.push('L');
      } else if (f.homeGoals < f.awayGoals) {
        a.won += 1;
        a.points += 3;
        h.lost += 1;
        h.form.push('L');
        a.form.push('W');
      } else {
        h.drawn += 1;
        a.drawn += 1;
        h.points += 1;
        a.points += 1;
        h.form.push('D');
        a.form.push('D');
      }
    }

    const rows = Array.from(rowMap.values()).map((r) => ({ ...r, gd: r.gf - r.ga }));
    rows.sort(
      (x, y) =>
        y.points - x.points ||
        y.gd - x.gd ||
        y.gf - x.gf ||
        (repMap.get(y.teamId) ?? 60) - (repMap.get(x.teamId) ?? 60) ||
        x.teamId.localeCompare(y.teamId)
    );
    result[groupName] = rows;
  }

  return result;
}

export function rankWorldCupThirdPlaceTeams(
  standings: Record<string, WorldCupGroupRow[]>,
  teams: NationalTeam[]
): WorldCupGroupRow[] {
  const repMap = new Map(teams.map((t) => [t.id, t.reputation]));
  const thirds: WorldCupGroupRow[] = [];
  for (const rows of Object.values(standings)) {
    if (rows[2]) thirds.push(rows[2]);
  }
  return thirds.sort(
    (x, y) =>
      y.points - x.points ||
      y.gd - x.gd ||
      y.gf - x.gf ||
      (repMap.get(y.teamId) ?? 60) - (repMap.get(x.teamId) ?? 60) ||
      x.teamId.localeCompare(y.teamId)
  );
}

function createSingleLegKnockoutStage(
  stage: TournamentStage,
  pairs: Array<[string, string]>,
  season: number,
  weekOffset: number
): { fixtures: Fixture[]; ties: KnockoutTie[] } {
  const fixtures: Fixture[] = [];
  const ties: KnockoutTie[] = [];
  pairs.forEach(([homeId, awayId], idx) => {
    const tieId = `wc_tie_${season}_${stage}_${idx}`;
    const fixId = `wc_fix_${season}_${stage}_${idx}`;
    fixtures.push({
      id: fixId,
      week: weekOffset,
      homeClubId: homeId,
      awayClubId: awayId,
      played: false,
      homeGoals: 0,
      awayGoals: 0,
      homeXg: 0,
      awayXg: 0,
      homePossession: 50,
      homeShots: 0,
      awayShots: 0,
      events: [],
      competitionId: 'WORLD_CUP',
      stage,
      tieId,
      leg: 1,
    });
    ties.push({
      id: tieId,
      cupId: 'WORLD_CUP',
      stage,
      homeClubId: homeId,
      awayClubId: awayId,
      leg1FixtureId: fixId,
      leg2FixtureId: undefined,
      winnerId: undefined,
    });
  });
  return { fixtures, ties };
}

function getFixtureWinnerId(fix: Fixture): string {
  if (fix.homeGoals > fix.awayGoals) return fix.homeClubId;
  if (fix.awayGoals > fix.homeGoals) return fix.awayClubId;
  return fix.penaltyWinnerId ?? fix.homeClubId;
}

function getFixtureLoserId(fix: Fixture): string {
  const w = getFixtureWinnerId(fix);
  return w === fix.homeClubId ? fix.awayClubId : fix.homeClubId;
}

function computeGoldenBootFromFixtures(
  fixtures: Fixture[]
): { name: string | null; goals: number } {
  const counts = new Map<string, number>();
  for (const f of fixtures) {
    if (!f.played) continue;
    for (const ev of f.events) {
      if (ev.type === 'GOAL') {
        const display = ev.detail.split('(')[0]?.trim() || ev.playerName;
        counts.set(display, (counts.get(display) ?? 0) + 1);
      }
    }
  }
  let topName: string | null = null;
  let topGoals = 0;
  for (const [name, goals] of counts.entries()) {
    if (goals > topGoals) {
      topGoals = goals;
      topName = name;
    }
  }
  return { name: topName, goals: topGoals };
}

export function advanceWorldCupMatchday(
  state: WorldCupState,
  userPlayedFixtureIds?: Set<string>
): WorldCupState {
  if (state.phase === 'COMPLETED') return state;
  const teamClubMap = new Map<string, Club>(
    state.teams.map((t) => [t.id, nationalTeamToClub(t)])
  );

  const simulateUnplayed = (fixtures: Fixture[], predicate: (f: Fixture) => boolean, allowPenalty: boolean): Fixture[] =>
    fixtures.map((f) => {
      if (!predicate(f) || f.played || userPlayedFixtureIds?.has(f.id)) return f;
      const home = teamClubMap.get(f.homeClubId);
      const away = teamClubMap.get(f.awayClubId);
      if (!home || !away) return f;
      return simulateCupFixtureOutcome(f, home, away, allowPenalty);
    });

  if (state.phase === 'GROUPS') {
    const md = state.currentMatchday;
    const updatedFixtures = simulateUnplayed(
      state.fixtures,
      (f) => f.stage === 'GROUP' && f.matchday === md,
      false
    );
    if (md < 3) {
      return {
        ...state,
        fixtures: updatedFixtures,
        currentMatchday: md + 1,
      };
    }

    // Group stage finished -> seed Round of 32 (24 top-2 + 8 best thirds = 32 teams -> 16 matches)
    const nextStatePre: WorldCupState = { ...state, fixtures: updatedFixtures };
    const standings = computeWorldCupGroupStandings(nextStatePre);
    const rankedThirds = rankWorldCupThirdPlaceTeams(standings, state.teams);
    const bestThirds = rankedThirds.slice(0, state.rules.bestThirdPlaceCount);
    const qualifiedThirdTeamIds = bestThirds.map((r) => r.teamId);

    const winners: WorldCupGroupRow[] = [];
    const runnersUp: WorldCupGroupRow[] = [];
    for (const rows of Object.values(standings)) {
      if (rows[0]) winners.push(rows[0]);
      if (rows[1]) runnersUp.push(rows[1]);
    }
    winners.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);
    runnersUp.sort((a, b) => b.points - a.points || b.gd - a.gd || b.gf - a.gf);

    // Build 16 clean matchups:
    // Top 8 group winners vs 8 best thirds
    // Remaining 4 winners vs bottom 4 runners-up
    // Top 8 runners-up paired across 4 ties (0v7, 1v6, 2v5, 3v4)
    const r32Pairs: Array<[string, string]> = [];
    for (let i = 0; i < 8; i++) {
      const w = winners[i]?.teamId;
      const t = bestThirds[7 - i]?.teamId;
      if (w && t) r32Pairs.push([w, t]);
    }
    for (let i = 0; i < 4; i++) {
      const w = winners[8 + i]?.teamId;
      const r = runnersUp[11 - i]?.teamId;
      if (w && r) r32Pairs.push([w, r]);
    }
    for (let i = 0; i < 4; i++) {
      const rA = runnersUp[i]?.teamId;
      const rB = runnersUp[7 - i]?.teamId;
      if (rA && rB) r32Pairs.push([rA, rB]);
    }

    const r32 = createSingleLegKnockoutStage('ROUND_OF_32', r32Pairs, state.season, 4);
    return {
      ...nextStatePre,
      phase: 'ROUND_OF_32',
      currentMatchday: 4,
      qualifiedThirdTeamIds,
      fixtures: [...updatedFixtures, ...r32.fixtures],
      knockoutTies: [...state.knockoutTies, ...r32.ties],
    };
  }

  const stageMap: Record<
    Exclude<WorldCupState['phase'], 'GROUPS' | 'COMPLETED'>,
    { current: TournamentStage; next: TournamentStage | null; nextPhase: WorldCupState['phase']; weekOffset: number }
  > = {
    ROUND_OF_32: { current: 'ROUND_OF_32', next: 'R16', nextPhase: 'R16', weekOffset: 5 },
    R16: { current: 'R16', next: 'QF', nextPhase: 'QF', weekOffset: 6 },
    QF: { current: 'QF', next: 'SF', nextPhase: 'SF', weekOffset: 7 },
    SF: { current: 'SF', next: 'FINAL', nextPhase: 'FINAL', weekOffset: 8 },
    FINAL: { current: 'FINAL', next: null, nextPhase: 'COMPLETED', weekOffset: 9 },
  };

  const cfg = stageMap[state.phase];
  const updatedFixtures = simulateUnplayed(
    state.fixtures,
    (f) =>
      f.stage === cfg.current ||
      (state.phase === 'FINAL' && f.stage === 'THIRD_PLACE'),
    true
  );

  const completedFixtures = updatedFixtures.filter((f) => f.stage === cfg.current && f.played);
  const winners = completedFixtures.map(getFixtureWinnerId);

  const updatedTies = state.knockoutTies.map((tie) => {
    const f = updatedFixtures.find((x) => x.id === tie.leg1FixtureId);
    if (!f || !f.played || tie.winnerId) return tie;
    return { ...tie, winnerId: getFixtureWinnerId(f) };
  });

  if (state.phase === 'SF') {
    const sfLosers = completedFixtures.map(getFixtureLoserId);
    const finalStage = createSingleLegKnockoutStage(
      'FINAL',
      winners.length >= 2 ? [[winners[0], winners[1]]] : [],
      state.season,
      8
    );
    const thirdPlaceStage =
      state.rules.includeThirdPlaceMatch && sfLosers.length >= 2
        ? createSingleLegKnockoutStage('THIRD_PLACE', [[sfLosers[0], sfLosers[1]]], state.season, 8)
        : { fixtures: [], ties: [] };

    return {
      ...state,
      phase: 'FINAL',
      currentMatchday: 8,
      fixtures: [...updatedFixtures, ...thirdPlaceStage.fixtures, ...finalStage.fixtures],
      knockoutTies: [...updatedTies, ...thirdPlaceStage.ties, ...finalStage.ties],
    };
  }

  if (state.phase === 'FINAL') {
    const finalFix = updatedFixtures.find((f) => f.stage === 'FINAL' && f.played);
    const thirdFix = updatedFixtures.find((f) => f.stage === 'THIRD_PLACE' && f.played);
    const gb = computeGoldenBootFromFixtures(updatedFixtures);
    return {
      ...state,
      phase: 'COMPLETED',
      fixtures: updatedFixtures,
      knockoutTies: updatedTies,
      championTeamId: finalFix ? getFixtureWinnerId(finalFix) : null,
      runnerUpTeamId: finalFix ? getFixtureLoserId(finalFix) : null,
      thirdPlaceTeamId: thirdFix ? getFixtureWinnerId(thirdFix) : null,
      goldenBootName: gb.name,
      goldenBootGoals: gb.goals,
    };
  }

  const nextPairs: Array<[string, string]> = [];
  for (let i = 0; i + 1 < winners.length; i += 2) {
    nextPairs.push([winners[i], winners[i + 1]]);
  }
  const nextStage = createSingleLegKnockoutStage(
    cfg.next!,
    nextPairs,
    state.season,
    cfg.weekOffset
  );

  return {
    ...state,
    phase: cfg.nextPhase,
    currentMatchday: cfg.weekOffset,
    fixtures: [...updatedFixtures, ...nextStage.fixtures],
    knockoutTies: [...updatedTies, ...nextStage.ties],
  };
}

export function generateNationalManagerOffers(
  managerReputation: number,
  currentClubLeagueId: string | null,
  teams: NationalTeam[],
  seed: number | string
): NationalManagerJobOffer[] {
  const rng = createRng(`nat_offers_${seed}_${managerReputation}`);
  const maxRep = Math.min(95, Math.max(76, managerReputation + 14));
  const minRep = Math.max(66, managerReputation - 18);

  const candidates = teams.filter((t) => t.reputation <= maxRep && t.reputation >= minRep);
  const pool = candidates.length >= 3 ? candidates : [...teams].sort((a, b) => Math.abs(a.reputation - managerReputation) - Math.abs(b.reputation - managerReputation));

  const sorted = [...pool].sort((a, b) => {
    const turA = currentClubLeagueId?.startsWith('TR_') || currentClubLeagueId === 'SUPER_LIG' ? (a.code === 'TUR' ? -15 : 0) : 0;
    const turB = currentClubLeagueId?.startsWith('TR_') || currentClubLeagueId === 'SUPER_LIG' ? (b.code === 'TUR' ? -15 : 0) : 0;
    return (Math.abs(a.reputation - managerReputation) + turA) - (Math.abs(b.reputation - managerReputation) + turB) + (rng() - 0.5) * 4;
  });

  const picked = sorted.slice(0, 3);
  return picked.map((t, idx) => {
    const objective =
      t.reputation >= 88
        ? 'Yarı Final ve Şampiyonluk Mücadelesi'
        : t.reputation >= 81
        ? 'Son 16 Turunu Geçmek ve Çeyrek Final'
        : 'Gruptan Çıkıp Dünya Kupası Sürprizi Yapmak';
    return {
      id: `nat_offer_${t.id}_${idx}`,
      teamId: t.id,
      teamName: t.realName,
      tier: t.tier,
      reputation: t.reputation,
      targetObjective: objective,
      allowDualRole: true,
    };
  });
}

export interface EligibleNationalPlayerEntry {
  player: Player;
  clubName: string;
  leagueLabel: string;
}

export function getEligibleNationalPool(
  nationCode: string,
  allClubs: Club[],
  nationTeam?: NationalTeam
): EligibleNationalPlayerEntry[] {
  const map = new Map<string, EligibleNationalPlayerEntry>();
  const key = (p: Player) => `${p.realName.toLowerCase()}_${p.naturalRole}`;

  for (const club of allClubs) {
    const leagueLabel = getLeagueLabel(club.leagueId);
    for (const p of club.players) {
      if (p.nationality === nationCode && p.injuredWeeks === 0) {
        const k = key(p);
        const existing = map.get(k);
        if (!existing || p.ovr > existing.player.ovr) {
          map.set(k, {
            player: p,
            clubName: club.realName,
            leagueLabel,
          });
        }
      }
    }
  }

  if (nationTeam) {
    for (const p of nationTeam.players) {
      const k = key(p);
      if (!map.has(k)) {
        map.set(k, {
          player: p,
          clubName: `${nationTeam.realName} Havuzu`,
          leagueLabel: 'Milli Havuz',
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.player.ovr - a.player.ovr || a.player.age - b.player.age);
}
