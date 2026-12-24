import { ClubSeed } from './premierLeagueData';
import { Club, ClubEmblemType, CrestShape, FormationId, KitPattern, PlayerRole, WORLD_SEED } from './types';
import {
  BELGIAN_PRO_LEAGUE_2026_JSON,
  EREDIVISIE_2026_JSON,
  LIGA_PORTUGAL_2026_JSON,
} from './european2026JsonData';
import { LIGUE_1_2026_JSON } from './global6Leagues2026JsonData';
import {
  European2026LeagueId,
  European2026RawClub,
  normalizeEuropeanClubSquad,
} from './european2026Normalizer';

interface CompactClubDef {
  id: string;
  fictionalName: string;
  realName: string;
  fictionalShort: string;
  realShort: string;
  city: string;
  stadiumFictional: string;
  stadiumReal: string;
  capacity: number;
  primary: string;
  secondary: string;
  accent: string;
  pattern: KitPattern;
  emblemType: ClubEmblemType;
  crestShape: CrestShape;
  stars: number;
  foundedYear: number;
  budget: number;
  wageCap: number;
  rep: number;
  expectation: string;
  formation: FormationId;
  countryCode: string;
  starsRoster?: Array<[string, string, number, string, PlayerRole, number, number, number]>;
}

const FIRST_NAMES_BY_COUNTRY: Record<string, string[]> = {
  FRA: [
    'Lucas', 'Hugo', 'Théo', 'Antoine', 'Maxime', 'Clément', 'Baptiste', 'Romain',
    'Julien', 'Quentin', 'Adrien', 'Valentin', 'Raphaël', 'Nathan', 'Enzo', 'Léo',
    'Mathieu', 'Thomas', 'Nicolas', 'Alexandre', 'Guillaume', 'Bastien', 'Florian', 'Kévin',
    'Sébastien', 'Damien', 'Yohan', 'Loïc', 'Jérémy', 'Rémi', 'Tristan', 'Gaël',
  ],
  NED: [
    'Daan', 'Sem', 'Milan', 'Levi', 'Luuk', 'Bram', 'Finn', 'Noah',
    'Jesse', 'Thijs', 'Sander', 'Jeroen', 'Timo', 'Bart', 'Koen', 'Bas',
    'Ruben', 'Rick', 'Niels', 'Stijn', 'Wouter', 'Mark', 'Joost', 'Pieter',
    'Sven', 'Robin', 'Kevin', 'Dennis', 'Dylan', 'Jasper', 'Martijn', 'Thomas',
  ],
  POR: [
    'João', 'Diogo', 'Pedro', 'Tiago', 'Miguel', 'André', 'Rafael', 'Gonçalo',
    'Bernardo', 'Francisco', 'Duarte', 'Tomás', 'Henrique', 'Ricardo', 'Fábio', 'Bruno',
    'Rúben', 'Daniel', 'Luís', 'Marco', 'Nuno', 'Vasco', 'Afonso', 'Mateus',
    'David', 'Rodrigo', 'Martim', 'Gabriel', 'Guilherme', 'Sérgio', 'Hélder', 'Carlos',
  ],
  BEL: [
    'Lucas', 'Liam', 'Louis', 'Noah', 'Jules', 'Arthur', 'Victor', 'Mathis',
    'Matteo', 'Thomas', 'Kobe', 'Seppe', 'Wout', 'Jorne', 'Michiel', 'Niels',
    'Bram', 'Sander', 'Simon', 'Jonas', 'Pieter', 'Dries', 'Jasper', 'Olivier',
    'Maxime', 'Laurent', 'Gilles', 'Robin', 'Ruben', 'Arne', 'Jens', 'Maarten',
  ],
};

const SURNAMES_BY_COUNTRY: Record<string, string[]> = {
  FRA: [
    'Moreau', 'Laurent', 'Lefevre', 'Roux', 'Fournier', 'Girard', 'Bonnet', 'Dupont',
    'Lambert', 'Fontaine', 'Robin', 'Masson', 'Marchand', 'Blanc', 'Garnier', 'Faure',
    'Mercier', 'Perrin', 'Morin', 'Lemaire', 'Dufour', 'Blanchard', 'Rivière', 'Gauthier',
    'Benoit', 'Guérin', 'Brun', 'Leclerc', 'Clement', 'Chevallier', 'Meunier', 'Renaud',
  ],
  NED: [
    'de Vries', 'van Dijk', 'Bakker', 'Janssen', 'Visser', 'Smit', 'Meijer', 'de Boer',
    'Mulder', 'de Groot', 'Bos', 'Vos', 'Peters', 'Hendriks', 'van Leeuwen', 'Dekker',
    'Brouwer', 'Koster', 'Kuijpers', 'van der Berg', 'Vermeer', 'Schouten', 'Huisman', 'Kramer',
    'Maas', 'Prins', 'Peeters', 'Hoekstra', 'Kok', 'Scholten', 'Verhoeven', 'van Dam',
  ],
  POR: [
    'Silva', 'Santos', 'Ferreira', 'Pereira', 'Oliveira', 'Costa', 'Rodrigues', 'Martins',
    'Jesus', 'Sousa', 'Fernandes', 'Gonçalves', 'Gomes', 'Lopes', 'Marques', 'Alves',
    'Ribeiro', 'Pinto', 'Carvalho', 'Teixeira', 'Correia', 'Mendes', 'Nunes', 'Soares',
    'Vieira', 'Monteiro', 'Cardoso', 'Rocha', 'Raposo', 'Antunes', 'Pires', 'Esteves',
  ],
  BEL: [
    'Peeters', 'Janssens', 'Maes', 'Jacobs', 'Mertens', 'Willems', 'Claes', 'Goossens',
    'Wouters', 'De Smet', 'Vermeulen', 'Pauwels', 'Hermans', 'Aerts', 'Michiels', 'Martens',
    'De Vries', 'Bogaert', 'Hendrickx', 'Desmet', 'Vandenberghe', 'Luyten', 'Coppens', 'Declercq',
    'Devos', 'Van Damme', 'Stevens', 'Lemmens', 'Cools', 'De Backer', 'Van Acker', 'Segers',
  ],
};

const BASE_ROLES: PlayerRole[] = [
  'GK', 'LB', 'CB', 'CB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST',
  'GK', 'CB', 'LB', 'CM', 'CDM', 'LW', 'ST',
];

function deterministicHash(str: string): number {
  let h = WORLD_SEED;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

const RESERVED_EXTERNAL_NAMES = new Set<string>([
  'João Gomes', 'Thomas Meunier', 'Miguel Cardoso', 'Lucas Silva', 'Pedro Santos',
  'Tiago Silva', 'Diogo Ferreira', 'André Silva', 'Bruno Fernandes', 'João Félix',
  'Bernardo Silva', 'Rúben Neves', 'Rúben Dias', 'Rafael Leão', 'Matheus Nunes',
  'João Cancelo', 'João Palhinha', 'Pedro Neto', 'Ricardo Pereira', 'Hugo Lloris',
  'Lucas Hernández', 'Théo Hernández', 'Antoine Griezmann', 'Nicolas Pépé', 'Alexandre Lacazette',
  'Moussa Diaby', 'Sébastien Haller', 'Romain Faivre', 'Luuk de Jong', 'Frenkie de Jong',
  'Matthijs de Ligt', 'Virgil van Dijk', 'Stefan de Vrij', 'Nathan Aké', 'Denzel Dumfries',
  'Memphis Depay', 'Cody Gakpo', 'Tijjani Reijnders', 'Ryan Gravenberch', 'Teun Koopmeiners',
  'Donyell Malen', 'Joshua Zirkzee', 'Youri Tielemans', 'Leandro Trossard', 'Kevin De Bruyne',
  'Romelu Lukaku', 'Thibaut Courtois', 'Jérémy Doku', 'Arthur Vermeeren', 'Loïs Openda',
  'Amadou Onana', 'Axel Witsel', 'Koen Casteels', 'Dries Mertens',
]);

function buildClubSeed(def: CompactClubDef, usedNames: Set<string>): ClubSeed {
  const firstNames = FIRST_NAMES_BY_COUNTRY[def.countryCode] ?? FIRST_NAMES_BY_COUNTRY.FRA;
  const surnames = SURNAMES_BY_COUNTRY[def.countryCode] ?? SURNAMES_BY_COUNTRY.FRA;
  const roster: Array<[string, string, number, string, PlayerRole, number, number, number]> = [
    ...(def.starsRoster ?? []),
  ];
  for (const r of roster) {
    usedNames.add(r[1]);
  }

  const usedNumbers = new Set<number>(roster.map((r) => r[7]));
  const baseOvr = Math.max(66, Math.min(86, Math.round(def.rep * 0.92)));

  let idx = 0;
  while (roster.length < 18) {
    const role = BASE_ROLES[roster.length % BASE_ROLES.length];
    const h = deterministicHash(`${def.id}_p_${idx}_${role}`);
    let firstIdx = (h >>> 4) % firstNames.length;
    let surnameIdx = h % surnames.length;
    let realName = `${firstNames[firstIdx]} ${surnames[surnameIdx]}`;
    let probe = 0;
    while ((usedNames.has(realName) || RESERVED_EXTERNAL_NAMES.has(realName)) && probe < 1024) {
      probe++;
      firstIdx = (firstIdx + 1) % firstNames.length;
      if (probe % firstNames.length === 0) {
        surnameIdx = (surnameIdx + 1) % surnames.length;
      }
      realName = `${firstNames[firstIdx]} ${surnames[surnameIdx]}`;
    }
    usedNames.add(realName);

    const first = firstNames[firstIdx];
    const surname = surnames[surnameIdx];
    const age = 19 + (h % 14);
    const ovrOffset = (h % 7) - 3 - (roster.length >= 11 ? 3 : 0);
    const ovr = Math.max(63, Math.min(85, baseOvr + ovrOffset));
    const pot = Math.min(92, ovr + (age <= 22 ? 6 + (h % 6) : age <= 26 ? 2 + (h % 3) : 0));

    let num = ((h % 35) + 1);
    while (usedNumbers.has(num)) {
      num = (num % 98) + 1;
    }
    usedNumbers.add(num);

    const fictionalName = `${first[0]}. ${surname.slice(0, Math.max(4, surname.length - 1))}`;
    roster.push([fictionalName, realName, age, def.countryCode, role, ovr, pot, num]);
    idx++;
  }

  return {
    id: def.id,
    fictionalName: def.fictionalName,
    realName: def.realName,
    fictionalShort: def.fictionalShort,
    realShort: def.realShort,
    city: def.city,
    stadiumFictional: def.stadiumFictional,
    stadiumReal: def.stadiumReal,
    capacity: def.capacity,
    primary: def.primary,
    secondary: def.secondary,
    accent: def.accent,
    pattern: def.pattern,
    emblemType: def.emblemType,
    crestShape: def.crestShape,
    stars: def.stars,
    foundedYear: def.foundedYear,
    budget: def.budget,
    wageCap: def.wageCap,
    rep: def.rep,
    expectation: def.expectation,
    formation: def.formation,
    roster,
  };
}

const LIGUE_1_DEFS: CompactClubDef[] = [
  {
    id: 'fra_psg',
    fictionalName: 'Paris Royale',
    realName: 'Paris Saint-Germain',
    fictionalShort: 'PRY',
    realShort: 'PSG',
    city: 'Paris',
    stadiumFictional: 'Parc Lumière',
    stadiumReal: 'Parc des Princes',
    capacity: 47929,
    primary: '#004170',
    secondary: '#DA291C',
    accent: '#FFFFFF',
    pattern: 'SOLID',
    emblemType: 'TOWER_EFC',
    crestShape: 'CIRCLE',
    stars: 4,
    foundedYear: 1970,
    budget: 145_000_000,
    wageCap: 5_200_000,
    rep: 92,
    expectation: 'Ligue 1 Şampiyonluğu & Şampiyonlar Ligi Finali',
    formation: '4-3-3',
    countryCode: 'FRA',
    starsRoster: [
      ['L. Chevali', 'Lucas Chevalier', 24, 'FRA', 'GK', 84, 89, 30],
      ['A. Hakimi', 'Achraf Hakimi', 27, 'MAR', 'RB', 88, 89, 2],
      ['Marquinh', 'Marquinhos', 32, 'BRA', 'CB', 86, 86, 5],
      ['W. Pacho', 'Willian Pacho', 24, 'ECU', 'CB', 85, 89, 51],
      ['I. Zabarny', 'Illia Zabarnyi', 24, 'UKR', 'CB', 82, 87, 6],
      ['N. Mendes', 'Nuno Mendes', 24, 'POR', 'LB', 87, 90, 25],
      ['Vitinha', 'Vitinha', 26, 'POR', 'CDM', 88, 90, 17],
      ['J. Neves', 'João Neves', 21, 'POR', 'CM', 86, 92, 87],
      ['W. Zaïre-E', 'Warren Zaïre-Emery', 20, 'FRA', 'CM', 84, 92, 33],
      ['K. Kvarats', 'Khvicha Kvaratskhelia', 25, 'GEO', 'LW', 88, 91, 7],
      ['O. Dembél', 'Ousmane Dembélé', 29, 'FRA', 'RW', 89, 89, 10],
      ['D. Doué', 'Désiré Doué', 21, 'FRA', 'ST', 85, 92, 14],
      ['F. Ruiz', 'Fabián Ruiz', 30, 'ESP', 'CM', 85, 85, 8],
      ['S. Mayulu', 'Senny Mayulu', 20, 'FRA', 'CM', 79, 88, 24],
      ['M. Safonov', 'Matvey Safonov', 27, 'RUS', 'GK', 79, 81, 39],
      ['Q. Ndjanto', 'Quentin Ndjantou', 19, 'FRA', 'RW', 74, 86, 47],
    ],
  },
  {
    id: 'fra_om',
    fictionalName: 'Olympique Phocée',
    realName: 'Olympique de Marseille',
    fictionalShort: 'OPH',
    realShort: 'OM',
    city: 'Marsilya',
    stadiumFictional: 'Stade Méditerranée',
    stadiumReal: 'Stade Vélodrome',
    capacity: 67394,
    primary: '#2FAEE0',
    secondary: '#FFFFFF',
    accent: '#C9A227',
    pattern: 'SOLID',
    emblemType: 'ANCHOR',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1899,
    budget: 58_000_000,
    wageCap: 2_100_000,
    rep: 84,
    expectation: 'Şampiyonlar Ligi Bileti (İlk 3)',
    formation: '4-2-3-1',
    countryCode: 'FRA',
    starsRoster: [
      ['G. Rulli', 'Gerónimo Rulli', 34, 'ARG', 'GK', 81, 81, 1],
      ['L. Balerdi', 'Leonardo Balerdi', 27, 'ARG', 'CB', 82, 84, 5],
      ['P. Højbjer', 'Pierre-Emile Højbjerg', 31, 'DEN', 'CDM', 82, 82, 23],
      ['A. Rabiot', 'Adrien Rabiot', 31, 'FRA', 'CM', 83, 83, 25],
      ['I. Paixão', 'Igor Paixão', 26, 'BRA', 'LW', 81, 84, 14],
      ['A. Gouiri', 'Amine Gouiri', 26, 'ALG', 'ST', 81, 84, 9],
      ['G. Kondog', 'Geoffrey Kondogbia', 33, 'CTA', 'CDM', 78, 78, 19],
    ],
  },
  {
    id: 'fra_asm',
    fictionalName: 'Principauté FC',
    realName: 'AS Monaco',
    fictionalShort: 'PFC',
    realShort: 'ASM',
    city: 'Monako',
    stadiumFictional: 'Stade Rocher',
    stadiumReal: 'Stade Louis-II',
    capacity: 18523,
    primary: '#E51937',
    secondary: '#FFFFFF',
    accent: '#D4AF37',
    pattern: 'SASH',
    emblemType: 'CROWN_RM',
    crestShape: 'SHIELD',
    stars: 2,
    foundedYear: 1924,
    budget: 52_000_000,
    wageCap: 1_900_000,
    rep: 83,
    expectation: 'Şampiyonlar Ligi Bileti',
    formation: '4-2-3-1',
    countryCode: 'FRA',
    starsRoster: [
      ['M. Akliouc', 'Maghnes Akliouche', 24, 'FRA', 'CAM', 82, 88, 11],
      ['D. Zakaria', 'Denis Zakaria', 29, 'SUI', 'CDM', 82, 82, 6],
      ['A. Golovin', 'Aleksandr Golovin', 30, 'RUS', 'CAM', 81, 81, 10],
      ['M. Biereth', 'Mika Biereth', 23, 'DEN', 'ST', 80, 86, 14],
    ],
  },
  {
    id: 'fra_losc',
    fictionalName: 'Flandre Lille',
    realName: 'LOSC Lille',
    fictionalShort: 'FLL',
    realShort: 'LOSC',
    city: 'Lille',
    stadiumFictional: 'Stade Nord',
    stadiumReal: 'Stade Pierre-Mauroy',
    capacity: 50186,
    primary: '#E01E13',
    secondary: '#1D2951',
    accent: '#FFFFFF',
    pattern: 'CHEVRON',
    emblemType: 'WOLF_ROM',
    crestShape: 'SHIELD',
    stars: 2,
    foundedYear: 1944,
    budget: 42_000_000,
    wageCap: 1_550_000,
    rep: 81,
    expectation: 'Avrupa Kupaları (İlk 5)',
    formation: '4-2-3-1',
    countryCode: 'FRA',
    starsRoster: [
      ['A. Bodart', 'Arnaud Bodart', 28, 'BEL', 'GK', 77, 79, 1],
      ['A. Ribeiro', 'Alexsandro Ribeiro', 27, 'BRA', 'CB', 80, 82, 4],
      ['B. André', 'Benjamin André', 36, 'FRA', 'CDM', 78, 78, 21],
      ['H. Haralds', 'Hákon Arnar Haraldsson', 23, 'ISL', 'CAM', 79, 84, 7],
      ['M. Fernán', 'Matías Fernández-Pardo', 21, 'BEL', 'LW', 78, 86, 19],
      ['N. Mukau', 'Ngal\'ayel Mukau', 21, 'COD', 'CM', 76, 84, 17],
    ],
  },
  {
    id: 'fra_ol',
    fictionalName: 'Rhône Lyon',
    realName: 'Olympique Lyonnais',
    fictionalShort: 'RHL',
    realShort: 'OL',
    city: 'Lyon',
    stadiumFictional: 'Parc des Lumières',
    stadiumReal: 'Groupama Stadium',
    capacity: 59186,
    primary: '#FFFFFF',
    secondary: '#14387F',
    accent: '#DA291C',
    pattern: 'SOLID',
    emblemType: 'LION_AV',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1950,
    budget: 40_000_000,
    wageCap: 1_650_000,
    rep: 81,
    expectation: 'Avrupa Kupaları',
    formation: '4-3-3',
    countryCode: 'FRA',
    starsRoster: [
      ['D. Greif', 'Dominik Greif', 29, 'SVK', 'GK', 78, 79, 1],
      ['C. Mata', 'Clinton Mata', 33, 'ANG', 'CB', 78, 78, 22],
      ['C. Tolisso', 'Corentin Tolisso', 32, 'FRA', 'CM', 80, 80, 8],
      ['T. Tessman', 'Tanner Tessmann', 25, 'USA', 'CDM', 77, 82, 15],
      ['T. Almada', 'Thiago Almada', 25, 'ARG', 'CAM', 80, 84, 23],
      ['E. Nuamah', 'Ernest Nuamah', 22, 'GHA', 'RW', 78, 84, 37],
      ['P. Šulc', 'Pavel Šulc', 25, 'CZE', 'CAM', 78, 82, 10],
    ],
  },
  { id: 'fra_ogcn', fictionalName: 'Côte d’Azur', realName: 'OGC Nice', fictionalShort: 'CAZ', realShort: 'NIC', city: 'Nice', stadiumFictional: 'Riviera Arena', stadiumReal: 'Allianz Riviera', capacity: 36178, primary: '#CC0000', secondary: '#111111', accent: '#FFFFFF', pattern: 'STRIPES', emblemType: 'EAGLE', crestShape: 'SHIELD', stars: 1, foundedYear: 1904, budget: 32_000_000, wageCap: 1_250_000, rep: 78, expectation: 'İlk 6 Mücadelesi', formation: '3-4-3', countryCode: 'FRA', starsRoster: [['Y. Diouf', 'Yehvann Diouf', 26, 'SEN', 'GK', 78, 82, 80], ['A. Abdi', 'Ali Abdi', 32, 'TUN', 'LB', 75, 75, 2], ['H. Boudaou', 'Hicham Boudaoui', 27, 'ALG', 'CM', 78, 81, 6], ['S. Diop', 'Sofiane Diop', 26, 'MAR', 'LW', 77, 79, 10]] },
  { id: 'fra_rcl', fictionalName: 'Artois Lens', realName: 'RC Lens', fictionalShort: 'ART', realShort: 'RCL', city: 'Lens', stadiumFictional: 'Stade Sang et Or', stadiumReal: 'Stade Bollaert-Delelis', capacity: 38223, primary: '#E2001A', secondary: '#FFD700', accent: '#111111', pattern: 'HALVES', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 1, foundedYear: 1906, budget: 28_000_000, wageCap: 1_100_000, rep: 77, expectation: 'Üst Sıra', formation: '3-4-2-1', countryCode: 'FRA', starsRoster: [['R. Risser', 'Robin Risser', 21, 'FRA', 'GK', 76, 84, 1], ['M. Sarr', 'Malang Sarr', 27, 'FRA', 'CB', 76, 78, 20], ['A. Thomass', 'Adrien Thomasson', 32, 'FRA', 'CM', 77, 77, 28], ['W. Saïd', 'Wesley Saïd', 31, 'FRA', 'ST', 77, 77, 22]] },
  { id: 'fra_rcsa', fictionalName: 'Alsace Racing', realName: 'RC Strasbourg', fictionalShort: 'ALS', realShort: 'RCS', city: 'Strazburg', stadiumFictional: 'Stade Rhin', stadiumReal: 'Stade de la Meinau', capacity: 26109, primary: '#009FE3', secondary: '#FFFFFF', accent: '#003366', pattern: 'SOLID', emblemType: 'WAVE', crestShape: 'CIRCLE', stars: 1, foundedYear: 1906, budget: 30_000_000, wageCap: 1_050_000, rep: 76, expectation: 'İlk 8', formation: '4-2-3-1', countryCode: 'FRA', starsRoster: [['G. Doué', 'Guéla Doué', 24, 'CIV', 'RB', 78, 84, 22], ['J. Panic', 'Joaquín Panichelli', 24, 'ARG', 'ST', 77, 83, 9], ['S. Amo-Ame', 'Sam Amo-Ameyaw', 20, 'ENG', 'RW', 74, 83, 19]] },
  { id: 'fra_srfc', fictionalName: 'Bretagne Rennes', realName: 'Stade Rennais', fictionalShort: 'BRT', realShort: 'REN', city: 'Rennes', stadiumFictional: 'Parc Armorique', stadiumReal: 'Roazhon Park', capacity: 29778, primary: '#D71920', secondary: '#111111', accent: '#FFFFFF', pattern: 'HALVES', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 1, foundedYear: 1901, budget: 34_000_000, wageCap: 1_200_000, rep: 77, expectation: 'İlk 7', formation: '4-3-3', countryCode: 'FRA', starsRoster: [['B. Samba', 'Brice Samba', 32, 'FRA', 'GK', 80, 80, 30], ['L. Brassie', 'Lilian Brassier', 26, 'FRA', 'CB', 77, 80, 4], ['S. Fofana', 'Seko Fofana', 31, 'CIV', 'CM', 79, 79, 8], ['E. Lepaul', 'Estéban Lepaul', 26, 'FRA', 'ST', 77, 80, 9]] },
  { id: 'fra_sb29', fictionalName: 'Finistère Brest', realName: 'Stade Brestois 29', fictionalShort: 'FIN', realShort: 'BRE', city: 'Brest', stadiumFictional: 'Stade Océan', stadiumReal: 'Stade Francis-Le Blé', capacity: 15220, primary: '#E2001A', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'ANCHOR', crestShape: 'SHIELD', stars: 0, foundedYear: 1950, budget: 18_000_000, wageCap: 820_000, rep: 75, expectation: 'Orta Sıra', formation: '4-3-3', countryCode: 'FRA' },
  { id: 'fra_tfc', fictionalName: 'Occitanie FC', realName: 'Toulouse FC', fictionalShort: 'OCC', realShort: 'TFC', city: 'Toulouse', stadiumFictional: 'Stade Garonne', stadiumReal: 'Stadium de Toulouse', capacity: 33150, primary: '#5F259F', secondary: '#FFFFFF', accent: '#111111', pattern: 'STRIPES', emblemType: 'CROSS_CEL', crestShape: 'CIRCLE', stars: 0, foundedYear: 1970, budget: 20_000_000, wageCap: 840_000, rep: 74, expectation: 'Orta Sıra', formation: '3-4-3', countryCode: 'FRA' },
  { id: 'fra_sdr', fictionalName: 'Champagne Reims', realName: 'Le Mans FC', fictionalShort: 'CHP', realShort: 'LMF', city: 'Le Mans', stadiumFictional: 'Stade Marne', stadiumReal: 'Stade Marie-Marvingt', capacity: 25064, primary: '#D71920', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'SOLID', emblemType: 'CROWN_RSO', crestShape: 'SHIELD', stars: 1, foundedYear: 1931, budget: 19_000_000, wageCap: 790_000, rep: 74, expectation: 'Orta Sıra', formation: '4-3-3', countryCode: 'FRA' },
  { id: 'fra_fcn', fictionalName: 'Loire Canaris', realName: 'ES Troyes AC', fictionalShort: 'LOI', realShort: 'EST', city: 'Troyes', stadiumFictional: 'Stade Atlantique', stadiumReal: 'Stade de l\'Aube', capacity: 20400, primary: '#FDE100', secondary: '#008B47', accent: '#111111', pattern: 'SOLID', emblemType: 'CANARY', crestShape: 'SHIELD', stars: 2, foundedYear: 1943, budget: 16_000_000, wageCap: 760_000, rep: 73, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'FRA' },
  { id: 'fra_aja', fictionalName: 'Bourgogne Auxerre', realName: 'AJ Auxerre', fictionalShort: 'BRG', realShort: 'AJA', city: 'Auxerre', stadiumFictional: 'Stade Yonne', stadiumReal: 'Stade de l’Abbé-Deschamps', capacity: 18541, primary: '#FFFFFF', secondary: '#0055A4', accent: '#111111', pattern: 'SOLID', emblemType: 'CROSS_CEL', crestShape: 'SHIELD', stars: 1, foundedYear: 1905, budget: 14_000_000, wageCap: 680_000, rep: 72, expectation: 'Ligde Kalma', formation: '5-4-1', countryCode: 'FRA' },
  { id: 'fra_sco', fictionalName: 'Anjou SCO', realName: 'Angers SCO', fictionalShort: 'ANJ', realShort: 'ANG', city: 'Angers', stadiumFictional: 'Stade Maine', stadiumReal: 'Stade Raymond Kopa', capacity: 19800, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'STRIPES', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 0, foundedYear: 1919, budget: 12_000_000, wageCap: 610_000, rep: 70, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'FRA' },
  { id: 'fra_hac', fictionalName: 'Normandie Havre', realName: 'Le Havre AC', fictionalShort: 'NRM', realShort: 'HAC', city: 'Le Havre', stadiumFictional: 'Stade Manche', stadiumReal: 'Stade Océane', capacity: 25178, primary: '#75B2DD', secondary: '#1B365D', accent: '#FFFFFF', pattern: 'HALVES', emblemType: 'WAVE', crestShape: 'CIRCLE', stars: 0, foundedYear: 1872, budget: 11_000_000, wageCap: 590_000, rep: 70, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'FRA' },
  { id: 'fra_fcl', fictionalName: 'Morbihan Lorient', realName: 'FC Lorient', fictionalShort: 'MRB', realShort: 'FCL', city: 'Lorient', stadiumFictional: 'Stade Scorff', stadiumReal: 'Stade du Moustoir', capacity: 18890, primary: '#FF6600', secondary: '#111111', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 1926, budget: 13_000_000, wageCap: 640_000, rep: 71, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'FRA' },
  { id: 'fra_pfc', fictionalName: 'Métropole Paris', realName: 'Paris FC', fictionalShort: 'MTP', realShort: 'PFC', city: 'Paris', stadiumFictional: 'Stade Seine', stadiumReal: 'Stade Charléty', capacity: 20000, primary: '#1C3D7A', secondary: '#FFFFFF', accent: '#E31837', pattern: 'SOLID', emblemType: 'TOWER_EFC', crestShape: 'CIRCLE', stars: 0, foundedYear: 1969, budget: 25_000_000, wageCap: 880_000, rep: 73, expectation: 'Orta Sıra', formation: '4-3-3', countryCode: 'FRA', starsRoster: [['O. Nkambad', 'Obed Nkambadio', 23, 'FRA', 'GK', 74, 81, 1], ['O. Ataíde', 'Otávio Ataíde', 24, 'BRA', 'CB', 76, 82, 4], ['M. López', 'Maxime López', 28, 'FRA', 'CM', 77, 78, 8], ['I. Kebbal', 'Ilan Kebbal', 28, 'ALG', 'RW', 76, 77, 10]] },
];

const EREDIVISIE_DEFS: CompactClubDef[] = [
  {
    id: 'ned_psv',
    fictionalName: 'Brabant Eindhoven',
    realName: 'PSV Eindhoven',
    fictionalShort: 'BRB',
    realShort: 'PSV',
    city: 'Eindhoven',
    stadiumFictional: 'Lichtstad Arena',
    stadiumReal: 'Philips Stadion',
    capacity: 35000,
    primary: '#ED1C24',
    secondary: '#FFFFFF',
    accent: '#111111',
    pattern: 'STRIPES',
    emblemType: 'STARS_4',
    crestShape: 'OVAL',
    stars: 3,
    foundedYear: 1913,
    budget: 48_000_000,
    wageCap: 1_550_000,
    rep: 83,
    expectation: 'Eredivisie Şampiyonluğu',
    formation: '4-3-3',
    countryCode: 'NED',
    starsRoster: [
      ['J. Schoute', 'Jerdy Schouten', 29, 'NED', 'CDM', 82, 82, 22],
      ['J. Veerman', 'Joey Veerman', 27, 'NED', 'CM', 82, 83, 23],
      ['I. Saibari', 'Ismael Saibari', 25, 'MAR', 'CAM', 81, 86, 34],
      ['R. van Bom', 'Ruben van Bommel', 22, 'NED', 'LW', 78, 86, 7],
      ['I. Perišić', 'Ivan Perišić', 37, 'CRO', 'RW', 78, 78, 5],
      ['R. Pepi', 'Ricardo Pepi', 23, 'USA', 'ST', 80, 86, 9],
      ['R. Flaming', 'Ryan Flamingo', 23, 'NED', 'CB', 78, 85, 6],
    ],
  },
  {
    id: 'ned_aja',
    fictionalName: 'Amstel AFC',
    realName: 'AFC Ajax',
    fictionalShort: 'AMS',
    realShort: 'AJA',
    city: 'Amsterdam',
    stadiumFictional: 'Amstel Arena',
    stadiumReal: 'Johan Cruyff Arena',
    capacity: 55865,
    primary: '#FFFFFF',
    secondary: '#D2122E',
    accent: '#111111',
    pattern: 'SOLID',
    emblemType: 'STARS_4',
    crestShape: 'CIRCLE',
    stars: 3,
    foundedYear: 1900,
    budget: 44_000_000,
    wageCap: 1_500_000,
    rep: 83,
    expectation: 'Şampiyonluk Yarışı',
    formation: '4-3-3',
    countryCode: 'NED',
    starsRoster: [
      ['J. Šutalo', 'Josip Šutalo', 26, 'CRO', 'CB', 79, 83, 37],
      ['Y. Baas', 'Youri Baas', 23, 'NED', 'CB', 77, 84, 15],
      ['K. Fitz-Ji', 'Kian Fitz-Jim', 23, 'NED', 'CM', 76, 83, 28],
      ['O. Gloukh', 'Oscar Gloukh', 22, 'ISR', 'CAM', 79, 86, 10],
      ['M. Godts', 'Mika Godts', 21, 'BEL', 'LW', 79, 87, 11],
      ['K. Dolberg', 'Kasper Dolberg', 29, 'DEN', 'ST', 78, 79, 9],
    ],
  },
  {
    id: 'ned_fey',
    fictionalName: 'Maas Rotterdam',
    realName: 'Feyenoord',
    fictionalShort: 'MAA',
    realShort: 'FEY',
    city: 'Rotterdam',
    stadiumFictional: 'Haven Stadion',
    stadiumReal: 'De Kuip',
    capacity: 47500,
    primary: '#EE1C25',
    secondary: '#FFFFFF',
    accent: '#111111',
    pattern: 'HALVES',
    emblemType: 'ANCHOR',
    crestShape: 'CIRCLE',
    stars: 2,
    foundedYear: 1908,
    budget: 40_000_000,
    wageCap: 1_400_000,
    rep: 82,
    expectation: 'Şampiyonluk & Şampiyonlar Ligi',
    formation: '4-3-3',
    countryCode: 'NED',
    starsRoster: [
      ['T. Wellenr', 'Timon Wellenreuther', 30, 'GER', 'GK', 78, 78, 22],
      ['T. Watanab', 'Tsuyoshi Watanabe', 29, 'JPN', 'CB', 78, 78, 4],
      ['H. In-beom', 'Hwang In-beom', 30, 'KOR', 'CM', 79, 79, 6],
      ['S. Steijn', 'Sem Steijn', 24, 'NED', 'CAM', 79, 84, 14],
      ['A. Hadj Mo', 'Anis Hadj Moussa', 24, 'ALG', 'RW', 78, 85, 23],
      ['A. Ueda', 'Ayase Ueda', 28, 'JPN', 'ST', 78, 79, 9],
    ],
  },
  { id: 'ned_az', fictionalName: 'Noord-Holland AZ', realName: 'AZ Alkmaar', fictionalShort: 'NHA', realShort: 'AZ', city: 'Alkmaar', stadiumFictional: 'Kaasmarkt Stadion', stadiumReal: 'AFAS Stadion', capacity: 19500, primary: '#DB0029', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'WINDMILL', crestShape: 'SHIELD', stars: 1, foundedYear: 1967, budget: 24_000_000, wageCap: 920_000, rep: 78, expectation: 'Avrupa Kupaları (İlk 4)', formation: '4-2-3-1', countryCode: 'NED', starsRoster: [['R. Owusu', 'Rome-Jayden Owusu-Oduro', 22, 'NED', 'GK', 75, 83, 1], ['W. Goes', 'Wouter Goes', 22, 'NED', 'CB', 76, 84, 3], ['S. Mijnans', 'Sven Mijnans', 26, 'NED', 'CAM', 77, 80, 10], ['T. Parrott', 'Troy Parrott', 24, 'IRL', 'ST', 77, 82, 9]] },
  { id: 'ned_twe', fictionalName: 'Overijssel Twente', realName: 'FC Twente', fictionalShort: 'OVR', realShort: 'TWE', city: 'Enschede', stadiumFictional: 'Oost Stadion', stadiumReal: 'De Grolsch Veste', capacity: 30205, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'HORSE_ITFC', crestShape: 'SHIELD', stars: 1, foundedYear: 1965, budget: 20_000_000, wageCap: 820_000, rep: 77, expectation: 'İlk 5', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_utr', fictionalName: 'Domstad Utrecht', realName: 'FC Utrecht', fictionalShort: 'DOM', realShort: 'UTR', city: 'Utrecht', stadiumFictional: 'Dom Stadion', stadiumReal: 'Stadion Galgenwaard', capacity: 23750, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SASH', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1970, budget: 16_000_000, wageCap: 720_000, rep: 75, expectation: 'Avrupa Play-off', formation: '4-3-3', countryCode: 'NED' },
  { id: 'ned_gae', fictionalName: 'IJssel Eagles', realName: 'Go Ahead Eagles', fictionalShort: 'IJS', realShort: 'GAE', city: 'Deventer', stadiumFictional: 'Adelaar Park', stadiumReal: 'De Adelaarshorst', capacity: 10400, primary: '#E30613', secondary: '#FFD700', accent: '#FFFFFF', pattern: 'STRIPES', emblemType: 'EAGLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1902, budget: 10_000_000, wageCap: 520_000, rep: 72, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_nec', fictionalName: 'Waal Nijmegen', realName: 'NEC Nijmegen', fictionalShort: 'WAA', realShort: 'NEC', city: 'Nijmegen', stadiumFictional: 'Waal Stadion', stadiumReal: 'Goffertstadion', capacity: 12500, primary: '#E30613', secondary: '#00843D', accent: '#111111', pattern: 'HALVES', emblemType: 'EAGLE_DOUBLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1900, budget: 11_000_000, wageCap: 540_000, rep: 72, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_hee', fictionalName: 'Friesland SC', realName: 'sc Heerenveen', fictionalShort: 'FRI', realShort: 'HEE', city: 'Heerenveen', stadiumFictional: 'Fries Stadion', stadiumReal: 'Abe Lenstra Stadion', capacity: 27224, primary: '#005BAC', secondary: '#FFFFFF', accent: '#E30613', pattern: 'STRIPES', emblemType: 'WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 1920, budget: 11_000_000, wageCap: 560_000, rep: 72, expectation: 'Orta Sıra', formation: '4-3-3', countryCode: 'NED' },
  { id: 'ned_spa', fictionalName: 'Spangen Rotterdam', realName: 'Sparta Rotterdam', fictionalShort: 'SPG', realShort: 'SPA', city: 'Rotterdam', stadiumFictional: 'Kasteel Park', stadiumReal: 'Het Kasteel', capacity: 11026, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'STRIPES', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 1, foundedYear: 1888, budget: 9_500_000, wageCap: 490_000, rep: 71, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_for', fictionalName: 'Limburg Sittard', realName: 'Fortuna Sittard', fictionalShort: 'LMB', realShort: 'FOR', city: 'Sittard', stadiumFictional: 'Zuid Stadion', stadiumReal: 'Fortuna Sittard Stadion', capacity: 12800, primary: '#FFD700', secondary: '#00843D', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'STAR_GREEN', crestShape: 'CIRCLE', stars: 0, foundedYear: 1968, budget: 8_500_000, wageCap: 460_000, rep: 70, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'NED' },
  { id: 'ned_gro', fictionalName: 'Noord Groningen', realName: 'FC Groningen', fictionalShort: 'GRN', realShort: 'GRO', city: 'Groningen', stadiumFictional: 'Martini Stadion', stadiumReal: 'Euroborg', capacity: 22550, primary: '#00843D', secondary: '#FFFFFF', accent: '#111111', pattern: 'STRIPES', emblemType: 'STAR_GREEN', crestShape: 'SHIELD', stars: 0, foundedYear: 1971, budget: 9_000_000, wageCap: 480_000, rep: 71, expectation: 'Orta Sıra', formation: '4-4-2', countryCode: 'NED' },
  { id: 'ned_pec', fictionalName: 'Overijssel Zwolle', realName: 'PEC Zwolle', fictionalShort: 'ZWL', realShort: 'PEC', city: 'Zwolle', stadiumFictional: 'Blauwvinger Park', stadiumReal: 'MAC³PARK Stadion', capacity: 14000, primary: '#005BAC', secondary: '#FFFFFF', accent: '#111111', pattern: 'HOOPS', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 0, foundedYear: 1910, budget: 7_500_000, wageCap: 430_000, rep: 69, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_her', fictionalName: 'Almelo Zwart-Wit', realName: 'ADO Den Haag', fictionalShort: 'ALM', realShort: 'ADO', city: 'Lahey', stadiumFictional: 'Twente Arena', stadiumReal: 'Asito Stadion', capacity: 12080, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'STRIPES', emblemType: 'LION_AV', crestShape: 'SHIELD', stars: 0, foundedYear: 1903, budget: 7_000_000, wageCap: 420_000, rep: 69, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'NED' },
  { id: 'ned_nac', fictionalName: 'Breda Geel-Zwart', realName: 'SBV Excelsior', fictionalShort: 'BRD', realShort: 'EXC', city: 'Rotterdam', stadiumFictional: 'Brabant Park', stadiumReal: 'Rat Verlegh Stadion', capacity: 19000, primary: '#FFD700', secondary: '#111111', accent: '#FFFFFF', pattern: 'SASH', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1912, budget: 7_200_000, wageCap: 410_000, rep: 69, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'NED' },
  { id: 'ned_wil', fictionalName: 'Tilburg Tricolores', realName: 'Willem II', fictionalShort: 'TLB', realShort: 'WIL', city: 'Tilburg', stadiumFictional: 'Koning Park', stadiumReal: 'Koning Willem II Stadion', capacity: 14700, primary: '#E30613', secondary: '#FFFFFF', accent: '#005BAC', pattern: 'STRIPES', emblemType: 'CROWN_RM', crestShape: 'SHIELD', stars: 0, foundedYear: 1896, budget: 6_800_000, wageCap: 400_000, rep: 68, expectation: 'Ligde Kalma', formation: '5-3-2', countryCode: 'NED' },
  { id: 'ned_rkc', fictionalName: 'Waalwijk Geel', realName: 'SC Cambuur', fictionalShort: 'WWK', realShort: 'CAM', city: 'Leeuwarden', stadiumFictional: 'Langstraat Park', stadiumReal: 'Mandemakers Stadion', capacity: 7500, primary: '#FFD700', secondary: '#005BAC', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'WINDMILL', crestShape: 'CIRCLE', stars: 0, foundedYear: 1940, budget: 5_800_000, wageCap: 370_000, rep: 67, expectation: 'Ligde Kalma', formation: '4-3-3', countryCode: 'NED' },
  { id: 'ned_vol', fictionalName: 'Markermeer FC', realName: 'SC Telstar', fictionalShort: 'MRK', realShort: 'TEL', city: 'Velsen', stadiumFictional: 'Dijk Stadion', stadiumReal: 'Kras Stadion', capacity: 6984, primary: '#FF6600', secondary: '#111111', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'WAVE', crestShape: 'CIRCLE', stars: 0, foundedYear: 1977, budget: 5_500_000, wageCap: 350_000, rep: 67, expectation: 'Ligde Kalma', formation: '4-3-3', countryCode: 'NED' },
];

const LIGA_PORTUGAL_DEFS: CompactClubDef[] = [
  {
    id: 'por_scp',
    fictionalName: 'Lisboa Leões',
    realName: 'Sporting CP',
    fictionalShort: 'LSL',
    realShort: 'SCP',
    city: 'Lizbon',
    stadiumFictional: 'Estádio Verde',
    stadiumReal: 'Estádio José Alvalade',
    capacity: 50095,
    primary: '#008057',
    secondary: '#FFFFFF',
    accent: '#D4AF37',
    pattern: 'HOOPS',
    emblemType: 'LION_AV',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1906,
    budget: 52_000_000,
    wageCap: 1_650_000,
    rep: 84,
    expectation: 'Liga Portugal Şampiyonluğu',
    formation: '3-4-2-1',
    countryCode: 'POR',
    starsRoster: [
      ['R. Silva', 'Rui Silva', 32, 'POR', 'GK', 79, 79, 1],
      ['G. Inácio', 'Gonçalo Inácio', 25, 'POR', 'CB', 83, 88, 25],
      ['Z. Debast', 'Zeno Debast', 22, 'BEL', 'CB', 80, 86, 6],
      ['J. Simões', 'João Simões', 19, 'POR', 'CM', 76, 86, 52],
      ['P. Gonçalv', 'Pedro Gonçalves', 28, 'POR', 'CAM', 83, 84, 8],
      ['F. Trincão', 'Francisco Trincão', 26, 'POR', 'RW', 83, 86, 17],
      ['G. Catamo', 'Geny Catamo', 25, 'MOZ', 'RW', 78, 83, 21],
      ['F. Ioannid', 'Fotis Ioannidis', 26, 'GRE', 'ST', 79, 82, 9],
    ],
  },
  {
    id: 'por_slb',
    fictionalName: 'Águias Lisboa',
    realName: 'SL Benfica',
    fictionalShort: 'AGL',
    realShort: 'SLB',
    city: 'Lizbon',
    stadiumFictional: 'Estádio da Luzia',
    stadiumReal: 'Estádio da Luz',
    capacity: 64642,
    primary: '#E83030',
    secondary: '#FFFFFF',
    accent: '#D4AF37',
    pattern: 'SOLID',
    emblemType: 'EAGLE',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1904,
    budget: 56_000_000,
    wageCap: 1_800_000,
    rep: 85,
    expectation: 'Liga Portugal Şampiyonluğu',
    formation: '4-3-3',
    countryCode: 'POR',
    starsRoster: [
      ['A. Trubin', 'Anatoliy Trubin', 25, 'UKR', 'GK', 83, 88, 1],
      ['T. Araújo', 'Tomás Araújo', 24, 'POR', 'CB', 81, 86, 44],
      ['N. Otamend', 'Nicolás Otamendi', 38, 'ARG', 'CB', 78, 78, 30],
      ['F. Aursne', 'Fredrik Aursnes', 30, 'NOR', 'CM', 82, 82, 8],
      ['R. Ríos', 'Richard Ríos', 26, 'COL', 'CM', 80, 84, 20],
      ['G. Sudakov', 'Georgiy Sudakov', 24, 'UKR', 'CAM', 81, 86, 10],
      ['A. Schjeld', 'Andreas Schjelderup', 22, 'NOR', 'LW', 80, 88, 21],
      ['V. Pavlidi', 'Vangelis Pavlidis', 27, 'GRE', 'ST', 82, 84, 14],
    ],
  },
  {
    id: 'por_fcp',
    fictionalName: 'Dragões Porto',
    realName: 'FC Porto',
    fictionalShort: 'DRP',
    realShort: 'FCP',
    city: 'Porto',
    stadiumFictional: 'Estádio Douro',
    stadiumReal: 'Estádio do Dragão',
    capacity: 50033,
    primary: '#00428C',
    secondary: '#FFFFFF',
    accent: '#D4AF37',
    pattern: 'STRIPES',
    emblemType: 'DRAGON_WRE',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1893,
    budget: 45_000_000,
    wageCap: 1_550_000,
    rep: 84,
    expectation: 'Şampiyonluk Yarışı',
    formation: '4-2-3-1',
    countryCode: 'POR',
    starsRoster: [
      ['D. Costa', 'Diogo Costa', 27, 'POR', 'GK', 86, 89, 99],
      ['M. FernanP', 'Martim Fernandes', 20, 'POR', 'RB', 77, 86, 52],
      ['A. Varela', 'Alan Varela', 25, 'ARG', 'CDM', 82, 86, 22],
      ['G. Veiga', 'Gabri Veiga', 24, 'ESP', 'CM', 80, 85, 10],
      ['R. Mora', 'Rodrigo Mora', 19, 'POR', 'CAM', 80, 91, 86],
      ['Pepê', 'Pepê', 29, 'BRA', 'LW', 79, 79, 11],
      ['S. Aghehow', 'Samu Aghehowa', 22, 'ESP', 'ST', 82, 89, 9],
    ],
  },
  { id: 'por_scb', fictionalName: 'Minho Braga', realName: 'SC Braga', fictionalShort: 'MNH', realShort: 'SCB', city: 'Braga', stadiumFictional: 'Estádio Pedreira', stadiumReal: 'Estádio Municipal de Braga', capacity: 30286, primary: '#E30613', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'SOLID', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 1, foundedYear: 1921, budget: 22_000_000, wageCap: 850_000, rep: 78, expectation: 'İlk 4 & Avrupa', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_vsc', fictionalName: 'Guimarães Conquistadores', realName: 'Vitória SC', fictionalShort: 'GUI', realShort: 'VSC', city: 'Guimarães', stadiumFictional: 'Estádio Castelo', stadiumReal: 'Estádio D. Afonso Henriques', capacity: 30000, primary: '#FFFFFF', secondary: '#111111', accent: '#D4AF37', pattern: 'SOLID', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1922, budget: 14_000_000, wageCap: 620_000, rep: 75, expectation: 'İlk 5', formation: '4-3-3', countryCode: 'POR' },
  { id: 'por_scl', fictionalName: 'Açores Clara', realName: 'Santa Clara', fictionalShort: 'ACR', realShort: 'SCL', city: 'Ponta Delgada', stadiumFictional: 'Estádio Atlântico', stadiumReal: 'Estádio de São Miguel', capacity: 12500, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'EAGLE', crestShape: 'SHIELD', stars: 0, foundedYear: 1921, budget: 9_000_000, wageCap: 460_000, rep: 72, expectation: 'Üst Orta Sıra', formation: '3-4-3', countryCode: 'POR' },
  { id: 'por_fam', fictionalName: 'Famalicão FC', realName: 'FC Famalicão', fictionalShort: 'FML', realShort: 'FAM', city: 'Vila Nova de Famalicão', stadiumFictional: 'Estádio Minho', stadiumReal: 'Estádio Municipal 22 de Junho', capacity: 5186, primary: '#00428C', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 0, foundedYear: 1931, budget: 9_500_000, wageCap: 480_000, rep: 72, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_cas', fictionalName: 'Pina Lisboa', realName: 'Casa Pia AC', fictionalShort: 'PIN', realShort: 'CPA', city: 'Lizbon', stadiumFictional: 'Estádio Pina', stadiumReal: 'Estádio Municipal de Rio Maior', capacity: 7000, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'SOLID', emblemType: 'TOWER_EFC', crestShape: 'SHIELD', stars: 0, foundedYear: 1920, budget: 8_000_000, wageCap: 430_000, rep: 71, expectation: 'Orta Sıra', formation: '3-4-3', countryCode: 'POR' },
  { id: 'por_rio', fictionalName: 'Vila do Conde', realName: 'Rio Ave FC', fictionalShort: 'VDC', realShort: 'RIO', city: 'Vila do Conde', stadiumFictional: 'Estádio Ave', stadiumReal: 'Estádio dos Arcos', capacity: 5300, primary: '#008057', secondary: '#FFFFFF', accent: '#111111', pattern: 'STRIPES', emblemType: 'ANCHOR', crestShape: 'SHIELD', stars: 0, foundedYear: 1939, budget: 8_200_000, wageCap: 440_000, rep: 71, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_mor', fictionalName: 'Moreira Cónegos', realName: 'Moreirense FC', fictionalShort: 'MRC', realShort: 'MOR', city: 'Moreira de Cónegos', stadiumFictional: 'Parque Verde', stadiumReal: 'Parque Joaquim de Almeida Freitas', capacity: 6153, primary: '#008057', secondary: '#FFFFFF', accent: '#111111', pattern: 'HOOPS', emblemType: 'STAR_GREEN', crestShape: 'SHIELD', stars: 0, foundedYear: 1938, budget: 7_500_000, wageCap: 410_000, rep: 70, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_gil', fictionalName: 'Barcelos Galos', realName: 'Gil Vicente FC', fictionalShort: 'BRC', realShort: 'GIL', city: 'Barcelos', stadiumFictional: 'Estádio Galo', stadiumReal: 'Estádio Cidade de Barcelos', capacity: 12046, primary: '#E30613', secondary: '#00428C', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'COCKEREL', crestShape: 'SHIELD', stars: 0, foundedYear: 1924, budget: 7_200_000, wageCap: 400_000, rep: 70, expectation: 'Ligde Kalma', formation: '4-3-3', countryCode: 'POR' },
  { id: 'por_est', fictionalName: 'Cascais Praia', realName: 'Estoril Praia', fictionalShort: 'CSC', realShort: 'EST', city: 'Estoril', stadiumFictional: 'Estádio Sol', stadiumReal: 'Estádio António Coimbra da Mota', capacity: 8000, primary: '#FFD700', secondary: '#00428C', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'SUN_WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 1939, budget: 7_800_000, wageCap: 410_000, rep: 70, expectation: 'Orta Sıra', formation: '3-4-3', countryCode: 'POR' },
  { id: 'por_ama', fictionalName: 'Amadora Tricolor', realName: 'Estrela da Amadora', fictionalShort: 'AMD', realShort: 'AMA', city: 'Amadora', stadiumFictional: 'Estádio Estrela', stadiumReal: 'Estádio José Gomes', capacity: 9288, primary: '#E30613', secondary: '#008057', accent: '#FFFFFF', pattern: 'STRIPES', emblemType: 'STAR_GREEN', crestShape: 'SHIELD', stars: 0, foundedYear: 1932, budget: 6_500_000, wageCap: 370_000, rep: 69, expectation: 'Ligde Kalma', formation: '3-4-3', countryCode: 'POR' },
  { id: 'por_aro', fictionalName: 'Arouca Serra', realName: 'FC Arouca', fictionalShort: 'ARS', realShort: 'ARO', city: 'Arouca', stadiumFictional: 'Estádio Serra', stadiumReal: 'Estádio Municipal de Arouca', capacity: 5600, primary: '#FFD700', secondary: '#00428C', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'SNOW_PEAK', crestShape: 'SHIELD', stars: 0, foundedYear: 1951, budget: 6_800_000, wageCap: 380_000, rep: 69, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_nac', fictionalName: 'Madeira Alvinegro', realName: 'CD Nacional', fictionalShort: 'MDR', realShort: 'NAC', city: 'Funchal', stadiumFictional: 'Estádio Ilha', stadiumReal: 'Estádio da Madeira', capacity: 5200, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'STRIPES', emblemType: 'WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 1910, budget: 6_200_000, wageCap: 350_000, rep: 68, expectation: 'Ligde Kalma', formation: '4-3-3', countryCode: 'POR' },
  { id: 'por_avs', fictionalName: 'Vila das Aves', realName: 'Académico Viseu FC', fictionalShort: 'VDA', realShort: 'ACV', city: 'Viseu', stadiumFictional: 'Estádio Aves', stadiumReal: 'Estádio do CD Aves', capacity: 6230, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'FALCON', crestShape: 'SHIELD', stars: 0, foundedYear: 2023, budget: 5_800_000, wageCap: 340_000, rep: 67, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'POR' },
  { id: 'por_far', fictionalName: 'Algarve Faro', realName: 'CS Marítimo', fictionalShort: 'ALG', realShort: 'CSM', city: 'Funchal', stadiumFictional: 'Estádio Sul', stadiumReal: 'Estádio de São Luís', capacity: 7000, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'HALVES', emblemType: 'LION_AV', crestShape: 'SHIELD', stars: 0, foundedYear: 1910, budget: 5_500_000, wageCap: 330_000, rep: 67, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'POR' },
  { id: 'por_boa', fictionalName: 'Xadrez Porto', realName: 'FC Alverca', fictionalShort: 'XDR', realShort: 'ALV', city: 'Alverca', stadiumFictional: 'Estádio Bessa', stadiumReal: 'Estádio do Bessa', capacity: 28263, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'HALVES', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 1, foundedYear: 1903, budget: 6_000_000, wageCap: 360_000, rep: 68, expectation: 'Ligde Kalma', formation: '4-2-3-1', countryCode: 'POR' },
];

const BELGIAN_PRO_LEAGUE_DEFS: CompactClubDef[] = [
  {
    id: 'bel_bru',
    fictionalName: 'Vlaanderen Brugge',
    realName: 'Club Brugge KV',
    fictionalShort: 'VLB',
    realShort: 'BRU',
    city: 'Brugge',
    stadiumFictional: 'Brugge Arena',
    stadiumReal: 'Jan Breydel Stadium',
    capacity: 29042,
    primary: '#0055A4',
    secondary: '#111111',
    accent: '#FFFFFF',
    pattern: 'STRIPES',
    emblemType: 'CROWN_RM',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1891,
    budget: 38_000_000,
    wageCap: 1_250_000,
    rep: 81,
    expectation: 'Belçika Pro Lig Şampiyonluğu',
    formation: '4-2-3-1',
    countryCode: 'BEL',
    starsRoster: [
      ['S. Mignole', 'Simon Mignolet', 38, 'BEL', 'GK', 79, 79, 22],
      ['J. Ordóñez', 'Joel Ordóñez', 22, 'ECU', 'CB', 79, 87, 4],
      ['J. Seys', 'Joaquin Seys', 21, 'BEL', 'LB', 77, 85, 65],
      ['R. Onyedik', 'Raphael Onyedika', 25, 'NGA', 'CDM', 79, 84, 15],
      ['H. Vanaken', 'Hans Vanaken', 34, 'BEL', 'CAM', 81, 81, 20],
      ['C. Forbs', 'Carlos Forbs', 22, 'POR', 'RW', 76, 84, 9],
    ],
  },
  {
    id: 'bel_usg',
    fictionalName: 'Saint-Gilles Union',
    realName: 'Royale Union SG',
    fictionalShort: 'SGU',
    realShort: 'USG',
    city: 'Brüksel',
    stadiumFictional: 'Parc Duden',
    stadiumReal: 'Joseph Marien Stadium',
    capacity: 9400,
    primary: '#FFD700',
    secondary: '#00428C',
    accent: '#FFFFFF',
    pattern: 'SOLID',
    emblemType: 'STAR_GREEN',
    crestShape: 'SHIELD',
    stars: 2,
    foundedYear: 1897,
    budget: 26_000_000,
    wageCap: 920_000,
    rep: 79,
    expectation: 'Şampiyonluk Yarışı',
    formation: '3-5-2',
    countryCode: 'BEL',
    starsRoster: [
      ['A. Moris', 'Anthony Moris', 36, 'LUX', 'GK', 75, 75, 49],
      ['K. Mac All', 'Kevin Mac Allister', 28, 'ARG', 'CB', 77, 78, 5],
      ['A. Zorgane', 'Adem Zorgane', 26, 'ALG', 'CM', 77, 80, 8],
      ['R. Florucz', 'Raul Florucz', 25, 'AUT', 'ST', 76, 81, 9],
    ],
  },
  {
    id: 'bel_gnk',
    fictionalName: 'Limburg Genk',
    realName: 'KRC Genk',
    fictionalShort: 'LMG',
    realShort: 'GNK',
    city: 'Genk',
    stadiumFictional: 'Limburg Arena',
    stadiumReal: 'Cegeka Arena',
    capacity: 23718,
    primary: '#0055A4',
    secondary: '#FFFFFF',
    accent: '#111111',
    pattern: 'SOLID',
    emblemType: 'DIAMOND_BVB',
    crestShape: 'SHIELD',
    stars: 2,
    foundedYear: 1988,
    budget: 28_000_000,
    wageCap: 980_000,
    rep: 79,
    expectation: 'Şampiyonluk Yarışı',
    formation: '4-2-3-1',
    countryCode: 'BEL',
    starsRoster: [
      ['M. Smets', 'Matte Smets', 22, 'BEL', 'CB', 77, 85, 6],
      ['B. Heynen', 'Bryan Heynen', 29, 'BEL', 'CM', 77, 77, 8],
      ['K. Karetsa', 'Konstantinos Karetsas', 18, 'GRE', 'CAM', 76, 89, 20],
      ['J. Steucke', 'Jarne Steuckers', 24, 'BEL', 'RW', 76, 82, 7],
    ],
  },
  {
    id: 'bel_and',
    fictionalName: 'Brussel Paars-Wit',
    realName: 'RSC Anderlecht',
    fictionalShort: 'BPW',
    realShort: 'AND',
    city: 'Brüksel',
    stadiumFictional: 'Brussel Park',
    stadiumReal: 'Lotto Park',
    capacity: 21500,
    primary: '#5F259F',
    secondary: '#FFFFFF',
    accent: '#D4AF37',
    pattern: 'SOLID',
    emblemType: 'CROWN_RM',
    crestShape: 'SHIELD',
    stars: 3,
    foundedYear: 1908,
    budget: 27_000_000,
    wageCap: 1_050_000,
    rep: 79,
    expectation: 'İlk 3 & Avrupa',
    formation: '4-3-3',
    countryCode: 'BEL',
    starsRoster: [
      ['C. Coosema', 'Colin Coosemans', 34, 'BEL', 'GK', 75, 75, 26],
      ['K. Sardell', 'Killian Sardella', 24, 'BEL', 'RB', 76, 81, 54],
      ['N. De Cat', 'Nathan De Cat', 18, 'BEL', 'CM', 74, 87, 74],
      ['T. Hazard', 'Thorgan Hazard', 33, 'BEL', 'LW', 76, 76, 11],
    ],
  },
  { id: 'bel_ant', fictionalName: 'Schelde Antwerp', realName: 'Royal Antwerp FC', fictionalShort: 'SCH', realShort: 'ANT', city: 'Anvers', stadiumFictional: 'Bosuil Arena', stadiumReal: 'Bosuilstadion', capacity: 16144, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'CASTLE', crestShape: 'SHIELD', stars: 1, foundedYear: 1880, budget: 20_000_000, wageCap: 820_000, rep: 77, expectation: 'İlk 4', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_gnt', fictionalName: 'Artevelde Gent', realName: 'KAA Gent', fictionalShort: 'ART', realShort: 'GNT', city: 'Gent', stadiumFictional: 'Artevelde Arena', stadiumReal: 'Planet Group Arena', capacity: 20175, primary: '#0055A4', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 1, foundedYear: 1900, budget: 19_000_000, wageCap: 790_000, rep: 76, expectation: 'İlk 5', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_sta', fictionalName: 'Meuse Liège', realName: 'Standard Liège', fictionalShort: 'MSL', realShort: 'STA', city: 'Liège', stadiumFictional: 'Stade Meuse', stadiumReal: 'Stade Maurice Dufrasne', capacity: 27670, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'SHIELD_GET', crestShape: 'SHIELD', stars: 2, foundedYear: 1898, budget: 14_000_000, wageCap: 680_000, rep: 74, expectation: 'İlk 6', formation: '3-5-2', countryCode: 'BEL' },
  { id: 'bel_mec', fictionalName: 'Dijle Mechelen', realName: 'KV Mechelen', fictionalShort: 'DJL', realShort: 'MEC', city: 'Mechelen', stadiumFictional: 'Achter de Kazerne', stadiumReal: 'AFAS Stadion Mechelen', capacity: 16672, primary: '#FFD700', secondary: '#E30613', accent: '#111111', pattern: 'STRIPES', emblemType: 'CROWN_RSO', crestShape: 'SHIELD', stars: 1, foundedYear: 1904, budget: 10_000_000, wageCap: 540_000, rep: 72, expectation: 'Orta Sıra', formation: '3-4-2-1', countryCode: 'BEL' },
  { id: 'bel_cer', fictionalName: 'Groen-Zwart Brugge', realName: 'Cercle Brugge', fictionalShort: 'GZB', realShort: 'CER', city: 'Brugge', stadiumFictional: 'Noord Park', stadiumReal: 'Jan Breydel Stadium', capacity: 29042, primary: '#008057', secondary: '#111111', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'STAR_GREEN', crestShape: 'CIRCLE', stars: 0, foundedYear: 1899, budget: 11_000_000, wageCap: 560_000, rep: 72, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_cha', fictionalName: 'Hainaut Zebras', realName: 'Sporting Charleroi', fictionalShort: 'HNZ', realShort: 'CHA', city: 'Charleroi', stadiumFictional: 'Stade Pays Noir', stadiumReal: 'Stade du Pays de Charleroi', capacity: 15000, primary: '#111111', secondary: '#FFFFFF', accent: '#D4AF37', pattern: 'STRIPES', emblemType: 'ZEBRA_JUV', crestShape: 'SHIELD', stars: 0, foundedYear: 1904, budget: 10_500_000, wageCap: 530_000, rep: 72, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_ohl', fictionalName: 'Brabant Leuven', realName: 'OH Leuven', fictionalShort: 'BRL', realShort: 'OHL', city: 'Leuven', stadiumFictional: 'Den Dreef Park', stadiumReal: 'King Power at Den Dreef', capacity: 10020, primary: '#FFFFFF', secondary: '#111111', accent: '#E30613', pattern: 'SOLID', emblemType: 'LION_AV', crestShape: 'SHIELD', stars: 0, foundedYear: 2002, budget: 10_000_000, wageCap: 510_000, rep: 71, expectation: 'Orta Sıra', formation: '3-5-2', countryCode: 'BEL' },
  { id: 'bel_wes', fictionalName: 'Kempen Westerlo', realName: 'KVC Westerlo', fictionalShort: 'KMP', realShort: 'WES', city: 'Westerlo', stadiumFictional: 'Kempen Park', stadiumReal: 'Het Kuipje', capacity: 8035, primary: '#FFD700', secondary: '#0055A4', accent: '#FFFFFF', pattern: 'SOLID', emblemType: 'STAR_GREEN', crestShape: 'SHIELD', stars: 0, foundedYear: 1933, budget: 9_500_000, wageCap: 490_000, rep: 71, expectation: 'Orta Sıra', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_stv', fictionalName: 'Haspengouw STVV', realName: 'Sint-Truidense VV', fictionalShort: 'HSP', realShort: 'STV', city: 'Sint-Truiden', stadiumFictional: 'Stayen Arena', stadiumReal: 'Stayen', capacity: 14600, primary: '#FFD700', secondary: '#0055A4', accent: '#111111', pattern: 'SOLID', emblemType: 'CANARY', crestShape: 'SHIELD', stars: 0, foundedYear: 1924, budget: 8_500_000, wageCap: 450_000, rep: 70, expectation: 'Ligde Kalma', formation: '3-4-2-1', countryCode: 'BEL' },
  { id: 'bel_den', fictionalName: 'Denderleeuw FC', realName: 'Beveren', fictionalShort: 'DND', realShort: 'BEV', city: 'Beveren', stadiumFictional: 'Dender Park', stadiumReal: 'Florent Beeckmanstadion', capacity: 6429, primary: '#0055A4', secondary: '#111111', accent: '#FFFFFF', pattern: 'STRIPES', emblemType: 'WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 2005, budget: 6_500_000, wageCap: 370_000, rep: 68, expectation: 'Ligde Kalma', formation: '3-5-2', countryCode: 'BEL' },
  { id: 'bel_kor', fictionalName: 'Leie Kortrijk', realName: 'KV Kortrijk', fictionalShort: 'LEI', realShort: 'KVK', city: 'Kortrijk', stadiumFictional: 'Guldensporen Park', stadiumReal: 'Guldensporenstadion', capacity: 9399, primary: '#E30613', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'LION_AV', crestShape: 'SHIELD', stars: 0, foundedYear: 1901, budget: 6_800_000, wageCap: 390_000, rep: 68, expectation: 'Ligde Kalma', formation: '3-4-3', countryCode: 'BEL' },
  { id: 'bel_bee', fictionalName: 'Kiel Beerschot', realName: 'Lommel SK', fictionalShort: 'KIL', realShort: 'LOM', city: 'Lommel', stadiumFictional: 'Kiel Stadion', stadiumReal: 'Olympisch Stadion', capacity: 12771, primary: '#5F259F', secondary: '#FFFFFF', accent: '#111111', pattern: 'SOLID', emblemType: 'BEAR_ATM', crestShape: 'SHIELD', stars: 0, foundedYear: 1899, budget: 6_200_000, wageCap: 360_000, rep: 67, expectation: 'Ligde Kalma', formation: '4-4-2', countryCode: 'BEL' },
  { id: 'bel_zwa', fictionalName: 'Gaverbeek Waregem', realName: 'SV Zulte Waregem', fictionalShort: 'GVW', realShort: 'ZWA', city: 'Waregem', stadiumFictional: 'Gaverbeek Park', stadiumReal: 'Elindus Arena', capacity: 12414, primary: '#9E1B32', secondary: '#FFFFFF', accent: '#008057', pattern: 'SOLID', emblemType: 'WAVE', crestShape: 'SHIELD', stars: 0, foundedYear: 2001, budget: 7_200_000, wageCap: 410_000, rep: 69, expectation: 'Ligde Kalma & Üst Sıra Sürprizi', formation: '4-2-3-1', countryCode: 'BEL' },
  { id: 'bel_lal', fictionalName: 'Centre Louvière', realName: 'RAAL La Louvière', fictionalShort: 'RAL', realShort: 'LAL', city: 'La Louvière', stadiumFictional: 'Stade Centre', stadiumReal: 'Easi Arena', capacity: 8050, primary: '#008057', secondary: '#FFFFFF', accent: '#111111', pattern: 'STRIPES', emblemType: 'WOLF_WOL', crestShape: 'SHIELD', stars: 0, foundedYear: 2017, budget: 6_400_000, wageCap: 375_000, rep: 68, expectation: '18 Takımlı Pro League\'de Kalıcılık', formation: '3-5-2', countryCode: 'BEL' },
];

const USED_EURO_NAMES = new Set<string>();
export const LIGUE_1_SEEDS: ClubSeed[] = LIGUE_1_DEFS.map((d) => buildClubSeed(d, USED_EURO_NAMES));
export const EREDIVISIE_SEEDS: ClubSeed[] = EREDIVISIE_DEFS.map((d) => buildClubSeed(d, USED_EURO_NAMES));
export const LIGA_PORTUGAL_SEEDS: ClubSeed[] = LIGA_PORTUGAL_DEFS.map((d) => buildClubSeed(d, USED_EURO_NAMES));
export const BELGIAN_PRO_LEAGUE_SEEDS: ClubSeed[] = BELGIAN_PRO_LEAGUE_DEFS.map((d) => buildClubSeed(d, USED_EURO_NAMES));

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
) => Club['players'][number];

function buildEuroLeagueFromJson(
  seeds: ClubSeed[],
  jsonMap: Record<string, European2026RawClub>,
  leagueId: European2026LeagueId,
  leagueScale: number,
  seedBase: number,
  makePlayerFn: MakePlayerFn
): Club[] {
  return seeds.map((seed, cIdx) => {
    const rawJson = jsonMap[seed.id];
    const normalized = rawJson
      ? normalizeEuropeanClubSquad(seed.id, leagueId, rawJson)
      : null;

    const players = normalized
      ? normalized.players.map((np, pIdx) => {
          const player = makePlayerFn(
            `${seed.id}_p${pIdx}`,
            np.fictionalName,
            np.name,
            np.age,
            np.nationality,
            np.role,
            np.ovr,
            np.potential,
            np.no,
            seedBase + cIdx * 37 + pIdx * 13 + seed.rep,
            leagueScale
          );
          return {
            ...player,
            marketValue: np.valueEUR,
          };
        })
      : [];
    const totalWages = players.reduce((s, p) => s + p.weeklyWage, 0);
    const hardcoreWageCap = Math.max(seed.wageCap, Math.round((totalWages * 1.18) / 1000) * 1000);

    return {
      id: seed.id,
      leagueId,
      fictionalName: seed.fictionalName,
      realName: normalized ? normalized.name : seed.realName,
      fictionalShort: seed.fictionalShort,
      realShort: seed.realShort,
      city: seed.city,
      stadiumFictional: seed.stadiumFictional,
      stadiumReal: normalized?.stadium ?? seed.stadiumReal,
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
      cashBalance: Math.round(seed.budget * 1.55),
      reputation: seed.rep,
      boardExpectation: seed.expectation,
      boardConfidence: 74,
      preferredFormation: seed.formation,
      players,
      realCoach: normalized?.coach ?? null,
      coachStatus: normalized?.coachStatus ?? 'APPOINTED',
      totalValueEUR: normalized?.totalValueEUR,
      rawTotalValueEUR: normalized?.totalValueEUR,
      rawStadium: normalized?.stadium ?? seed.stadiumReal,
      clubStatus: 'ACTIVE',
      clubNote: null,
    };
  });
}

export function buildLigue1Clubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildEuroLeagueFromJson(LIGUE_1_SEEDS, LIGUE_1_2026_JSON, 'LIGUE_1', 0.92, 26000, makePlayerFn);
}

export function buildEredivisieClubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildEuroLeagueFromJson(EREDIVISIE_SEEDS, EREDIVISIE_2026_JSON, 'EREDIVISIE', 0.78, 31000, makePlayerFn);
}

export function buildLigaPortugalClubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildEuroLeagueFromJson(LIGA_PORTUGAL_SEEDS, LIGA_PORTUGAL_2026_JSON, 'LIGA_PORTUGAL', 0.8, 36000, makePlayerFn);
}

export function buildBelgianProLeagueClubs(makePlayerFn: MakePlayerFn): Club[] {
  return buildEuroLeagueFromJson(BELGIAN_PRO_LEAGUE_SEEDS, BELGIAN_PRO_LEAGUE_2026_JSON, 'BELGIAN_PRO_LEAGUE', 0.72, 41000, makePlayerFn);
}
