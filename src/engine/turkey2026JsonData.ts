import { PlayerRole } from './types';

export interface Turkey2026RawPlayer {
  no: number | null;
  name: string;
  pos: string | null;
  age: number | null;
  valueEUR: number | null;
  fictionalName: string;
  nationality: string;
}

export interface Turkey2026RawClub {
  name: string;
  coach: string | null;
  stadium: string | null;
  stadiumCapacityParsed: number | null;
  totalValueEUR: number;
  players: Turkey2026RawPlayer[];
}

const VALID_ROLES = new Set<PlayerRole>([
  'GK', 'LB', 'LWB', 'CB', 'RB', 'RWB',
  'CDM', 'CM', 'LM', 'RM', 'CAM',
  'LW', 'RW', 'ST',
]);

/**
 * Safely maps raw JSON position strings to engine PlayerRole values without losing raw source metadata.
 * Generic band labels (DEF/MID/FWD) rotate deterministically across realistic roles within the band.
 */
export function resolveTurkey2026Role(rawPos: string | null, indexInBand: number): PlayerRole {
  if (rawPos && VALID_ROLES.has(rawPos as PlayerRole)) {
    return rawPos as PlayerRole;
  }
  if (rawPos === 'DEF') {
    const band: PlayerRole[] = ['CB', 'CB', 'LB', 'RB'];
    return band[indexInBand % band.length];
  }
  if (rawPos === 'MID') {
    const band: PlayerRole[] = ['CDM', 'CM', 'CM', 'CAM'];
    return band[indexInBand % band.length];
  }
  if (rawPos === 'FWD') {
    const band: PlayerRole[] = ['ST', 'LW', 'RW'];
    return band[indexInBand % band.length];
  }
  return 'CM';
}

/**
 * Deterministic rating curve derived from Transfermarkt 2026-27 EUR market value & age.
 * Null values fall back conservatively to the club tier without inventing market value display data.
 */
export function computeTurkey2026OvrAndPotential(
  valueEUR: number | null,
  age: number | null,
  fallbackBaseOvr: number
): { ovr: number; potential: number } {
  const safeAge = age !== null && Number.isFinite(age) ? age : 24;
  let ovr: number;
  if (valueEUR === null || !Number.isFinite(valueEUR) || valueEUR <= 0) {
    ovr = Math.max(55, Math.min(66, fallbackBaseOvr));
  } else {
    const lv = Math.log10(Math.max(10_000, valueEUR));
    let base: number;
    if (lv <= 5) {
      base = 56 + (lv - 4) * 5;
    } else if (lv <= 6) {
      base = 61 + (lv - 5) * 8;
    } else if (lv <= 7) {
      base = 69 + (lv - 6) * 9.5;
    } else {
      base = 78.5 + (lv - 7) * 9.8;
    }
    const ageAdj =
      safeAge >= 34 ? 4.5
      : safeAge >= 32 ? 3.5
      : safeAge >= 30 ? 2.5
      : safeAge >= 28 ? 1.0
      : safeAge <= 18 ? -1.5
      : safeAge <= 20 ? -0.5
      : 0;
    ovr = Math.max(54, Math.min(91, Math.round(base + ageAdj)));
  }

  let potBoost: number;
  if (age === null) {
    potBoost = 2;
  } else if (safeAge <= 19) {
    potBoost = 10;
  } else if (safeAge <= 21) {
    potBoost = 7;
  } else if (safeAge <= 23) {
    potBoost = 4;
  } else if (safeAge <= 26) {
    potBoost = 2;
  } else {
    potBoost = 0;
  }
  const potential = Math.max(ovr, Math.min(92, ovr + potBoost));
  return { ovr, potential };
}

/**
 * Source: superlig_2026_27.json (18 clubs, 488 players)
 */
export const SUPER_LIG_2026_JSON: Record<string, Turkey2026RawClub> = {
  "gs": {
    "name": "Galatasaray",
    "coach": "Okan Buruk",
    "stadium": "Ali Sami Yen Spor Kompleksi RAMS Park",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 379200000,
    "players": [
      {
        "no": 1,
        "name": "Uğurcan Çakır",
        "pos": "GK",
        "age": 30,
        "valueEUR": 13000000,
        "fictionalName": "Gökhan Çelik",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Günay Güvenç",
        "pos": "GK",
        "age": 35,
        "valueEUR": 200000,
        "fictionalName": "Efe Özdemir",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Jankat Yılmaz",
        "pos": "GK",
        "age": 22,
        "valueEUR": 2000000,
        "fictionalName": "Poyraz Koç",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "El Chadaille Bitshiabu",
        "pos": "CB",
        "age": 21,
        "valueEUR": 18000000,
        "fictionalName": "Rıza Çelik",
        "nationality": "FRA"
      },
      {
        "no": 4,
        "name": "Ismail Jakobs",
        "pos": "LB",
        "age": 27,
        "valueEUR": 8000000,
        "fictionalName": "İlker Bulut",
        "nationality": "SEN"
      },
      {
        "no": 6,
        "name": "Davinson Sánchez",
        "pos": "CB",
        "age": 30,
        "valueEUR": 16000000,
        "fictionalName": "Levent Candan",
        "nationality": "COL"
      },
      {
        "no": 7,
        "name": "Roland Sallai",
        "pos": "RB",
        "age": 29,
        "valueEUR": 12000000,
        "fictionalName": "Orhan Işık",
        "nationality": "HUN"
      },
      {
        "no": 17,
        "name": "Eren Elmalı",
        "pos": "LB",
        "age": 26,
        "valueEUR": 5000000,
        "fictionalName": "Efe Arslan",
        "nationality": "TUR"
      },
      {
        "no": 23,
        "name": "Kaan Ayhan",
        "pos": "CB",
        "age": 32,
        "valueEUR": 1000000,
        "fictionalName": "Deniz Turan",
        "nationality": "TUR"
      },
      {
        "no": 42,
        "name": "Abdülkerim Bardakcı",
        "pos": "CB",
        "age": 32,
        "valueEUR": 5500000,
        "fictionalName": "Gökhan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 88,
        "name": "Kazımcan Karataş",
        "pos": "LB",
        "age": 23,
        "valueEUR": 2500000,
        "fictionalName": "Zafer Çelik",
        "nationality": "TUR"
      },
      {
        "no": 90,
        "name": "Wilfried Singo",
        "pos": "RB",
        "age": 25,
        "valueEUR": 20000000,
        "fictionalName": "Mert Turan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Arda Ünyay",
        "pos": "CB",
        "age": 19,
        "valueEUR": 1000000,
        "fictionalName": "Kaan Demir",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Gabriel Sara",
        "pos": "CM",
        "age": 27,
        "valueEUR": 27000000,
        "fictionalName": "Emir Işık",
        "nationality": "BRA"
      },
      {
        "no": 18,
        "name": "Lesley Ugochukwu",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 22000000,
        "fictionalName": "Emir Tekin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "İlkay Gündoğan",
        "pos": "CM",
        "age": 36,
        "valueEUR": 1500000,
        "fictionalName": "Aras Doğan",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Lucas Torreira",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 9000000,
        "fictionalName": "Güven Öztürk",
        "nationality": "URU"
      },
      {
        "no": 74,
        "name": "Renato Nhaga",
        "pos": "CM",
        "age": 19,
        "valueEUR": 6000000,
        "fictionalName": "Volkan Kılıç",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Aleksey Batrakov",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 28000000,
        "fictionalName": "Alper Tekin",
        "nationality": "RUS"
      },
      {
        "no": 99,
        "name": "Mario Lemina",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 3500000,
        "fictionalName": "Orhan Bulut",
        "nationality": "GAB"
      },
      {
        "no": 10,
        "name": "Leroy Sané",
        "pos": "RW",
        "age": 30,
        "valueEUR": 15000000,
        "fictionalName": "Orhan Bulut",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yunus Akgün",
        "pos": "RW",
        "age": 26,
        "valueEUR": 18000000,
        "fictionalName": "Berk Kurt",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Deniz Gül",
        "pos": "ST",
        "age": 22,
        "valueEUR": 10000000,
        "fictionalName": "Aras Kurt",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Rafael Leão",
        "pos": "LW",
        "age": 27,
        "valueEUR": 40000000,
        "fictionalName": "Cihan Taş",
        "nationality": "POR"
      },
      {
        "no": 45,
        "name": "Victor Osimhen",
        "pos": "ST",
        "age": 27,
        "valueEUR": 65000000,
        "fictionalName": "Orhan Öztürk",
        "nationality": "NGA"
      },
      {
        "no": 53,
        "name": "Barış Alper Yılmaz",
        "pos": "LW",
        "age": 26,
        "valueEUR": 30000000,
        "fictionalName": "Kaan Yılmaz",
        "nationality": "TUR"
      }
    ]
  },
  "fb": {
    "name": "Fenerbahçe",
    "coach": "Emre Belözoğlu",
    "stadium": "Chobani Stadyumu FB Şükrü Saracoğlu Spor Kompleksi",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 250100000,
    "players": [
      {
        "no": 13,
        "name": "Tarık Çetin",
        "pos": "GK",
        "age": 29,
        "valueEUR": 600000,
        "fictionalName": "Tarik Sarı",
        "nationality": "TUR"
      },
      {
        "no": 31,
        "name": "Ederson",
        "pos": "GK",
        "age": 33,
        "valueEUR": 8000000,
        "fictionalName": "Sinan Yücel",
        "nationality": "BRA"
      },
      {
        "no": 34,
        "name": "Mert Günok",
        "pos": "GK",
        "age": 37,
        "valueEUR": 300000,
        "fictionalName": "İsmail Özdemir",
        "nationality": "-"
      },
      {
        "no": 75,
        "name": "Kuzey Sapaz",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Volkan Karaca",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Archie Brown",
        "pos": "LB",
        "age": 24,
        "valueEUR": 18000000,
        "fictionalName": "Orhan Arslan",
        "nationality": "ENG"
      },
      {
        "no": 14,
        "name": "Yiğit Efe Demir",
        "pos": "CB",
        "age": 22,
        "valueEUR": 4000000,
        "fictionalName": "Koray Candan",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Nathan Aké",
        "pos": "CB",
        "age": 31,
        "valueEUR": 10000000,
        "fictionalName": "Sinan Yücel",
        "nationality": "NED"
      },
      {
        "no": 18,
        "name": "Mert Müldür",
        "pos": "RB",
        "age": 27,
        "valueEUR": 7000000,
        "fictionalName": "Berk Kaya",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Kojo Oppong",
        "pos": "CB",
        "age": 22,
        "valueEUR": 12000000,
        "fictionalName": "Berk Ergin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Levent Mercan",
        "pos": "LB",
        "age": 25,
        "valueEUR": 5000000,
        "fictionalName": "Cihan Eken",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Nélson Semedo",
        "pos": "RB",
        "age": 32,
        "valueEUR": 4000000,
        "fictionalName": "Alper Yalçın",
        "nationality": "POR"
      },
      {
        "no": 37,
        "name": "Milan Škriniar",
        "pos": "CB",
        "age": 31,
        "valueEUR": 8000000,
        "fictionalName": "Cem Uslu",
        "nationality": "SVK"
      },
      {
        "no": 77,
        "name": "Ognjen Mimović",
        "pos": "RB",
        "age": 22,
        "valueEUR": 2500000,
        "fictionalName": "Kaan Arslan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "İsmail Yüksek",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 15000000,
        "fictionalName": "İ. Yüksek",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Mattéo Guendouzi",
        "pos": "CM",
        "age": 27,
        "valueEUR": 27000000,
        "fictionalName": "Cihan Yücel",
        "nationality": "FRA"
      },
      {
        "no": 8,
        "name": "Mert Hakan Yandaş",
        "pos": "CAM",
        "age": 32,
        "valueEUR": 200000,
        "fictionalName": "Aras Özdemir",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Marco Asensio",
        "pos": "CAM",
        "age": 30,
        "valueEUR": 12000000,
        "fictionalName": "İlker Karaca",
        "nationality": "ESP"
      },
      {
        "no": 17,
        "name": "İrfan Can Kahveci",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 2500000,
        "fictionalName": "Koray Bulut",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Bartuğ Elmaz",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 3000000,
        "fictionalName": "Efe Çelik",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "N'Golo Kanté",
        "pos": "CDM",
        "age": 35,
        "valueEUR": 4000000,
        "fictionalName": "Levent Bulut",
        "nationality": "FRA"
      },
      {
        "no": 94,
        "name": "Talisca",
        "pos": "CAM",
        "age": 32,
        "valueEUR": 7000000,
        "fictionalName": "Sinan Taş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Kerem Aktürkoğlu",
        "pos": "LW",
        "age": 28,
        "valueEUR": 18000000,
        "fictionalName": "Yaman Başar",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Romelu Lukaku",
        "pos": "ST",
        "age": 33,
        "valueEUR": 6000000,
        "fictionalName": "Levent Aksoy",
        "nationality": "BEL"
      },
      {
        "no": 11,
        "name": "Mason Greenwood",
        "pos": "RW",
        "age": 25,
        "valueEUR": 40000000,
        "fictionalName": "Necati Aksoy",
        "nationality": "ENG"
      },
      {
        "no": 19,
        "name": "Vedat Muriqi",
        "pos": "ST",
        "age": 32,
        "valueEUR": 7000000,
        "fictionalName": "Sinan Bulut",
        "nationality": "KOS"
      },
      {
        "no": 45,
        "name": "Dorgeles Nene",
        "pos": "RW",
        "age": 23,
        "valueEUR": 20000000,
        "fictionalName": "Deniz Polat",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Oğuz Aydın",
        "pos": "LW",
        "age": 26,
        "valueEUR": 9000000,
        "fictionalName": "Bora Özdemir",
        "nationality": "TUR"
      }
    ]
  },
  "bjk": {
    "name": "Beşiktaş",
    "coach": "Vincenzo Italiano",
    "stadium": "Beşiktaş Park",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 271500000,
    "players": [
      {
        "no": 1,
        "name": "Alexander Nübel",
        "pos": "GK",
        "age": 30,
        "valueEUR": 10000000,
        "fictionalName": "Orhan Taş",
        "nationality": "GER"
      },
      {
        "no": 80,
        "name": "Doğan Alemdar",
        "pos": "GK",
        "age": 24,
        "valueEUR": 2000000,
        "fictionalName": "İlker Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Kassoum Ouattara",
        "pos": "LB",
        "age": 22,
        "valueEUR": 12000000,
        "fictionalName": "Yaman Tekin",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Emmanuel Agbadou",
        "pos": "CB",
        "age": 29,
        "valueEUR": 14000000,
        "fictionalName": "Efe Arslan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Taylan Bulut",
        "pos": "RB",
        "age": 20,
        "valueEUR": 5000000,
        "fictionalName": "Doruk Demir",
        "nationality": "TUR"
      },
      {
        "no": 33,
        "name": "Rıdvan Yılmaz",
        "pos": "LB",
        "age": 25,
        "valueEUR": 7000000,
        "fictionalName": "Ferhat Şahin",
        "nationality": "TUR"
      },
      {
        "no": 35,
        "name": "Tiago Djaló",
        "pos": "CB",
        "age": 26,
        "valueEUR": 8000000,
        "fictionalName": "Necati Güneş",
        "nationality": "POR"
      },
      {
        "no": 50,
        "name": "Ümit Akdağ",
        "pos": "CB",
        "age": 23,
        "valueEUR": 8000000,
        "fictionalName": "Volkan Demir",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Emirhan Topçu",
        "pos": "CB",
        "age": 26,
        "valueEUR": 9000000,
        "fictionalName": "Kaan Yücel",
        "nationality": "TUR"
      },
      {
        "no": 58,
        "name": "Yasin Özcan",
        "pos": "CB",
        "age": 20,
        "valueEUR": 5000000,
        "fictionalName": "Rıza Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 62,
        "name": "Amir Murillo",
        "pos": "RB",
        "age": 30,
        "valueEUR": 7000000,
        "fictionalName": "Cihan Özdemir",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Wilfred Ndidi",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 6000000,
        "fictionalName": "Mert Arslan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Salih Özcan",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 6000000,
        "fictionalName": "Alper Uslu",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Amir Hadziahmetovic",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 4000000,
        "fictionalName": "Tarik Demir",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Kartal Yılmaz",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 2000000,
        "fictionalName": "Cihan Aydın",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Orkun Kökçü",
        "pos": "CM",
        "age": 25,
        "valueEUR": 28000000,
        "fictionalName": "Aras Sarı",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Junior Olaitan",
        "pos": "CM",
        "age": 24,
        "valueEUR": 12000000,
        "fictionalName": "Levent Taş",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Fabio Miretti",
        "pos": "CM",
        "age": 23,
        "valueEUR": 15000000,
        "fictionalName": "Doruk Turan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Milot Rashica",
        "pos": "RW",
        "age": 30,
        "valueEUR": 2500000,
        "fictionalName": "Koray Yücel",
        "nationality": "KOS"
      },
      {
        "no": 9,
        "name": "Hyeon-gyu Oh",
        "pos": "ST",
        "age": 25,
        "valueEUR": 15000000,
        "fictionalName": "Emir Ergin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Ernest Poku",
        "pos": "RW",
        "age": 22,
        "valueEUR": 22000000,
        "fictionalName": "Poyraz Bulut",
        "nationality": "NED"
      },
      {
        "no": 18,
        "name": "Vaclav Cerny",
        "pos": "RW",
        "age": 29,
        "valueEUR": 7000000,
        "fictionalName": "Deniz Sönmez",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Leandro Trossard",
        "pos": "LW",
        "age": 31,
        "valueEUR": 18000000,
        "fictionalName": "Kaan Sarı",
        "nationality": "BEL"
      },
      {
        "no": 28,
        "name": "Dušan Vlahović",
        "pos": "ST",
        "age": 26,
        "valueEUR": 32000000,
        "fictionalName": "Ufuk Tekin",
        "nationality": "SRB"
      },
      {
        "no": 29,
        "name": "İlhan Fakılı",
        "pos": "LW",
        "age": 20,
        "valueEUR": 7000000,
        "fictionalName": "Hakan Özdemir",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Semih Kılıçsoy",
        "pos": "ST",
        "age": 21,
        "valueEUR": 8000000,
        "fictionalName": "Levent Güler",
        "nationality": "TUR"
      }
    ]
  },
  "ts": {
    "name": "Trabzonspor",
    "coach": "Thomas Reis",
    "stadium": "Papara Park",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 169500000,
    "players": [
      {
        "no": 1,
        "name": "Ahmet Yıldırım",
        "pos": "GK",
        "age": 20,
        "valueEUR": 500000,
        "fictionalName": "İsmail Koç",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "André Onana",
        "pos": "GK",
        "age": 30,
        "valueEUR": 8000000,
        "fictionalName": "Efe Karaca",
        "nationality": "CMR"
      },
      {
        "no": 25,
        "name": "Onuralp Çevikkan",
        "pos": "GK",
        "age": 20,
        "valueEUR": 800000,
        "fictionalName": "Halil Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 96,
        "name": "Erol Can Çolak",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Berk Eken",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Samet Akaydin",
        "pos": "CB",
        "age": 32,
        "valueEUR": 1000000,
        "fictionalName": "Deniz Aydın",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Kuzey Akçay",
        "pos": "RB",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "Güven Kurt",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Stefan Savić",
        "pos": "CB",
        "age": 35,
        "valueEUR": 400000,
        "fictionalName": "Hakan Taş",
        "nationality": "MNE"
      },
      {
        "no": 19,
        "name": "Mustafa Eskihellaç",
        "pos": "LB",
        "age": 29,
        "valueEUR": 4000000,
        "fictionalName": "Berk Polat",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Wagner Pina",
        "pos": "RB",
        "age": 24,
        "valueEUR": 12000000,
        "fictionalName": "İsmail Kılıç",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Chibuike Nwaiwu",
        "pos": "CB",
        "age": 23,
        "valueEUR": 18000000,
        "fictionalName": "Sinan Polat",
        "nationality": "NGA"
      },
      {
        "no": 39,
        "name": "Cenk Özkacar",
        "pos": "CB",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "Levent Özdemir",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Sidny Lopes Cabral",
        "pos": "LB",
        "age": 24,
        "valueEUR": 10000000,
        "fictionalName": "Halil Candan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Fabinho",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 8000000,
        "fictionalName": "Necati Kılıç",
        "nationality": "BRA"
      },
      {
        "no": 7,
        "name": "Ernest Muci",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 11000000,
        "fictionalName": "Orhan Taş",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Benjamin Bouchouari",
        "pos": "CM",
        "age": 24,
        "valueEUR": 3500000,
        "fictionalName": "Cihan Çelik",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ozan Tufan",
        "pos": "CM",
        "age": 31,
        "valueEUR": 1500000,
        "fictionalName": "Necati Turan",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Ruslan Malinovskyi",
        "pos": "CM",
        "age": 33,
        "valueEUR": 2000000,
        "fictionalName": "Emir Turan",
        "nationality": "UKR"
      },
      {
        "no": 26,
        "name": "Tim Jabol-Folcarelli",
        "pos": "CM",
        "age": 26,
        "valueEUR": 7000000,
        "fictionalName": "Yaman Yalçın",
        "nationality": "-"
      },
      {
        "no": 57,
        "name": "Melih Kabasakal",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 1000000,
        "fictionalName": "Doruk Kurt",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Franculino",
        "pos": "ST",
        "age": 22,
        "valueEUR": 22000000,
        "fictionalName": "Orhan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mohamed Salah",
        "pos": "RW",
        "age": 34,
        "valueEUR": 17000000,
        "fictionalName": "M. Salih",
        "nationality": "EGY"
      },
      {
        "no": 14,
        "name": "Umut Nayir",
        "pos": "ST",
        "age": 33,
        "valueEUR": 400000,
        "fictionalName": "Volkan Karaca",
        "nationality": "TUR"
      },
      {
        "no": 30,
        "name": "Paul Onuachu",
        "pos": "ST",
        "age": 32,
        "valueEUR": 6000000,
        "fictionalName": "Kaan Işık",
        "nationality": "NGA"
      },
      {
        "no": 49,
        "name": "René Mitongo",
        "pos": "ST",
        "age": 18,
        "valueEUR": 1000000,
        "fictionalName": "Sinan Arslan",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Aral Şimşir",
        "pos": "LW",
        "age": 24,
        "valueEUR": 15000000,
        "fictionalName": "Poyraz Koç",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Cihan Çanak",
        "pos": "RW",
        "age": 21,
        "valueEUR": 1800000,
        "fictionalName": "İsmail Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 70,
        "name": "Noah Saviolo",
        "pos": "LW",
        "age": 22,
        "valueEUR": 12000000,
        "fictionalName": "Tarik Candan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Metehan Mimaroğlu",
        "pos": "LW",
        "age": 32,
        "valueEUR": 400000,
        "fictionalName": "Güven Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 99,
        "name": "Ali Habeşoğlu",
        "pos": "ST",
        "age": 22,
        "valueEUR": 2200000,
        "fictionalName": "Güven Sarı",
        "nationality": "-"
      }
    ]
  },
  "kon": {
    "name": "Konyaspor",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 35300000,
    "players": [
      {
        "no": 1,
        "name": "Deniz Ertaş",
        "pos": "GK",
        "age": 21,
        "valueEUR": 3500000,
        "fictionalName": "Ufuk Işık",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "Bahadır Güngördü",
        "pos": "GK",
        "age": 30,
        "valueEUR": 700000,
        "fictionalName": "Berk Koç",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Egemen Aydın",
        "pos": "GK",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Volkan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Ahmet Oğuz",
        "pos": "RB",
        "age": 33,
        "valueEUR": 200000,
        "fictionalName": "Sinan Işık",
        "nationality": "TUR"
      },
      {
        "no": 3,
        "name": "Arif Boşluk",
        "pos": "LB",
        "age": 23,
        "valueEUR": 800000,
        "fictionalName": "Mert Taş",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Adil Demirbağ",
        "pos": "CB",
        "age": 28,
        "valueEUR": 3000000,
        "fictionalName": "Zafer Kurt",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Uğurcan Yazğılı",
        "pos": "CB",
        "age": 27,
        "valueEUR": 2000000,
        "fictionalName": "Tarik Candan",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Chidozie Awaziem",
        "pos": "CB",
        "age": 29,
        "valueEUR": 2000000,
        "fictionalName": "Rıza Aydın",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Ata Yanık",
        "pos": "CB",
        "age": 17,
        "valueEUR": 50000,
        "fictionalName": "Rıza Güneş",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Yhoan Andzouana",
        "pos": "RB",
        "age": 29,
        "valueEUR": 800000,
        "fictionalName": "İsmail Şahin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Rayyan Baniya",
        "pos": "CB",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Levent Güler",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Arthur Masuaku",
        "pos": "LB",
        "age": 33,
        "valueEUR": 1500000,
        "fictionalName": "Emir Yalçın",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Da Mata",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Levent Yücel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Diogo Gonçalves",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 2000000,
        "fictionalName": "Doruk Güler",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Marko Jevtović",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 400000,
        "fictionalName": "Emir Güneş",
        "nationality": "SRB"
      },
      {
        "no": 10,
        "name": "Enis Bardhi",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 1500000,
        "fictionalName": "Poyraz Çelik",
        "nationality": "MKD"
      },
      {
        "no": 25,
        "name": "Ömer Çobanoğlu",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Levent Şahin",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Rajmund Tóth",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 2500000,
        "fictionalName": "Bora Uslu",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Melih İbrahimoğlu",
        "pos": "CM",
        "age": 26,
        "valueEUR": 2500000,
        "fictionalName": "Kaan Kurt",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Deniz Türüç",
        "pos": "RW",
        "age": 33,
        "valueEUR": 400000,
        "fictionalName": "İsmail Işık",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Jackson Muleka",
        "pos": "ST",
        "age": 27,
        "valueEUR": 2800000,
        "fictionalName": "Ufuk Aydın",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Ebrima Colley",
        "pos": "LW",
        "age": 26,
        "valueEUR": 1000000,
        "fictionalName": "Tarik Aydın",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Mostafa Mohamed",
        "pos": "ST",
        "age": 28,
        "valueEUR": 2000000,
        "fictionalName": "İlker Turan",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Emir Bars",
        "pos": "LW",
        "age": 21,
        "valueEUR": 450000,
        "fictionalName": "Levent Candan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Jean-Luc Dompé",
        "pos": "LW",
        "age": 31,
        "valueEUR": 1500000,
        "fictionalName": "Yaman Uslu",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Enis Destan",
        "pos": "ST",
        "age": 24,
        "valueEUR": 1800000,
        "fictionalName": "Deniz Ergin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Eren Yağmur",
        "pos": "ST",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Volkan Bulut",
        "nationality": "-"
      }
    ]
  },
  "bfk": {
    "name": "İstanbul Başakşehir",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 71200000,
    "players": [
      {
        "no": 1,
        "name": "Volkan Babacan",
        "pos": "GK",
        "age": 38,
        "valueEUR": 50000,
        "fictionalName": "Orhan Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 16,
        "name": "Muhammed Şengezer",
        "pos": "GK",
        "age": 29,
        "valueEUR": 3500000,
        "fictionalName": "Orhan Candan",
        "nationality": "TUR"
      },
      {
        "no": 98,
        "name": "Deniz Dilmen",
        "pos": "GK",
        "age": 21,
        "valueEUR": 1500000,
        "fictionalName": "Rıza Sarı",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Jerome Opoku",
        "pos": "CB",
        "age": 28,
        "valueEUR": 7000000,
        "fictionalName": "Furkan Tekin",
        "nationality": "GHA"
      },
      {
        "no": 6,
        "name": "Onur Bulut",
        "pos": "RB",
        "age": 32,
        "valueEUR": 400000,
        "fictionalName": "Efe Doğan",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Hamza Güreler",
        "pos": "CB",
        "age": 20,
        "valueEUR": 1500000,
        "fictionalName": "Deniz Candan",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Christopher Operi",
        "pos": "LB",
        "age": 29,
        "valueEUR": 3000000,
        "fictionalName": "Alper Güneş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Emin Bayram",
        "pos": "CB",
        "age": 23,
        "valueEUR": 4000000,
        "fictionalName": "Yaman Taş",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ousseynou Ba",
        "pos": "CB",
        "age": 31,
        "valueEUR": 1000000,
        "fictionalName": "Zafer Güler",
        "nationality": "SEN"
      },
      {
        "no": 33,
        "name": "Michal Karbownik",
        "pos": "RB",
        "age": 25,
        "valueEUR": 1800000,
        "fictionalName": "Ferhat Güler",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Saba Kharebashvili",
        "pos": "LB",
        "age": 18,
        "valueEUR": 2500000,
        "fictionalName": "Berk Kaya",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Ömer Ali Şahiner",
        "pos": "RB",
        "age": 34,
        "valueEUR": 200000,
        "fictionalName": "Ö. Şahiner",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Onur Ergün",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 150000,
        "fictionalName": "Volkan Bulut",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Olivier Kemen",
        "pos": "CM",
        "age": 30,
        "valueEUR": 2000000,
        "fictionalName": "İlker Çelik",
        "nationality": "CMR"
      },
      {
        "no": 18,
        "name": "Jakub Kaluzinski",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 2500000,
        "fictionalName": "Rıza Sönmez",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Berkay Özcan",
        "pos": "CM",
        "age": 28,
        "valueEUR": 1000000,
        "fictionalName": "Levent Turan",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Umut Güneş",
        "pos": "CM",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "Rıza Arslan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Yusuf Sarı",
        "pos": "RW",
        "age": 27,
        "valueEUR": 4000000,
        "fictionalName": "Rıza Ergin",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Davie Selke",
        "pos": "ST",
        "age": 31,
        "valueEUR": 1500000,
        "fictionalName": "Gökhan Bulut",
        "nationality": "GER"
      },
      {
        "no": 10,
        "name": "Edin Visca",
        "pos": "RW",
        "age": 36,
        "valueEUR": 100000,
        "fictionalName": "Cihan Turan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Abbosbek Fayzullaev",
        "pos": "LW",
        "age": 23,
        "valueEUR": 7000000,
        "fictionalName": "Necati Yılmaz",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Eldor Shomurodov",
        "pos": "ST",
        "age": 31,
        "valueEUR": 7000000,
        "fictionalName": "Furkan Koç",
        "nationality": "UZB"
      },
      {
        "no": 17,
        "name": "Umut Bozok",
        "pos": "ST",
        "age": 30,
        "valueEUR": 1500000,
        "fictionalName": "Aras Demir",
        "nationality": "TUR"
      },
      {
        "no": 70,
        "name": "Andreas Skov Olsen",
        "pos": "RW",
        "age": 26,
        "valueEUR": 5000000,
        "fictionalName": "Deniz Çelik",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ivan Brnic",
        "pos": "LW",
        "age": 25,
        "valueEUR": 2000000,
        "fictionalName": "İlker Işık",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Bertuğ Yıldırım",
        "pos": "ST",
        "age": 24,
        "valueEUR": 8000000,
        "fictionalName": "Furkan Çelik",
        "nationality": "-"
      }
    ]
  },
  "goz": {
    "name": "Göztepe",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 66600000,
    "players": [
      {
        "no": 1,
        "name": "Arda Özçimen",
        "pos": "GK",
        "age": 24,
        "valueEUR": 800000,
        "fictionalName": "Furkan Turan",
        "nationality": "TUR"
      },
      {
        "no": 25,
        "name": "Luka Gugeshashvili",
        "pos": "GK",
        "age": 27,
        "valueEUR": 500000,
        "fictionalName": "Necati Şahin",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Şamil Öztürk",
        "pos": "GK",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "Ş. Öztürk",
        "nationality": "TUR"
      },
      {
        "no": 71,
        "name": "Nevzat Üzel",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Bora Karaca",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Allan Godói",
        "pos": "CB",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "Halil Candan",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Taha Altıkardeş",
        "pos": "CB",
        "age": 23,
        "valueEUR": 4000000,
        "fictionalName": "Cihan Başar",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "Ege Yıldırım",
        "pos": "CB",
        "age": 19,
        "valueEUR": 1000000,
        "fictionalName": "Orhan Sönmez",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Noah Sonko Sundberg",
        "pos": "CB",
        "age": 30,
        "valueEUR": 900000,
        "fictionalName": "Cem Turan",
        "nationality": "GAM"
      },
      {
        "no": 26,
        "name": "Malcom Bokele",
        "pos": "CB",
        "age": 26,
        "valueEUR": 5000000,
        "fictionalName": "Poyraz Doğan",
        "nationality": "CMR"
      },
      {
        "no": 75,
        "name": "Amin Cherni",
        "pos": "LB",
        "age": 25,
        "valueEUR": 3500000,
        "fictionalName": "Gökhan Turan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Arda Okan Kurtulan",
        "pos": "RM",
        "age": 23,
        "valueEUR": 8000000,
        "fictionalName": "Koray Şahin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Rhaldney",
        "pos": "CM",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Gökhan Sönmez",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Alex Matos",
        "pos": "CM",
        "age": 22,
        "valueEUR": 1500000,
        "fictionalName": "Gökhan Yalçın",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Alexis Antunes",
        "pos": "CAM",
        "age": 26,
        "valueEUR": 1500000,
        "fictionalName": "Halil Yılmaz",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Efkan Bekiroğlu",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 800000,
        "fictionalName": "Ferhat Kılıç",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Richard Akonnor",
        "pos": "LM",
        "age": 22,
        "valueEUR": 1500000,
        "fictionalName": "Emir Sönmez",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Ogün Bayrak",
        "pos": "RM",
        "age": 28,
        "valueEUR": 700000,
        "fictionalName": "Sinan Kurt",
        "nationality": "TUR"
      },
      {
        "no": 18,
        "name": "Tino Anjorin",
        "pos": "CM",
        "age": 24,
        "valueEUR": 4000000,
        "fictionalName": "İlker Başar",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Novatus Miroshi",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 5000000,
        "fictionalName": "Koray Doğan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "André Henrique",
        "pos": "ST",
        "age": 24,
        "valueEUR": 3000000,
        "fictionalName": "Levent Arslan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Juan",
        "pos": "ST",
        "age": 24,
        "valueEUR": 12000000,
        "fictionalName": "Ferhat Öztürk",
        "nationality": "BRA"
      },
      {
        "no": 14,
        "name": "Bekir Turaç Böke",
        "pos": "ST",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Cem Arslan",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Gökdeniz Bayrakdar",
        "pos": "ST",
        "age": 24,
        "valueEUR": 700000,
        "fictionalName": "Sinan Yalçın",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Sinclair Armstrong",
        "pos": "ST",
        "age": 23,
        "valueEUR": 2500000,
        "fictionalName": "Cihan Kılıç",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Janderson",
        "pos": "ST",
        "age": 27,
        "valueEUR": 6000000,
        "fictionalName": "Berk Güneş",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Guilherme Luiz",
        "pos": "ST",
        "age": 21,
        "valueEUR": 1500000,
        "fictionalName": "Gökhan Yalçın",
        "nationality": "-"
      }
    ]
  },
  "kas": {
    "name": "Kasımpaşa",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 40700000,
    "players": [
      {
        "no": 1,
        "name": "Andreas Gianniotis",
        "pos": "GK",
        "age": 33,
        "valueEUR": 200000,
        "fictionalName": "Rıza Öztürk",
        "nationality": "GRE"
      },
      {
        "no": 25,
        "name": "Ali Emre Yanar",
        "pos": "GK",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "Mert Demir",
        "nationality": "TUR"
      },
      {
        "no": 2,
        "name": "Cláudio Winck",
        "pos": "RB",
        "age": 32,
        "valueEUR": 700000,
        "fictionalName": "Mert Arslan",
        "nationality": "BRA"
      },
      {
        "no": 4,
        "name": "Adem Arous",
        "pos": "CB",
        "age": 22,
        "valueEUR": 4000000,
        "fictionalName": "Levent Şahin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Jakob Jessen",
        "pos": "LB",
        "age": 22,
        "valueEUR": 1000000,
        "fictionalName": "Deniz Turan",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Kévin Mouanga",
        "pos": "CB",
        "age": 26,
        "valueEUR": 2500000,
        "fictionalName": "Necati Aksoy",
        "nationality": "FRA"
      },
      {
        "no": 18,
        "name": "Ömer Bayram",
        "pos": "LB",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "Ö. Bayram",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Salih Arıcı",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Yaman Tekin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Matei Ilie",
        "pos": "CB",
        "age": 23,
        "valueEUR": 2500000,
        "fictionalName": "Kaan Candan",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Taylan Aydın",
        "pos": "CB",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "Deniz Polat",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Ahmet Taha Dağbaşı",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Volkan Güler",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Ayberk Karapo",
        "pos": "RB",
        "age": 22,
        "valueEUR": 2500000,
        "fictionalName": "Cihan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Atakan Müjde",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "Volkan Turan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Haris Hajradinovic",
        "pos": "CAM",
        "age": 32,
        "valueEUR": 700000,
        "fictionalName": "Volkan Kaya",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Andri Fannar Baldursson",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 3000000,
        "fictionalName": "İsmail Şahin",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Kerem Demirbay",
        "pos": "CM",
        "age": 33,
        "valueEUR": 800000,
        "fictionalName": "Berk Öztürk",
        "nationality": "GER"
      },
      {
        "no": 51,
        "name": "Elson Mendes",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 1800000,
        "fictionalName": "Ufuk Çelik",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Emirhan Boz",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 700000,
        "fictionalName": "Halil Eken",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ali Yavuz Kol",
        "pos": "LW",
        "age": 25,
        "valueEUR": 500000,
        "fictionalName": "Poyraz Kurt",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Adrian Benedyczak",
        "pos": "ST",
        "age": 25,
        "valueEUR": 7000000,
        "fictionalName": "Rıza Işık",
        "nationality": "POL"
      },
      {
        "no": 11,
        "name": "Thiemoko Diarra",
        "pos": "LW",
        "age": 23,
        "valueEUR": 2000000,
        "fictionalName": "Zafer Özdemir",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Mortadha Ben Ouanes",
        "pos": "LW",
        "age": 32,
        "valueEUR": 1000000,
        "fictionalName": "Koray Güler",
        "nationality": "TUN"
      },
      {
        "no": 17,
        "name": "Jesurun Rak-Sakyi",
        "pos": "RW",
        "age": 24,
        "valueEUR": 5000000,
        "fictionalName": "Necati Karaca",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Marcus Rafferty",
        "pos": "LW",
        "age": 22,
        "valueEUR": 1800000,
        "fictionalName": "Koray Yılmaz",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Sinan Alkaş",
        "pos": "ST",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "Volkan Koç",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Fousseni Diabaté",
        "pos": "RW",
        "age": 31,
        "valueEUR": 800000,
        "fictionalName": "Deniz Tekin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Sercan Deniz",
        "pos": "LW",
        "age": 19,
        "valueEUR": 300000,
        "fictionalName": "Efe Çelik",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Güven Yalçın",
        "pos": "ST",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Hakan Öztürk",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Muhammed Emin Bektaş",
        "pos": "ST",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "Koray Başar",
        "nationality": "-"
      }
    ]
  },
  "aln": {
    "name": "Alanyaspor",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 34750000,
    "players": [
      {
        "no": 23,
        "name": "Mert Bayram",
        "pos": "GK",
        "age": 21,
        "valueEUR": 300000,
        "fictionalName": "Cem Başar",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Paulo Victor",
        "pos": "GK",
        "age": 39,
        "valueEUR": 50000,
        "fictionalName": "Kaan Bulut",
        "nationality": "BRA"
      },
      {
        "no": 3,
        "name": "Nuno Lima",
        "pos": "CB",
        "age": 25,
        "valueEUR": 3000000,
        "fictionalName": "Hakan Öztürk",
        "nationality": "POR"
      },
      {
        "no": 4,
        "name": "Bedirhan Özyurt",
        "pos": "CB",
        "age": 23,
        "valueEUR": 200000,
        "fictionalName": "İlker Candan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Fidan Aliti",
        "pos": "CB",
        "age": 33,
        "valueEUR": 900000,
        "fictionalName": "Furkan Koç",
        "nationality": "KOS"
      },
      {
        "no": 20,
        "name": "Fatih Aksoy",
        "pos": "CB",
        "age": 29,
        "valueEUR": 1000000,
        "fictionalName": "Efe Demir",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Eymen Karataş",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Tarik Aydın",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "İbrahim Kaya",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 1500000,
        "fictionalName": "İ. Yılmaz-BN",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Enes Keskin",
        "pos": "RM",
        "age": 25,
        "valueEUR": 350000,
        "fictionalName": "Gökhan Yalçın",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Ianis Hagi",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 1800000,
        "fictionalName": "Necati Demir",
        "nationality": "ROU"
      },
      {
        "no": 11,
        "name": "Ruan",
        "pos": "LM",
        "age": 21,
        "valueEUR": 4000000,
        "fictionalName": "Ferhat Sarı",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Meschack Elia",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 1500000,
        "fictionalName": "Cihan Çelik",
        "nationality": "COD"
      },
      {
        "no": 14,
        "name": "Emre Demir",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 500000,
        "fictionalName": "Doruk Bulut",
        "nationality": "TUR"
      },
      {
        "no": 16,
        "name": "Ui-jo Hwang",
        "pos": "CAM",
        "age": 34,
        "valueEUR": 400000,
        "fictionalName": "Ferhat Doğan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Paolo Fernandes",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 1000000,
        "fictionalName": "Aras Uslu",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "İzzet Çelik",
        "pos": "CM",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "Doruk Karaca",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Arouna Soro",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Gökhan Demir",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Gaius Makouta",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 2000000,
        "fictionalName": "Halil Kılıç",
        "nationality": "CGO"
      },
      {
        "no": 55,
        "name": "Baran Gezek",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 1500000,
        "fictionalName": "Deniz Yücel",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Maestro",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 6000000,
        "fictionalName": "Bora Ergin",
        "nationality": "ANG"
      },
      {
        "no": 88,
        "name": "Yusuf Özdemir",
        "pos": "LM",
        "age": 25,
        "valueEUR": 2000000,
        "fictionalName": "Orhan Güneş",
        "nationality": "TUR"
      },
      {
        "no": 94,
        "name": "Florent Hadergjonaj",
        "pos": "RM",
        "age": 32,
        "valueEUR": 1800000,
        "fictionalName": "Gökhan Güneş",
        "nationality": "KOS"
      },
      {
        "no": 9,
        "name": "Omar Ben Ali",
        "pos": "ST",
        "age": 21,
        "valueEUR": 1200000,
        "fictionalName": "Güven Şahin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Arda Usluoğlu",
        "pos": "ST",
        "age": 20,
        "valueEUR": 2000000,
        "fictionalName": "Koray Tekin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Iván Cédric",
        "pos": "ST",
        "age": 24,
        "valueEUR": 1500000,
        "fictionalName": "Gökhan Çelik",
        "nationality": "-"
      }
    ]
  },
  "riz": {
    "name": "Çaykur Rizespor",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 49350000,
    "players": [
      {
        "no": 30,
        "name": "Zafer Görgen",
        "pos": "GK",
        "age": 26,
        "valueEUR": 800000,
        "fictionalName": "Tarik Bulut",
        "nationality": "TUR"
      },
      {
        "no": 75,
        "name": "Yahia Fofana",
        "pos": "GK",
        "age": 26,
        "valueEUR": 6000000,
        "fictionalName": "Güven Sarı",
        "nationality": "CIV"
      },
      {
        "no": 97,
        "name": "Efe Doğan",
        "pos": "GK",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "Hakan Kaya",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Attila Mocsi",
        "pos": "CB",
        "age": 26,
        "valueEUR": 2000000,
        "fictionalName": "Doruk Sönmez",
        "nationality": "HUN"
      },
      {
        "no": 5,
        "name": "Tayyip Talha Sanuç",
        "pos": "CB",
        "age": 26,
        "valueEUR": 1000000,
        "fictionalName": "Poyraz Özdemir",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Zakaria Ariss",
        "pos": "LB",
        "age": 22,
        "valueEUR": 2000000,
        "fictionalName": "Efe Yılmaz",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Umut Erdem",
        "pos": "LB",
        "age": 22,
        "valueEUR": 600000,
        "fictionalName": "Emir Doğan",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Siaka Bakayoko",
        "pos": "CB",
        "age": 21,
        "valueEUR": 2500000,
        "fictionalName": "Hakan Bulut",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Taha Şahin",
        "pos": "RB",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "Levent Kaya",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Mithat Pala",
        "pos": "RB",
        "age": 26,
        "valueEUR": 4000000,
        "fictionalName": "Emir Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 93,
        "name": "Modibo Sagnan",
        "pos": "CB",
        "age": 27,
        "valueEUR": 2000000,
        "fictionalName": "Furkan Kurt",
        "nationality": "MLI"
      },
      {
        "no": 6,
        "name": "Moussa Diakité",
        "pos": "CM",
        "age": 23,
        "valueEUR": 1000000,
        "fictionalName": "Zafer Kılıç",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Dal Varesanovic",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 1200000,
        "fictionalName": "Mert Ergin",
        "nationality": "BIH"
      },
      {
        "no": 10,
        "name": "Ibrahim Olawoyin",
        "pos": "CM",
        "age": 28,
        "valueEUR": 2000000,
        "fictionalName": "İlker Öztürk",
        "nationality": "NGA"
      },
      {
        "no": 14,
        "name": "Taylan Antalyalı",
        "pos": "CDM",
        "age": 31,
        "valueEUR": 700000,
        "fictionalName": "Kaan Taş",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Qazim Laci",
        "pos": "CM",
        "age": 30,
        "valueEUR": 2500000,
        "fictionalName": "Orhan Candan",
        "nationality": "ALB"
      },
      {
        "no": 47,
        "name": "Emirhan Yılmaz",
        "pos": "CM",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "Furkan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Can Bozdogan",
        "pos": "CM",
        "age": 25,
        "valueEUR": 2000000,
        "fictionalName": "Cihan Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Valentin Mihăilă",
        "pos": "LW",
        "age": 26,
        "valueEUR": 3500000,
        "fictionalName": "Bora Başar",
        "nationality": "ROU"
      },
      {
        "no": 9,
        "name": "Ali Sowe",
        "pos": "ST",
        "age": 32,
        "valueEUR": 1000000,
        "fictionalName": "Gökhan Özdemir",
        "nationality": "GAM"
      },
      {
        "no": 11,
        "name": "Adedire Mebude",
        "pos": "RW",
        "age": 22,
        "valueEUR": 1500000,
        "fictionalName": "Alper Çelik",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mame Mor Faye",
        "pos": "RW",
        "age": 21,
        "valueEUR": 1000000,
        "fictionalName": "Gökhan Güler",
        "nationality": "SEN"
      },
      {
        "no": 23,
        "name": "Ahmed Kutucu",
        "pos": "LW",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "Gökhan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 29,
        "name": "Gennaro Borrelli",
        "pos": "ST",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "İlker Yalçın",
        "nationality": "ITA"
      },
      {
        "no": 53,
        "name": "Iustin Doicaru",
        "pos": "RW",
        "age": 19,
        "valueEUR": 1500000,
        "fictionalName": "Berk Güler",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Mustafa Coşkun Tosun",
        "pos": "ST",
        "age": 17,
        "valueEUR": 150000,
        "fictionalName": "Güven Koç",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Emrecan Bulut",
        "pos": "LW",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Rıza Yücel",
        "nationality": "TUR"
      }
    ]
  },
  "cor": {
    "name": "Çorum FK",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 61125000,
    "players": [
      {
        "no": 1,
        "name": "Marcos Felipe",
        "pos": "GK",
        "age": 30,
        "valueEUR": 1000000,
        "fictionalName": "Rıza Turan",
        "nationality": "BRA"
      },
      {
        "no": 18,
        "name": "Erhan Erentürk",
        "pos": "GK",
        "age": 31,
        "valueEUR": 200000,
        "fictionalName": "Kaan Güneş",
        "nationality": "TUR"
      },
      {
        "no": 2,
        "name": "Çağlar Söyüncü",
        "pos": "CB",
        "age": 30,
        "valueEUR": 2500000,
        "fictionalName": "Ç. Söyüncü",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Serdar Saatçı",
        "pos": "CB",
        "age": 23,
        "valueEUR": 1500000,
        "fictionalName": "İsmail Öztürk",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Alexandre Penetra",
        "pos": "CB",
        "age": 25,
        "valueEUR": 8000000,
        "fictionalName": "Cihan Eken",
        "nationality": "POR"
      },
      {
        "no": 6,
        "name": "Hrvoje Smolcic",
        "pos": "CB",
        "age": 26,
        "valueEUR": 2000000,
        "fictionalName": "Sinan Ergin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Gökhan Sazdağı",
        "pos": "RB",
        "age": 32,
        "valueEUR": 800000,
        "fictionalName": "Rıza Karaca",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Arda Şengül",
        "pos": "CB",
        "age": 27,
        "valueEUR": 700000,
        "fictionalName": "Cihan Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Hüseyin Bulut",
        "pos": "RB",
        "age": 27,
        "valueEUR": 450000,
        "fictionalName": "Zafer Polat",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Andrei Borza",
        "pos": "LB",
        "age": 21,
        "valueEUR": 2500000,
        "fictionalName": "Tarik Başar",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Cemali Sertel",
        "pos": "LB",
        "age": 26,
        "valueEUR": 500000,
        "fictionalName": "Cihan Aksoy",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Berat Özdemir",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 2000000,
        "fictionalName": "Poyraz Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Markus Karlsbakk",
        "pos": "CM",
        "age": 26,
        "valueEUR": 1800000,
        "fictionalName": "Rıza Özdemir",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mohamed Diomandé",
        "pos": "CM",
        "age": 25,
        "valueEUR": 7000000,
        "fictionalName": "Doruk Sönmez",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Fredy",
        "pos": "CM",
        "age": 36,
        "valueEUR": 150000,
        "fictionalName": "Cihan Tekin",
        "nationality": "ANG"
      },
      {
        "no": 20,
        "name": "Ylber Ramadani",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 1800000,
        "fictionalName": "İlker Karaca",
        "nationality": "ALB"
      },
      {
        "no": 21,
        "name": "Göktan Gürpüz",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 2000000,
        "fictionalName": "Efe Yalçın",
        "nationality": "TUR"
      },
      {
        "no": 26,
        "name": "Ermin Mahmic",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 7000000,
        "fictionalName": "Doruk Ergin",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Ahmed Ildız",
        "pos": "CM",
        "age": 29,
        "valueEUR": 350000,
        "fictionalName": "Furkan Sarı",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Kenan Fakılı",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 125000,
        "fictionalName": "Cihan Candan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Cengiz Ünder",
        "pos": "RW",
        "age": 29,
        "valueEUR": 3000000,
        "fictionalName": "Yaman Özdemir",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Mame Thiam",
        "pos": "ST",
        "age": 34,
        "valueEUR": 700000,
        "fictionalName": "Zafer Şahin",
        "nationality": "SEN"
      },
      {
        "no": 14,
        "name": "Youssoufa Moukoko",
        "pos": "ST",
        "age": 21,
        "valueEUR": 4000000,
        "fictionalName": "İlker Özdemir",
        "nationality": "GER"
      },
      {
        "no": 17,
        "name": "Emircan Gürlük",
        "pos": "LW",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Furkan Öztürk",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Serdar Gürler",
        "pos": "RW",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Alper Arslan",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Jesús Ramírez",
        "pos": "ST",
        "age": 28,
        "valueEUR": 6000000,
        "fictionalName": "Zafer Kurt",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Alexandros Kyziridis",
        "pos": "LW",
        "age": 26,
        "valueEUR": 3000000,
        "fictionalName": "Yaman Kaya",
        "nationality": "GRE"
      },
      {
        "no": 99,
        "name": "Hasan Abdulkareem",
        "pos": "RW",
        "age": 27,
        "valueEUR": 750000,
        "fictionalName": "Alper Eken",
        "nationality": "-"
      }
    ]
  },
  "erz": {
    "name": "Erzurumspor FK",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 23960000,
    "players": [
      {
        "no": 1,
        "name": "Ertuğrul Taşkıran",
        "pos": "GK",
        "age": 37,
        "valueEUR": 100000,
        "fictionalName": "Halil Aydın",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Erkan Anapa",
        "pos": "GK",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "Halil Polat",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Matija Orbanic",
        "pos": "GK",
        "age": 26,
        "valueEUR": 1200000,
        "fictionalName": "Sinan Doğan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Festy Ebosele",
        "pos": "RB",
        "age": 24,
        "valueEUR": 1500000,
        "fictionalName": "Koray Arslan",
        "nationality": "IRL"
      },
      {
        "no": 3,
        "name": "Yakup Kırtay",
        "pos": "CB",
        "age": 23,
        "valueEUR": 1500000,
        "fictionalName": "Cem Yalçın",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Amar Gerxhaliu",
        "pos": "CB",
        "age": 24,
        "valueEUR": 900000,
        "fictionalName": "Furkan Turan",
        "nationality": "ALB"
      },
      {
        "no": 15,
        "name": "Guram Giorbelidze",
        "pos": "LB",
        "age": 30,
        "valueEUR": 350000,
        "fictionalName": "Cem Sönmez",
        "nationality": "GEO"
      },
      {
        "no": 18,
        "name": "Nihad Mujakic",
        "pos": "CB",
        "age": 28,
        "valueEUR": 1000000,
        "fictionalName": "Hakan Kaya",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Mustafa Yumlu",
        "pos": "CB",
        "age": 39,
        "valueEUR": 50000,
        "fictionalName": "Ferhat Eken",
        "nationality": "TUR"
      },
      {
        "no": 23,
        "name": "Cengizhan Bayrak",
        "pos": "LB",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "Levent Çelik",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Ömer Arda Kara",
        "pos": "CB",
        "age": 19,
        "valueEUR": 150000,
        "fictionalName": "Güven Demir",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Orhan Ovacıklı",
        "pos": "RB",
        "age": 37,
        "valueEUR": 50000,
        "fictionalName": "İsmail Uslu",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Brandon Baiye",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 1500000,
        "fictionalName": "Tarik Şahin",
        "nationality": "BEL"
      },
      {
        "no": 6,
        "name": "Murat Cem Akpınar",
        "pos": "CM",
        "age": 27,
        "valueEUR": 550000,
        "fictionalName": "Poyraz Uslu",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Sefa Akgün",
        "pos": "CM",
        "age": 26,
        "valueEUR": 1000000,
        "fictionalName": "Furkan Karaca",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Emirhan Acar",
        "pos": "CM",
        "age": 21,
        "valueEUR": 700000,
        "fictionalName": "Kaan Yücel",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Elisha Owusu",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 2500000,
        "fictionalName": "Ufuk Koç",
        "nationality": "GHA"
      },
      {
        "no": 45,
        "name": "Mert Önal",
        "pos": "CM",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "Doruk Polat",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Martín Rodríguez",
        "pos": "CM",
        "age": 32,
        "valueEUR": 400000,
        "fictionalName": "Rıza Kılıç",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Lawrence Agyekum",
        "pos": "CM",
        "age": 22,
        "valueEUR": 1500000,
        "fictionalName": "Poyraz Güler",
        "nationality": "GHA"
      },
      {
        "no": 9,
        "name": "Gyrano Kerk",
        "pos": "RW",
        "age": 30,
        "valueEUR": 2500000,
        "fictionalName": "Hakan Şahin",
        "nationality": "SUR"
      },
      {
        "no": 10,
        "name": "Eren Tozlu",
        "pos": "ST",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Bora Sönmez",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Fernando Andrade",
        "pos": "LW",
        "age": 33,
        "valueEUR": 200000,
        "fictionalName": "Cihan Sönmez",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "İlkan Sever",
        "pos": "ST",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "Yaman Kaya",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Ibrahim Diabate",
        "pos": "ST",
        "age": 26,
        "valueEUR": 1500000,
        "fictionalName": "Gökhan Bulut",
        "nationality": "CIV"
      },
      {
        "no": 20,
        "name": "Miguel Cardoso",
        "pos": "LW",
        "age": 32,
        "valueEUR": 800000,
        "fictionalName": "Furkan Tekin",
        "nationality": "POR"
      },
      {
        "no": 90,
        "name": "Nariman Akhundzada",
        "pos": "ST",
        "age": 22,
        "valueEUR": 2000000,
        "fictionalName": "Koray Doğan",
        "nationality": "AZE"
      },
      {
        "no": 99,
        "name": "Mustafa Fettahoğlu",
        "pos": "LW",
        "age": 25,
        "valueEUR": 1500000,
        "fictionalName": "Rıza Yılmaz",
        "nationality": "-"
      }
    ]
  },
  "eyp": {
    "name": "Eyüpspor",
    "coach": null,
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 16400000,
    "players": [
      {
        "no": 1,
        "name": "Emre Bilgin",
        "pos": "GK",
        "age": 22,
        "valueEUR": 400000,
        "fictionalName": "Volkan Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 31,
        "name": "Horațiu Moldovan",
        "pos": "GK",
        "age": 28,
        "valueEUR": 1500000,
        "fictionalName": "Halil Çelik",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Umut Keseci",
        "pos": "GK",
        "age": 22,
        "valueEUR": 200000,
        "fictionalName": "Ufuk Kılıç",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Calegari",
        "pos": "RB",
        "age": 24,
        "valueEUR": 2500000,
        "fictionalName": "Gökhan Eken",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Arda Yavuz",
        "pos": "LB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Cihan Aydın",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Anıl Yaşar",
        "pos": "CB",
        "age": 24,
        "valueEUR": 300000,
        "fictionalName": "Güven Şahin",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Jawad El Yamiq",
        "pos": "CB",
        "age": 34,
        "valueEUR": 300000,
        "fictionalName": "Cem Güneş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Talha Ülvan",
        "pos": "RB",
        "age": 25,
        "valueEUR": 800000,
        "fictionalName": "Mert Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Simone Giordano",
        "pos": "LB",
        "age": 24,
        "valueEUR": 700000,
        "fictionalName": "Deniz Işık",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Yiğit Demir",
        "pos": "CB",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "Halil Karaca",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Zak Jules",
        "pos": "CB",
        "age": 29,
        "valueEUR": 300000,
        "fictionalName": "Mert Işık",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Berhan Kutlay Şatlı",
        "pos": "CB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Ferhat Başar",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Ömer Ahmet Ceyhan",
        "pos": "RB",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Volkan Aydın",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "David Costa",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 800000,
        "fictionalName": "Bora Arslan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Abdelhamid Sabiri",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 700000,
        "fictionalName": "Rıza Turan",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Charles-André Raux-Yao",
        "pos": "CM",
        "age": 24,
        "valueEUR": 2000000,
        "fictionalName": "Levent Sönmez",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Hamza Akman",
        "pos": "CM",
        "age": 22,
        "valueEUR": 400000,
        "fictionalName": "Ferhat Yalçın",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Taşkın İlter",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "Emir Demir",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Chandrel Massanga",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 500000,
        "fictionalName": "Emir Uslu",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yusuf Barası",
        "pos": "ST",
        "age": 23,
        "valueEUR": 800000,
        "fictionalName": "Mert Karaca",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Lenny Pintor",
        "pos": "LW",
        "age": 26,
        "valueEUR": 200000,
        "fictionalName": "Orhan Candan",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Ahmed Abdullahi",
        "pos": "ST",
        "age": 22,
        "valueEUR": 1500000,
        "fictionalName": "Koray Aydın",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Musa Eren Karakaş",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Rıza Sarı",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Mete Demir",
        "pos": "RW",
        "age": 28,
        "valueEUR": 300000,
        "fictionalName": "Yaman Öztürk",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Konrad Michalak",
        "pos": "LW",
        "age": 29,
        "valueEUR": 500000,
        "fictionalName": "Yaman Kurt",
        "nationality": "-"
      },
      {
        "no": 84,
        "name": "Christ Sadia",
        "pos": "RW",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Doruk Öztürk",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Bilal Boutobba",
        "pos": "RW",
        "age": 28,
        "valueEUR": 1200000,
        "fictionalName": "Zafer Taş",
        "nationality": "-"
      }
    ]
  },
  "amd": {
    "name": "Amed SFK",
    "coach": "Besnik Hasi",
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 31150000,
    "players": [
      {
        "no": 40,
        "name": "Alban Lafont",
        "pos": "GK",
        "age": null,
        "valueEUR": 3000000,
        "fictionalName": "Hakan Kurt",
        "nationality": "FRA"
      },
      {
        "no": 27,
        "name": "Mustafa Burak Bozan",
        "pos": "GK",
        "age": null,
        "valueEUR": 600000,
        "fictionalName": "Levent Aksoy",
        "nationality": "TUR"
      },
      {
        "no": 81,
        "name": "Ali Turap Bülbül",
        "pos": "DEF",
        "age": 21,
        "valueEUR": 600000,
        "fictionalName": "Hakan Aydın",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Lumbardh Dellova",
        "pos": "DEF",
        "age": 27,
        "valueEUR": 2000000,
        "fictionalName": "Poyraz Aksoy",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Cengiz Umut Meraş",
        "pos": "DEF",
        "age": null,
        "valueEUR": 400000,
        "fictionalName": "Poyraz Taş",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "David Bates",
        "pos": "DEF",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Rıza Başar",
        "nationality": "SCO"
      },
      {
        "no": 33,
        "name": "Amadou Cissé",
        "pos": "DEF",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Koray Yılmaz",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Kahraman Demirtaş",
        "pos": "DEF",
        "age": 32,
        "valueEUR": 50000,
        "fictionalName": "Gökhan Kılıç",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Miraç Acer",
        "pos": "DEF",
        "age": null,
        "valueEUR": 100000,
        "fictionalName": "Necati Tekin",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Mehmet Yeşil",
        "pos": "DEF",
        "age": null,
        "valueEUR": 900000,
        "fictionalName": "Yaman Yücel",
        "nationality": "TUR"
      },
      {
        "no": 74,
        "name": "Mohamed Khalil",
        "pos": "MID",
        "age": 26,
        "valueEUR": 250000,
        "fictionalName": "Necati Özdemir",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Rayan Lutin",
        "pos": "MID",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Necati Doğan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yira Sor",
        "pos": "MID",
        "age": 26,
        "valueEUR": 4000000,
        "fictionalName": "Hakan Çelik",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Gökhan Gül",
        "pos": "MID",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Orhan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Rayan Raveloson",
        "pos": "MID",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Cem Sarı",
        "nationality": "MAD"
      },
      {
        "no": 8,
        "name": "Furkan Soyalp",
        "pos": "MID",
        "age": null,
        "valueEUR": 400000,
        "fictionalName": "Poyraz Ergin",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Cem Üstündağ",
        "pos": "MID",
        "age": null,
        "valueEUR": 700000,
        "fictionalName": "Cem Yılmaz",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Muhammed Hasan Yıldırım",
        "pos": "MID",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Mert Çelik",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ermal Krasniqi",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Zafer Çelik",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Samuel Ballet",
        "pos": "FWD",
        "age": 25,
        "valueEUR": 3500000,
        "fictionalName": "Necati Karaca",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Gift Orban",
        "pos": "FWD",
        "age": 24,
        "valueEUR": 7000000,
        "fictionalName": "Koray Aksoy",
        "nationality": "NGA"
      },
      {
        "no": 97,
        "name": "Berk Kızıldemir",
        "pos": "FWD",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Güven Güneş",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Dilhan Demir",
        "pos": "FWD",
        "age": null,
        "valueEUR": 100000,
        "fictionalName": "Güven Arslan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Dia Saba",
        "pos": "FWD",
        "age": 33,
        "valueEUR": 700000,
        "fictionalName": "Volkan Karaca",
        "nationality": "-"
      }
    ]
  },
  "gfk": {
    "name": "Gaziantep FK",
    "coach": "Volkan Demirel",
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 30725000,
    "players": [
      {
        "no": 35,
        "name": "Ataberk Dadakdeniz",
        "pos": "GK",
        "age": null,
        "valueEUR": 250000,
        "fictionalName": "Gökhan Başar",
        "nationality": "TUR"
      },
      {
        "no": 81,
        "name": "Cemilhan Aslan",
        "pos": "GK",
        "age": null,
        "valueEUR": null,
        "fictionalName": "Necati Eken",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Kacper Tobiasz",
        "pos": "GK",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Mert Arslan",
        "nationality": "POL"
      },
      {
        "no": 95,
        "name": "İbrahim Kağan Alkış",
        "pos": "GK",
        "age": null,
        "valueEUR": null,
        "fictionalName": "Ferhat Sönmez",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Abakar Sylla",
        "pos": "DEF",
        "age": null,
        "valueEUR": 2500000,
        "fictionalName": "Güven Yılmaz",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Efe Sarıkaya",
        "pos": "DEF",
        "age": null,
        "valueEUR": 250000,
        "fictionalName": "Koray Başar",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Sabahattin Destici",
        "pos": "DEF",
        "age": null,
        "valueEUR": 250000,
        "fictionalName": "Rıza Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 23,
        "name": "Kerim Çalhanoğlu",
        "pos": "DEF",
        "age": null,
        "valueEUR": 700000,
        "fictionalName": "Gökhan Koç",
        "nationality": "TUR"
      },
      {
        "no": 2,
        "name": "Luis Pérez",
        "pos": "DEF",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Aras Uslu",
        "nationality": "ESP"
      },
      {
        "no": 30,
        "name": "Nazım Sangaré",
        "pos": "DEF",
        "age": null,
        "valueEUR": 150000,
        "fictionalName": "İlker Taş",
        "nationality": "TUR"
      },
      {
        "no": 14,
        "name": "Myenty Abena",
        "pos": "DEF",
        "age": null,
        "valueEUR": 600000,
        "fictionalName": "Volkan Yücel",
        "nationality": "SUR"
      },
      {
        "no": 4,
        "name": "Arda Kızıldağ",
        "pos": "DEF",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Aras Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Victor Gidado",
        "pos": "MID",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Deniz Candan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ulrich Meleke",
        "pos": "MID",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Berk Sönmez",
        "nationality": "-"
      },
      {
        "no": 85,
        "name": "Muhammet Akmelek",
        "pos": "MID",
        "age": null,
        "valueEUR": 50000,
        "fictionalName": "Ufuk Sarı",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Karamba Gassama",
        "pos": "MID",
        "age": null,
        "valueEUR": 500000,
        "fictionalName": "Ferhat Çelik",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Drissa Camara",
        "pos": "MID",
        "age": null,
        "valueEUR": 4000000,
        "fictionalName": "Doruk Aydın",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Juninho Bacuna",
        "pos": "MID",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "İsmail Şahin",
        "nationality": "CUW"
      },
      {
        "no": 44,
        "name": "Alexandru Maxim",
        "pos": "MID",
        "age": null,
        "valueEUR": 200000,
        "fictionalName": "Poyraz Bulut",
        "nationality": "ROU"
      },
      {
        "no": null,
        "name": "Burak Enes Yıkıcı",
        "pos": "MID",
        "age": null,
        "valueEUR": 25000,
        "fictionalName": "Deniz Öztürk",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Ogün Özçiçek",
        "pos": "MID",
        "age": null,
        "valueEUR": 500000,
        "fictionalName": "Poyraz Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Kacper Kozłowski",
        "pos": "MID",
        "age": null,
        "valueEUR": 7000000,
        "fictionalName": "Ferhat Eken",
        "nationality": "POL"
      },
      {
        "no": 22,
        "name": "Sontje Hansen",
        "pos": "FWD",
        "age": null,
        "valueEUR": 3000000,
        "fictionalName": "Volkan Bulut",
        "nationality": "CUW"
      },
      {
        "no": 97,
        "name": "Fuat Bavuk",
        "pos": "FWD",
        "age": null,
        "valueEUR": 200000,
        "fictionalName": "Doruk Başar",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Serdar Dursun",
        "pos": "FWD",
        "age": 35,
        "valueEUR": 200000,
        "fictionalName": "Zafer Öztürk",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Trivante Stewart",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Deniz Özdemir",
        "nationality": "-"
      },
      {
        "no": 46,
        "name": "Ali Osman Kalın",
        "pos": "FWD",
        "age": null,
        "valueEUR": 50000,
        "fictionalName": "Levent Sarı",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Halil Dervişoğlu",
        "pos": "FWD",
        "age": null,
        "valueEUR": 700000,
        "fictionalName": "Efe Turan",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Mirza Cihan",
        "pos": "FWD",
        "age": null,
        "valueEUR": 200000,
        "fictionalName": "Hakan Karaca",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Deian Sorescu",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Volkan Kaya",
        "nationality": "ROU"
      }
    ]
  },
  "gb": {
    "name": "Gençlerbirliği",
    "coach": "Çağdaş Atan",
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 30750000,
    "players": [
      {
        "no": 70,
        "name": "İrfan Can Eğribayat",
        "pos": "GK",
        "age": 28,
        "valueEUR": 1200000,
        "fictionalName": "Deniz Başar",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Gökhan Akkan",
        "pos": "GK",
        "age": 31,
        "valueEUR": 200000,
        "fictionalName": "Gökhan Doğan",
        "nationality": "TUR"
      },
      {
        "no": 90,
        "name": "Metehan Baltacı",
        "pos": "DEF",
        "age": 24,
        "valueEUR": 1500000,
        "fictionalName": "Cem Sarı",
        "nationality": "TUR"
      },
      {
        "no": 53,
        "name": "Ensar Çavuşoğlu",
        "pos": "DEF",
        "age": 24,
        "valueEUR": 400000,
        "fictionalName": "Tarik Bulut",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Kévin Rodrigues",
        "pos": "DEF",
        "age": 32,
        "valueEUR": 500000,
        "fictionalName": "Tarik Kurt",
        "nationality": "POR"
      },
      {
        "no": 3,
        "name": "Hamza Aydar",
        "pos": "DEF",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "Doruk Güler",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Abdurrahim Dursun",
        "pos": "DEF",
        "age": 28,
        "valueEUR": 300000,
        "fictionalName": "İsmail Sarı",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "Pedro Pereira",
        "pos": "DEF",
        "age": 28,
        "valueEUR": 1200000,
        "fictionalName": "Rıza Güneş",
        "nationality": "POR"
      },
      {
        "no": 6,
        "name": "Dimitris Goutas",
        "pos": "DEF",
        "age": null,
        "valueEUR": 500000,
        "fictionalName": "Efe Uslu",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Thalisson Kelven",
        "pos": "DEF",
        "age": 28,
        "valueEUR": 700000,
        "fictionalName": "Orhan Ergin",
        "nationality": "BRA"
      },
      {
        "no": 88,
        "name": "Fıratcan Üzüm",
        "pos": "DEF",
        "age": 27,
        "valueEUR": 200000,
        "fictionalName": "İlker Güneş",
        "nationality": "TUR"
      },
      {
        "no": 42,
        "name": "Ousmane Diabaté",
        "pos": "MID",
        "age": null,
        "valueEUR": 3000000,
        "fictionalName": "Güven Polat",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Rafael Luís",
        "pos": "MID",
        "age": 21,
        "valueEUR": 5000000,
        "fictionalName": "Ferhat Karaca",
        "nationality": "POR"
      },
      {
        "no": 17,
        "name": "Erk Aslan",
        "pos": "MID",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Deniz Uslu",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Cheikh Niasse",
        "pos": "MID",
        "age": 26,
        "valueEUR": 2000000,
        "fictionalName": "Cem Şahin",
        "nationality": "SEN"
      },
      {
        "no": 48,
        "name": "Salih Uçan",
        "pos": "MID",
        "age": 32,
        "valueEUR": 500000,
        "fictionalName": "İlker Demir",
        "nationality": "TUR"
      },
      {
        "no": 52,
        "name": "Göktuğ Erdem",
        "pos": "MID",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "İsmail Kurt",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Arda Çağan Çelik",
        "pos": "MID",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "Ufuk Eken",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Franco Tongya",
        "pos": "MID",
        "age": null,
        "valueEUR": 3000000,
        "fictionalName": "Cem Arslan",
        "nationality": "ITA"
      },
      {
        "no": 35,
        "name": "Oğulcan Ülgün",
        "pos": "MID",
        "age": 28,
        "valueEUR": 1200000,
        "fictionalName": "Poyraz Güler",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Peter Etebo",
        "pos": "MID",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Berk Eken",
        "nationality": "NGA"
      },
      {
        "no": 9,
        "name": "Pedro Mendes",
        "pos": "FWD",
        "age": 27,
        "valueEUR": 1200000,
        "fictionalName": "Halil Sarı",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Victor Orakpo",
        "pos": "FWD",
        "age": 20,
        "valueEUR": 400000,
        "fictionalName": "Bora Doğan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Tiago Gouveia",
        "pos": "FWD",
        "age": 25,
        "valueEUR": 3500000,
        "fictionalName": "Halil Demir",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Prince Martor Jr.",
        "pos": "FWD",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Levent Kaya",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Adama Traoré",
        "pos": "FWD",
        "age": 31,
        "valueEUR": 1200000,
        "fictionalName": "İlker Polat",
        "nationality": "MLI"
      },
      {
        "no": 20,
        "name": "Sékou Koïta",
        "pos": "FWD",
        "age": 27,
        "valueEUR": 2500000,
        "fictionalName": "Doruk Aksoy",
        "nationality": "MLI"
      },
      {
        "no": 99,
        "name": "Furkan Ayaz Özcan",
        "pos": "FWD",
        "age": 17,
        "valueEUR": 50000,
        "fictionalName": "Koray Polat",
        "nationality": "-"
      }
    ]
  },
  "sam": {
    "name": "Samsunspor",
    "coach": "Nenad Bjelica",
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 52850000,
    "players": [
      {
        "no": 25,
        "name": "Bilal Bayazıt",
        "pos": "GK",
        "age": 27,
        "valueEUR": 1800000,
        "fictionalName": "Yaman Kurt",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Efe Yiğit Üstün",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Gökhan Doğan",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Okan Kocuk",
        "pos": "GK",
        "age": 31,
        "valueEUR": 2000000,
        "fictionalName": "Sinan Aydın",
        "nationality": "TUR"
      },
      {
        "no": 16,
        "name": "Strahinja Eraković",
        "pos": "DEF",
        "age": 25,
        "valueEUR": 6000000,
        "fictionalName": "Kaan Güler",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Gabriele Guarino",
        "pos": "DEF",
        "age": null,
        "valueEUR": 4000000,
        "fictionalName": "Aras Turan",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Igor Drapiński",
        "pos": "DEF",
        "age": 22,
        "valueEUR": 2500000,
        "fictionalName": "Koray Ergin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Fidan",
        "pos": "DEF",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Cem Yücel",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Logi Tómasson",
        "pos": "DEF",
        "age": 26,
        "valueEUR": 4000000,
        "fictionalName": "İlker Özdemir",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Joe Mendes",
        "pos": "DEF",
        "age": 23,
        "valueEUR": 4000000,
        "fictionalName": "Ufuk Turan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Yunus Emre Çift",
        "pos": "DEF",
        "age": 23,
        "valueEUR": 600000,
        "fictionalName": "Emir Eken",
        "nationality": "TUR"
      },
      {
        "no": 29,
        "name": "Haluk Mustafa Tan",
        "pos": "DEF",
        "age": 21,
        "valueEUR": 200000,
        "fictionalName": "Gökhan Güneş",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Bedirhan Çetin",
        "pos": "DEF",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Gökhan Taş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Enes Albak",
        "pos": "DEF",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "Deniz Güneş",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Oskar Øhlenschlæger",
        "pos": "MID",
        "age": 22,
        "valueEUR": 3500000,
        "fictionalName": "Bora Güneş",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Antoine Sekongo",
        "pos": "MID",
        "age": 22,
        "valueEUR": 4000000,
        "fictionalName": "Deniz Polat",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Elliot Watt",
        "pos": "MID",
        "age": 26,
        "valueEUR": 2500000,
        "fictionalName": "Zafer Sönmez",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Samed Onur",
        "pos": "MID",
        "age": 24,
        "valueEUR": 1000000,
        "fictionalName": "Zafer Arslan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Yalçın Kayan",
        "pos": "MID",
        "age": 27,
        "valueEUR": 1200000,
        "fictionalName": "İsmail Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Afonso Sousa",
        "pos": "MID",
        "age": 26,
        "valueEUR": 2000000,
        "fictionalName": "İlker Karaca",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Celil Yüksel",
        "pos": "MID",
        "age": 28,
        "valueEUR": 1000000,
        "fictionalName": "Mert Uslu",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Elayis Tavsan",
        "pos": "FWD",
        "age": 25,
        "valueEUR": 1500000,
        "fictionalName": "Emir Ergin",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Mohamed Bayo",
        "pos": "FWD",
        "age": 28,
        "valueEUR": 4500000,
        "fictionalName": "Berk Sarı",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Saikuba Jarju",
        "pos": "FWD",
        "age": 18,
        "valueEUR": 1500000,
        "fictionalName": "Levent Başar",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Fatih Kaya",
        "pos": "FWD",
        "age": 27,
        "valueEUR": 800000,
        "fictionalName": "Halil Özdemir",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Jaurès Assoumou",
        "pos": "FWD",
        "age": 24,
        "valueEUR": 2000000,
        "fictionalName": "Mert Öztürk",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Tanguy Coulibaly",
        "pos": "FWD",
        "age": 25,
        "valueEUR": 1200000,
        "fictionalName": "Furkan Sarı",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Emre Kılınç",
        "pos": "FWD",
        "age": 32,
        "valueEUR": 800000,
        "fictionalName": "Furkan Ergin",
        "nationality": "TUR"
      }
    ]
  },
  "koc": {
    "name": "Kocaelispor",
    "coach": "Selçuk İnan",
    "stadium": null,
    "stadiumCapacityParsed": null,
    "totalValueEUR": 26000000,
    "players": [
      {
        "no": 23,
        "name": "Onurcan Piri",
        "pos": "GK",
        "age": null,
        "valueEUR": 200000,
        "fictionalName": "Efe Kurt",
        "nationality": "TUR"
      },
      {
        "no": 83,
        "name": "Serhat Öztaşdelen",
        "pos": "GK",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Yaman Uslu",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Matej Maglica",
        "pos": "DEF",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Hakan Özdemir",
        "nationality": "CRO"
      },
      {
        "no": 4,
        "name": "Tanguy Zoukrou",
        "pos": "DEF",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Levent Uslu",
        "nationality": "FRA"
      },
      {
        "no": 22,
        "name": "Uğur Kaan Yıldız",
        "pos": "DEF",
        "age": null,
        "valueEUR": 600000,
        "fictionalName": "Berk Kurt",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emir Ortakaya",
        "pos": "DEF",
        "age": null,
        "valueEUR": 600000,
        "fictionalName": "Aras Doğan",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "Ahmed Fatouh",
        "pos": "DEF",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Sinan Yücel",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Anfernee Dijksteel",
        "pos": "DEF",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Yaman Bulut",
        "nationality": "SUR"
      },
      {
        "no": 21,
        "name": "Massadio Haïdara",
        "pos": "DEF",
        "age": null,
        "valueEUR": 500000,
        "fictionalName": "Ferhat Kılıç",
        "nationality": "MLI"
      },
      {
        "no": 3,
        "name": "Muharrem Cinan",
        "pos": "DEF",
        "age": null,
        "valueEUR": 300000,
        "fictionalName": "Mert Yılmaz",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Onur Öztonga",
        "pos": "DEF",
        "age": null,
        "valueEUR": 300000,
        "fictionalName": "Sinan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Hulusi Destici",
        "pos": "MID",
        "age": null,
        "valueEUR": null,
        "fictionalName": "Halil Kurt",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Tobias Gulliksen",
        "pos": "MID",
        "age": null,
        "valueEUR": 2200000,
        "fictionalName": "Ferhat Turan",
        "nationality": "NOR"
      },
      {
        "no": 10,
        "name": "Berkan Kutlu",
        "pos": "MID",
        "age": null,
        "valueEUR": 2500000,
        "fictionalName": "Efe Kaya",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Mahamadou Susoho",
        "pos": "MID",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Koray Koç",
        "nationality": "ESP"
      },
      {
        "no": 75,
        "name": "Tayfur Bingöl",
        "pos": "MID",
        "age": null,
        "valueEUR": 200000,
        "fictionalName": "Mert Şahin",
        "nationality": "TUR"
      },
      {
        "no": 14,
        "name": "Show",
        "pos": "MID",
        "age": null,
        "valueEUR": 1500000,
        "fictionalName": "Yaman Tekin",
        "nationality": "ANG"
      },
      {
        "no": 27,
        "name": "Ege Bilim",
        "pos": "MID",
        "age": null,
        "valueEUR": 50000,
        "fictionalName": "Ufuk Güneş",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Arda Özyar",
        "pos": "FWD",
        "age": null,
        "valueEUR": 100000,
        "fictionalName": "Koray Eken",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Florian Ayé",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Ufuk Doğan",
        "nationality": "FRA"
      },
      {
        "no": 11,
        "name": "Gonçalo Sousa",
        "pos": "FWD",
        "age": null,
        "valueEUR": 3000000,
        "fictionalName": "İlker Sönmez",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Metehan Altunbaş",
        "pos": "FWD",
        "age": null,
        "valueEUR": 2000000,
        "fictionalName": "Bora Çelik",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Haydar Karataş",
        "pos": "FWD",
        "age": null,
        "valueEUR": 100000,
        "fictionalName": "Poyraz Ergin",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Makana Baku",
        "pos": "FWD",
        "age": null,
        "valueEUR": 800000,
        "fictionalName": "Rıza Tekin",
        "nationality": "GER"
      },
      {
        "no": 7,
        "name": "Daniel Agyei",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Necati Kaya",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Bruno Petković",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1200000,
        "fictionalName": "Emir Aksoy",
        "nationality": "CRO"
      },
      {
        "no": 99,
        "name": "Rigoberto Rivas",
        "pos": "FWD",
        "age": null,
        "valueEUR": 1000000,
        "fictionalName": "Sinan Kaya",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Bedirhan Yıldız",
        "pos": "FWD",
        "age": null,
        "valueEUR": 50000,
        "fictionalName": "Deniz Koç",
        "nationality": "-"
      }
    ]
  }
};

/**
 * Source: trendyol_1lig_2026_27.json (20 clubs, 590 players)
 */
export const TR_1_LIG_2026_JSON: Record<string, Turkey2026RawClub> = {
  "tr1_bur": {
    "name": "Bursaspor",
    "coach": "Mustafa Er",
    "stadium": "Atatürk Spor Kompleksi Matlı Stadyumu (43361)",
    "stadiumCapacityParsed": 43361,
    "totalValueEUR": 18730000,
    "players": [
      {
        "no": 1,
        "name": "Anıl Atağ",
        "pos": "GK",
        "age": 36,
        "valueEUR": 25000,
        "fictionalName": "Mert Sarı",
        "nationality": "TUR"
      },
      {
        "no": 25,
        "name": "Efe Halaçlar",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Mert Işık",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Ahmet Kıvanç",
        "pos": "GK",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "Hakan Özdemir",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Kerem Matışlı",
        "pos": "GK",
        "age": 19,
        "valueEUR": 900000,
        "fictionalName": "Güven Aydın",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Salih Efe Fidan",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Koray Tekin",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ertuğrul Ersoy",
        "pos": "CB",
        "age": 29,
        "valueEUR": 200000,
        "fictionalName": "Halil Karaca",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Emirhan Başyiğit",
        "pos": "CB",
        "age": 21,
        "valueEUR": 800000,
        "fictionalName": "Ufuk Uslu",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Zeki Yavru",
        "pos": "RB",
        "age": 35,
        "valueEUR": 125000,
        "fictionalName": "Rıza Kaya",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Alperen Babacan",
        "pos": "CB",
        "age": 29,
        "valueEUR": 350000,
        "fictionalName": "Doruk Kurt",
        "nationality": "TUR"
      },
      {
        "no": 27,
        "name": "Toral Bayramov",
        "pos": "LB",
        "age": 25,
        "valueEUR": 1800000,
        "fictionalName": "İsmail Başar",
        "nationality": "-"
      },
      {
        "no": 57,
        "name": "Batuhan Yayıkcı",
        "pos": "CB",
        "age": 30,
        "valueEUR": 350000,
        "fictionalName": "Orhan Güneş",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Rahmetullah Berişbek",
        "pos": "RB",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Efe Şahin",
        "nationality": "TUR"
      },
      {
        "no": 93,
        "name": "Barış Gök",
        "pos": "LB",
        "age": 33,
        "valueEUR": 150000,
        "fictionalName": "Necati Sönmez",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Juergen Elitim",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 2200000,
        "fictionalName": "Alper Turan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Soner Aydoğdu",
        "pos": "CM",
        "age": 35,
        "valueEUR": 75000,
        "fictionalName": "Tarik Polat",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Lincoln",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 2700000,
        "fictionalName": "Kaan Işık",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Eyüp Akcan",
        "pos": "CM",
        "age": 24,
        "valueEUR": 500000,
        "fictionalName": "Doruk Ergin",
        "nationality": "TUR"
      },
      {
        "no": 42,
        "name": "Lewis Baker",
        "pos": "CM",
        "age": 31,
        "valueEUR": 800000,
        "fictionalName": "Zafer Kılıç",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Tayfun Aydoğan",
        "pos": "CM",
        "age": 30,
        "valueEUR": 150000,
        "fictionalName": "Volkan Sönmez",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hakan Atış",
        "pos": "CAM",
        "age": 17,
        "valueEUR": 100000,
        "fictionalName": "Ufuk Eken",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Halil Akbunar",
        "pos": "RW",
        "age": 33,
        "valueEUR": 300000,
        "fictionalName": "Sinan Tekin",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Emir Kaan Gültekin",
        "pos": "ST",
        "age": 26,
        "valueEUR": 600000,
        "fictionalName": "Volkan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "İlhan Depe",
        "pos": "LW",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "İ. Özer",
        "nationality": "TUR"
      },
      {
        "no": 14,
        "name": "Kelechi Iheanacho",
        "pos": "ST",
        "age": 30,
        "valueEUR": 2800000,
        "fictionalName": "Alper Doğan",
        "nationality": "NGA"
      },
      {
        "no": 20,
        "name": "Baran Başyiğit",
        "pos": "ST",
        "age": 23,
        "valueEUR": 300000,
        "fictionalName": "Aras Yalçın",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Hüseyin Maldar",
        "pos": "RW",
        "age": 19,
        "valueEUR": 800000,
        "fictionalName": "Gökhan Güneş",
        "nationality": "-"
      },
      {
        "no": 73,
        "name": "Amine Boutrah",
        "pos": "LW",
        "age": 26,
        "valueEUR": 1200000,
        "fictionalName": "Orhan Kılıç",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Ivan Saranic",
        "pos": "RW",
        "age": 23,
        "valueEUR": 1000000,
        "fictionalName": "Yaman Kaya",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Adem Geldi",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Poyraz Tekin",
        "nationality": "-"
      }
    ]
  },
  "tr1_kay": {
    "name": "Kayserispor",
    "coach": "Atila Gerin",
    "stadium": "Kayseri Büyükşehir Belediyesi Kadir Has Stadyumu (31856)",
    "stadiumCapacityParsed": 31856,
    "totalValueEUR": 13930000,
    "players": [
      {
        "no": 16,
        "name": "Deniz Dönmezer",
        "pos": "GK",
        "age": 18,
        "valueEUR": 1000000,
        "fictionalName": "Halil Candan",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Gökhan Değirmenci",
        "pos": "GK",
        "age": 37,
        "valueEUR": 50000,
        "fictionalName": "Berk Demir",
        "nationality": "TUR"
      },
      {
        "no": 3,
        "name": "Jemal Tabidze",
        "pos": "CB",
        "age": 30,
        "valueEUR": 1000000,
        "fictionalName": "Poyraz Yılmaz",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Semih Güler",
        "pos": "CB",
        "age": 31,
        "valueEUR": 700000,
        "fictionalName": "Volkan Şahin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Kayra Cihan",
        "pos": "CB",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Berk Turan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Murat Uçar",
        "pos": "RB",
        "age": 35,
        "valueEUR": 125000,
        "fictionalName": "Mert Yalçın",
        "nationality": "TUR"
      },
      {
        "no": 14,
        "name": "Muhammed Eren Arıkan",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Poyraz Arslan",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mert Göckan",
        "pos": "LB",
        "age": 25,
        "valueEUR": 200000,
        "fictionalName": "Berk Yılmaz",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Fethi Özer",
        "pos": "CB",
        "age": 30,
        "valueEUR": 200000,
        "fictionalName": "Doruk Yücel",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Joshua Brenet",
        "pos": "RB",
        "age": 32,
        "valueEUR": 700000,
        "fictionalName": "Orhan Aksoy",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Abdulsamet Burak",
        "pos": "CB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "İlker Kurt",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Cenk Şen",
        "pos": "LB",
        "age": 26,
        "valueEUR": 800000,
        "fictionalName": "Gökhan Demir",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Murat Cem Akpınar",
        "pos": "CM",
        "age": 27,
        "valueEUR": 550000,
        "fictionalName": "Rıza Güler",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Sinan Kurt",
        "pos": "CDM",
        "age": 31,
        "valueEUR": 450000,
        "fictionalName": "Ferhat Yalçın",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ensar Kemaloğlu",
        "pos": "CM",
        "age": 28,
        "valueEUR": 400000,
        "fictionalName": "Berk Çelik",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Malik Hayvali",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Efe Öztürk",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Mamadi Camará",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 800000,
        "fictionalName": "Mert Kaya",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Görkem Sağlam",
        "pos": "CM",
        "age": 28,
        "valueEUR": 1000000,
        "fictionalName": "Koray Başar",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Marco Dulca",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 550000,
        "fictionalName": "Cihan Karaca",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Florent Hasani",
        "pos": "ST",
        "age": 29,
        "valueEUR": 750000,
        "fictionalName": "Alper Eken",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Benhur Keser",
        "pos": "RW",
        "age": 30,
        "valueEUR": 800000,
        "fictionalName": "Poyraz Doğan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Denis Radu",
        "pos": "RW",
        "age": 23,
        "valueEUR": 800000,
        "fictionalName": "Levent Arslan",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Daniel Moreno",
        "pos": "RW",
        "age": 31,
        "valueEUR": 400000,
        "fictionalName": "Zafer Turan",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Ataol Taylan Karapınar",
        "pos": "LW",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "Necati Doğan",
        "nationality": "-"
      },
      {
        "no": 71,
        "name": "Oğulcan Çağlayan",
        "pos": "RW",
        "age": 30,
        "valueEUR": 600000,
        "fictionalName": "Hakan Işık",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Taulant Seferi",
        "pos": "ST",
        "age": 29,
        "valueEUR": 1400000,
        "fictionalName": "Aras Yalçın",
        "nationality": "ALB"
      },
      {
        "no": 99,
        "name": "Talha Sarıarslan",
        "pos": "ST",
        "age": 22,
        "valueEUR": 450000,
        "fictionalName": "Efe Eken",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Sam Mather",
        "pos": "LW",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "Berk Kılıç",
        "nationality": "-"
      }
    ]
  },
  "tr1_igd": {
    "name": "Iğdır FK",
    "coach": "Kenan Koçak",
    "stadium": "Aktepe Stadı (4519)",
    "stadiumCapacityParsed": 4519,
    "totalValueEUR": 10480000,
    "players": [
      {
        "no": 1,
        "name": "Taha Tepe",
        "pos": "GK",
        "age": 25,
        "valueEUR": 350000,
        "fictionalName": "Furkan Doğan",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Jakub Szumski",
        "pos": "GK",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Rıza Demir",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Baran Moğultay",
        "pos": "LB",
        "age": 22,
        "valueEUR": 200000,
        "fictionalName": "Zafer Arslan",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Arda Öztürk",
        "pos": "CB",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Mert Çelik",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Alim Öztürk",
        "pos": "CB",
        "age": 33,
        "valueEUR": 200000,
        "fictionalName": "Berk Şahin",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Devran Şenyurt",
        "pos": "RB",
        "age": 22,
        "valueEUR": 400000,
        "fictionalName": "Deniz Turan",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Loïc Kouagba",
        "pos": "CB",
        "age": 32,
        "valueEUR": 350000,
        "fictionalName": "Cem Aydın",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Alperen Selvi",
        "pos": "CB",
        "age": 25,
        "valueEUR": 350000,
        "fictionalName": "Poyraz Doğan",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Soner Gönül",
        "pos": "LB",
        "age": 29,
        "valueEUR": 500000,
        "fictionalName": "Hakan Kurt",
        "nationality": "TUR"
      },
      {
        "no": 39,
        "name": "Hüseyin Karabey",
        "pos": "RB",
        "age": 23,
        "valueEUR": 400000,
        "fictionalName": "Zafer Kurt",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Serkan Asan",
        "pos": "RB",
        "age": 27,
        "valueEUR": 225000,
        "fictionalName": "Halil Polat",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ahmet Köse",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Halil Candan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Efe Kaan Şıhlaroğlu",
        "pos": "CM",
        "age": 21,
        "valueEUR": 200000,
        "fictionalName": "Emir Güler",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Leandro Bacuna",
        "pos": "CM",
        "age": 35,
        "valueEUR": 200000,
        "fictionalName": "Necati Demir",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Doğan Erdoğan",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 300000,
        "fictionalName": "Rıza Kaya",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Giovanni Crociata",
        "pos": "CM",
        "age": 29,
        "valueEUR": 750000,
        "fictionalName": "Gökhan Polat",
        "nationality": "ITA"
      },
      {
        "no": 44,
        "name": "Leon Çalışkan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 275000,
        "fictionalName": "Yaman Eken",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Gökcan Kaya",
        "pos": "CM",
        "age": 31,
        "valueEUR": 400000,
        "fictionalName": "Doruk Koç",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Moustapha Camara",
        "pos": "RW",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Hakan Işık",
        "nationality": "MLI"
      },
      {
        "no": 9,
        "name": "Arda Çolak",
        "pos": "ST",
        "age": 21,
        "valueEUR": 600000,
        "fictionalName": "Zafer Başar",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Malik Yılmaz",
        "pos": "RW",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Rıza Sarı",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Serdar Gürler",
        "pos": "RW",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Rıza Demir",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Özder Özcan",
        "pos": "ST",
        "age": 19,
        "valueEUR": 250000,
        "fictionalName": "Gökhan Ergin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Dino Hotic",
        "pos": "RW",
        "age": 31,
        "valueEUR": 400000,
        "fictionalName": "Mert Arslan",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Felix Afena-Gyan",
        "pos": "LW",
        "age": 23,
        "valueEUR": 1500000,
        "fictionalName": "Necati Çelik",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Douglas Tanque",
        "pos": "ST",
        "age": 33,
        "valueEUR": 500000,
        "fictionalName": "Berk Arslan",
        "nationality": "-"
      }
    ]
  },
  "tr1_bat": {
    "name": "Batman Petrolspor",
    "coach": "Selçuk Şahin",
    "stadium": "Batman Stadyumu (15000)",
    "stadiumCapacityParsed": 15000,
    "totalValueEUR": 9880000,
    "players": [
      {
        "no": 13,
        "name": "Birkan Tetik",
        "pos": "GK",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Gökhan Turan",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Çağlar Akbaba",
        "pos": "GK",
        "age": 31,
        "valueEUR": 250000,
        "fictionalName": "Orhan Çelik",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Atalay Gökçe",
        "pos": "GK",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "Cihan Özdemir",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Yasir Subaşı",
        "pos": "LB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Sinan Şahin",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Metehan Mert",
        "pos": "CB",
        "age": 27,
        "valueEUR": 450000,
        "fictionalName": "Alper Arslan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Omar Imeri",
        "pos": "RB",
        "age": 26,
        "valueEUR": 700000,
        "fictionalName": "İsmail Şahin",
        "nationality": "ALB"
      },
      {
        "no": 21,
        "name": "Matheus Dória",
        "pos": "CB",
        "age": 32,
        "valueEUR": 700000,
        "fictionalName": "İlker Ergin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ömürcan Artan",
        "pos": "RB",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Alper Çelik",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Murat Sipahioğlu",
        "pos": "CB",
        "age": 24,
        "valueEUR": 50000,
        "fictionalName": "Cihan Kılıç",
        "nationality": "-"
      },
      {
        "no": 46,
        "name": "Devran Bozardıç",
        "pos": "CB",
        "age": 20,
        "valueEUR": 175000,
        "fictionalName": "Bora Güler",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Mücahid Albayrak",
        "pos": "LB",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "İsmail Polat",
        "nationality": "-"
      },
      {
        "no": 84,
        "name": "Turgut Arda Görmüş",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Cihan Eken",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emirhan Aydoğan",
        "pos": "CM",
        "age": 29,
        "valueEUR": 250000,
        "fictionalName": "İlker Çelik",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Jin-ho Jo",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Gökhan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Oğuz Gürbulak",
        "pos": "CM",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "Ufuk Sarı",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Gökhan Karadeniz",
        "pos": "CAM",
        "age": 36,
        "valueEUR": 50000,
        "fictionalName": "Levent Güneş",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Buğra Çağıran",
        "pos": "CM",
        "age": 31,
        "valueEUR": 200000,
        "fictionalName": "Deniz Karaca",
        "nationality": "TUR"
      },
      {
        "no": 34,
        "name": "Mamadou Cissokho",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 700000,
        "fictionalName": "Hakan Taş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mickaël Biron",
        "pos": "ST",
        "age": 29,
        "valueEUR": 600000,
        "fictionalName": "Ferhat Sarı",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Sergio Córdova",
        "pos": "ST",
        "age": 29,
        "valueEUR": 1200000,
        "fictionalName": "Ferhat Aksoy",
        "nationality": "VEN"
      },
      {
        "no": 10,
        "name": "Pedrinho",
        "pos": "LW",
        "age": 29,
        "valueEUR": 800000,
        "fictionalName": "Hakan Kurt",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "David Kaiki",
        "pos": "RW",
        "age": 22,
        "valueEUR": 275000,
        "fictionalName": "Ufuk Kaya",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Karan Topdemir",
        "pos": "LW",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Furkan Öztürk",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Polat Yaldır",
        "pos": "RW",
        "age": 23,
        "valueEUR": 350000,
        "fictionalName": "İsmail Doğan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Benny",
        "pos": "LW",
        "age": 26,
        "valueEUR": 800000,
        "fictionalName": "Cihan Bulut",
        "nationality": "POR"
      },
      {
        "no": 79,
        "name": "Gökhan Altıparmak",
        "pos": "ST",
        "age": 25,
        "valueEUR": 350000,
        "fictionalName": "Yaman Tekin",
        "nationality": "-"
      }
    ]
  },
  "tr1_bod": {
    "name": "Bodrum FK",
    "coach": "Burhan Eşer",
    "stadium": "Bodrum İlçe Stadyumu (4243)",
    "stadiumCapacityParsed": 4243,
    "totalValueEUR": 11450000,
    "players": [
      {
        "no": 1,
        "name": "Diogo Sousa",
        "pos": "GK",
        "age": 28,
        "valueEUR": 900000,
        "fictionalName": "Deniz Aydın",
        "nationality": "POR"
      },
      {
        "no": 32,
        "name": "Bahri Can Tosun",
        "pos": "GK",
        "age": 24,
        "valueEUR": 250000,
        "fictionalName": "Levent Demir",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Rüzgar Adıyaman",
        "pos": "GK",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Alper Şahin",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Ali Şahin Yılmaz",
        "pos": "CB",
        "age": 22,
        "valueEUR": 100000,
        "fictionalName": "Tarik Güneş",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Arlind Ajeti",
        "pos": "CB",
        "age": 33,
        "valueEUR": 450000,
        "fictionalName": "Berk Özdemir",
        "nationality": "ALB"
      },
      {
        "no": 23,
        "name": "Furkan Apaydın",
        "pos": "CB",
        "age": 24,
        "valueEUR": 450000,
        "fictionalName": "Ufuk Karaca",
        "nationality": "TUR"
      },
      {
        "no": 34,
        "name": "Ali Aytemur",
        "pos": "CB",
        "age": 30,
        "valueEUR": 500000,
        "fictionalName": "Halil Öztürk",
        "nationality": "TUR"
      },
      {
        "no": 68,
        "name": "İsmail Tarım",
        "pos": "CB",
        "age": 22,
        "valueEUR": 450000,
        "fictionalName": "Cihan Ergin",
        "nationality": "-"
      },
      {
        "no": 75,
        "name": "Emre Kaplan",
        "pos": "LB",
        "age": 25,
        "valueEUR": 450000,
        "fictionalName": "Levent Polat",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Berşan Yavuzay",
        "pos": "RB",
        "age": 24,
        "valueEUR": 450000,
        "fictionalName": "Tarik Kılıç",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Tomás Cruz",
        "pos": "CM",
        "age": 21,
        "valueEUR": 650000,
        "fictionalName": "Furkan Özdemir",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Bilal Güven",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İsmail Doğan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mustafa Erdilman",
        "pos": "CM",
        "age": 22,
        "valueEUR": 500000,
        "fictionalName": "Poyraz Sarı",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Florian Loshaj",
        "pos": "CM",
        "age": 30,
        "valueEUR": 550000,
        "fictionalName": "Poyraz Güneş",
        "nationality": "KOS"
      },
      {
        "no": 17,
        "name": "Ege Arslan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 350000,
        "fictionalName": "Doruk Şahin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Yusuf Sertkaya",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 600000,
        "fictionalName": "Efe Bulut",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Kartal Cengizer",
        "pos": "CM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Tarik Kurt",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Kenan Fakılı",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 125000,
        "fictionalName": "Kaan Turan",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Enes Koç",
        "pos": "CM",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "Deniz Ergin",
        "nationality": "-"
      },
      {
        "no": 82,
        "name": "Boran Başkan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "Poyraz Sarı",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Kerem Kayaarası",
        "pos": "ST",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Poyraz Karaca",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Fernando Andrade",
        "pos": "LW",
        "age": 33,
        "valueEUR": 200000,
        "fictionalName": "Berk Doğan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ege Bilsel",
        "pos": "LW",
        "age": 22,
        "valueEUR": 1000000,
        "fictionalName": "Sinan Aydın",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Berkay Aslan",
        "pos": "LW",
        "age": 19,
        "valueEUR": 400000,
        "fictionalName": "Ufuk Aydın",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Adem Metin Türk",
        "pos": "RW",
        "age": 22,
        "valueEUR": 275000,
        "fictionalName": "Deniz Turan",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Vincent Aboubakar",
        "pos": "ST",
        "age": 34,
        "valueEUR": 500000,
        "fictionalName": "Gökhan Aksoy",
        "nationality": "CMR"
      },
      {
        "no": 30,
        "name": "Elvir Gashijan",
        "pos": "RW",
        "age": 20,
        "valueEUR": 350000,
        "fictionalName": "Kaan Ergin",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Pedro Brazão",
        "pos": "RW",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Efe Doğan",
        "nationality": "POR"
      },
      {
        "no": 52,
        "name": "Devrim Şahin",
        "pos": "LW",
        "age": 19,
        "valueEUR": 400000,
        "fictionalName": "Rıza Aksoy",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Jonathan Okita",
        "pos": "LW",
        "age": 30,
        "valueEUR": 325000,
        "fictionalName": "Cihan Güler",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Ruben Providence",
        "pos": "LW",
        "age": 25,
        "valueEUR": 400000,
        "fictionalName": "Ufuk Kaya",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ali Habeşoğlu",
        "pos": "ST",
        "age": 22,
        "valueEUR": 2200000,
        "fictionalName": "Poyraz Taş",
        "nationality": "-"
      }
    ]
  },
  "tr1_kec": {
    "name": "Ankara Keçiörengücü",
    "coach": "Osman Zeki Korkmaz",
    "stadium": "Aktepe Stadı (4519)",
    "stadiumCapacityParsed": 4519,
    "totalValueEUR": 6840000,
    "players": [
      {
        "no": 1,
        "name": "Mehmet Erdoğan",
        "pos": "GK",
        "age": 22,
        "valueEUR": 450000,
        "fictionalName": "Emir Başar",
        "nationality": "TUR"
      },
      {
        "no": 18,
        "name": "Emre Satılmış",
        "pos": "GK",
        "age": 30,
        "valueEUR": 250000,
        "fictionalName": "Gökhan Öztürk",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Yunus Bahadır",
        "pos": "RB",
        "age": 24,
        "valueEUR": 450000,
        "fictionalName": "Volkan Polat",
        "nationality": "TUR"
      },
      {
        "no": 3,
        "name": "Wellington Nascimento",
        "pos": "CB",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "Furkan Koç",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Abdullah Celik",
        "pos": "CB",
        "age": 29,
        "valueEUR": 325000,
        "fictionalName": "Kaan Öztürk",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Oğuzcan Çalışkan",
        "pos": "CB",
        "age": 24,
        "valueEUR": 650000,
        "fictionalName": "Güven Kurt",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Berkan Keskin",
        "pos": "RB",
        "age": 24,
        "valueEUR": 250000,
        "fictionalName": "Necati Polat",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Yunus Emre Metin",
        "pos": "CB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "Zafer Kaya",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Süleyman Luş",
        "pos": "LB",
        "age": 25,
        "valueEUR": 350000,
        "fictionalName": "Bora Yalçın",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Duhan Aksu",
        "pos": "LB",
        "age": 29,
        "valueEUR": 250000,
        "fictionalName": "Hakan Koç",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Erkam Develi",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 350000,
        "fictionalName": "Necati Candan",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "İshak Karaoğul",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 600000,
        "fictionalName": "İ. Şahin-BO",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Jefferson",
        "pos": "CM",
        "age": 32,
        "valueEUR": 225000,
        "fictionalName": "Furkan Ergin",
        "nationality": "BRA"
      },
      {
        "no": 14,
        "name": "İbrahim Akdağ",
        "pos": "CM",
        "age": 35,
        "valueEUR": 75000,
        "fictionalName": "İ. Şahin",
        "nationality": "TUR"
      },
      {
        "no": 16,
        "name": "Oğuzhan Ayaydın",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 125000,
        "fictionalName": "İlker Uslu",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Recep Taşbakır",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "İlker Yılmaz",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Enes Yılmaz",
        "pos": "CM",
        "age": 21,
        "valueEUR": 200000,
        "fictionalName": "Sinan Güler",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Alcídio Raice",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 500000,
        "fictionalName": "Rıza Öztürk",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Halil Can Ayan",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 450000,
        "fictionalName": "Güven Çelik",
        "nationality": "TUR"
      },
      {
        "no": 3,
        "name": "Pape Marega",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Doruk Doğan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Odise Roshi",
        "pos": "RW",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Deniz Aydın",
        "nationality": "ALB"
      },
      {
        "no": 9,
        "name": "Ömer Faruk Demirel",
        "pos": "ST",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Emir Özdemir",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Francis Ezeh",
        "pos": "LW",
        "age": 29,
        "valueEUR": 800000,
        "fictionalName": "Efe Işık",
        "nationality": "NGA"
      },
      {
        "no": 45,
        "name": "Herculano Nabian",
        "pos": "ST",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "Koray Yılmaz",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Mame Diouf",
        "pos": "ST",
        "age": 38,
        "valueEUR": 50000,
        "fictionalName": "Orhan Yalçın",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Moryké Fofana",
        "pos": "LW",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "Tarik Işık",
        "nationality": "CIV"
      }
    ]
  },
  "tr1_erok": {
    "name": "Esenler Erokspor",
    "coach": "Hikmet Karaman",
    "stadium": "Esenler Erokspor Stadyumu (5296)",
    "stadiumCapacityParsed": 5296,
    "totalValueEUR": 10100000,
    "players": [
      {
        "no": 22,
        "name": "Erdem Canpolat",
        "pos": "GK",
        "age": 25,
        "valueEUR": 400000,
        "fictionalName": "Deniz Arslan",
        "nationality": "TUR"
      },
      {
        "no": 34,
        "name": "Ertuğrul Çetin",
        "pos": "GK",
        "age": 23,
        "valueEUR": 550000,
        "fictionalName": "Aras Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 67,
        "name": "Doğukan Demir",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İsmail Aydın",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Luccas Claro",
        "pos": "CB",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Bora Bulut",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Onur Ulaş",
        "pos": "CB",
        "age": 29,
        "valueEUR": 400000,
        "fictionalName": "Orhan Tekin",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Bahadır Öztürk",
        "pos": "CB",
        "age": 31,
        "valueEUR": 200000,
        "fictionalName": "Deniz Koç",
        "nationality": "TUR"
      },
      {
        "no": 33,
        "name": "Enes Alıç",
        "pos": "LB",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Cihan Karaca",
        "nationality": "TUR"
      },
      {
        "no": 39,
        "name": "Erkan Kaş",
        "pos": "LB",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "Tarik Uslu",
        "nationality": "TUR"
      },
      {
        "no": 70,
        "name": "Furkan Orak",
        "pos": "RB",
        "age": 25,
        "valueEUR": 250000,
        "fictionalName": "Cihan Aydın",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Hayrullah Bilazer",
        "pos": "RB",
        "age": 31,
        "valueEUR": 200000,
        "fictionalName": "Yaman Ergin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Mikail Okyar",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 500000,
        "fictionalName": "Yaman Güler",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Tugay Kacar",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "Sinan Tekin",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Nicolas Janvier",
        "pos": "CM",
        "age": 28,
        "valueEUR": 550000,
        "fictionalName": "Deniz Kaya",
        "nationality": "FRA"
      },
      {
        "no": 8,
        "name": "Guélor Kanga",
        "pos": "CM",
        "age": 36,
        "valueEUR": 150000,
        "fictionalName": "Necati Turan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Recep Niyaz",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 300000,
        "fictionalName": "Hakan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Muhamed Buljubasic",
        "pos": "CM",
        "age": 22,
        "valueEUR": 1200000,
        "fictionalName": "Deniz Doğan",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ferhat Yazgan",
        "pos": "CDM",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "Halil Kaya",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Kubilay Kanatsızkuş",
        "pos": "ST",
        "age": 29,
        "valueEUR": 400000,
        "fictionalName": "Ferhat Işık",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mame Mor Faye",
        "pos": "RW",
        "age": 21,
        "valueEUR": 1000000,
        "fictionalName": "Levent Kurt",
        "nationality": "SEN"
      },
      {
        "no": 17,
        "name": "Burak Çoban",
        "pos": "LW",
        "age": 32,
        "valueEUR": 300000,
        "fictionalName": "İlker Demir",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Braian Samudio",
        "pos": "ST",
        "age": 30,
        "valueEUR": 800000,
        "fictionalName": "Rıza Işık",
        "nationality": "PAR"
      },
      {
        "no": 52,
        "name": "Yusuf Arda Özyurt",
        "pos": "ST",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "Koray Doğan",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Yusuf Erdoğan",
        "pos": "LW",
        "age": 34,
        "valueEUR": 200000,
        "fictionalName": "Alper Eken",
        "nationality": "TUR"
      },
      {
        "no": 88,
        "name": "Altin Zeqiri",
        "pos": "LW",
        "age": 26,
        "valueEUR": 900000,
        "fictionalName": "Bora Karaca",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Pape Habib Guèye",
        "pos": "ST",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Gökhan Koç",
        "nationality": "SEN"
      }
    ]
  },
  "tr1_ant": {
    "name": "Antalyaspor",
    "coach": "Osman Özköylü",
    "stadium": "Corendon Airlines Park Antalya Stadı (29307)",
    "stadiumCapacityParsed": 29307,
    "totalValueEUR": 14700000,
    "players": [
      {
        "no": 1,
        "name": "Julián Cuesta",
        "pos": "GK",
        "age": 35,
        "valueEUR": 150000,
        "fictionalName": "Sinan Taş",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Doğukan Özkan",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Yaman Çelik",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Abdullah Yiğiter",
        "pos": "GK",
        "age": 26,
        "valueEUR": 250000,
        "fictionalName": "Cem Şahin",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Fotios Pseftis",
        "pos": "GK",
        "age": 23,
        "valueEUR": 350000,
        "fictionalName": "Berk Uslu",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Kağan Arıcan",
        "pos": "GK",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Ufuk Taş",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Buğra Tivsiz",
        "pos": "CB",
        "age": 19,
        "valueEUR": 500000,
        "fictionalName": "Koray Tekin",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Bünyamin Balcı",
        "pos": "RB",
        "age": 26,
        "valueEUR": 1600000,
        "fictionalName": "Mert Işık",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Güray Vural",
        "pos": "LB",
        "age": 38,
        "valueEUR": 75000,
        "fictionalName": "Cihan Başar",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Francis Nzaba",
        "pos": "CB",
        "age": 23,
        "valueEUR": 1200000,
        "fictionalName": "Poyraz Başar",
        "nationality": "CGO"
      },
      {
        "no": 17,
        "name": "Erdoğan Yeşilyurt",
        "pos": "RB",
        "age": 33,
        "valueEUR": 300000,
        "fictionalName": "Bora Şahin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Samet Karakoç",
        "pos": "LB",
        "age": 24,
        "valueEUR": 500000,
        "fictionalName": "Deniz Güneş",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Mert Yılmaz",
        "pos": "RB",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Cihan Başar",
        "nationality": "-"
      },
      {
        "no": 43,
        "name": "Arif Kocaman",
        "pos": "CB",
        "age": 23,
        "valueEUR": 600000,
        "fictionalName": "Mert Güneş",
        "nationality": "TUR"
      },
      {
        "no": 89,
        "name": "Veysel Sarı",
        "pos": "CB",
        "age": 38,
        "valueEUR": 100000,
        "fictionalName": "Halil Yücel",
        "nationality": "TUR"
      },
      {
        "no": 98,
        "name": "Ege İzmirli",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Hakan Kılıç",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ömer Beyaz",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 550000,
        "fictionalName": "Deniz Sarı",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Soner Dikmen",
        "pos": "CM",
        "age": 33,
        "valueEUR": 450000,
        "fictionalName": "Necati Sönmez",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Ramzi Safuri",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 700000,
        "fictionalName": "Ferhat Demir",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Pedrinho",
        "pos": "CM",
        "age": 33,
        "valueEUR": 250000,
        "fictionalName": "Güven Bulut",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Samet Yalçın",
        "pos": "CM",
        "age": 32,
        "valueEUR": 200000,
        "fictionalName": "Necati Çelik",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Yakub İlçin",
        "pos": "CM",
        "age": 17,
        "valueEUR": 350000,
        "fictionalName": "İsmail Demir",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Sander van de Streek",
        "pos": "CAM",
        "age": 33,
        "valueEUR": 500000,
        "fictionalName": "Sinan Öztürk",
        "nationality": "NED"
      },
      {
        "no": 35,
        "name": "Jesper Ceesay",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 1200000,
        "fictionalName": "Kaan Bulut",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Ismail Taïeb Chehaima",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Furkan Kılıç",
        "nationality": "-"
      },
      {
        "no": 92,
        "name": "Hasan Ürkmez",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ufuk Polat",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Nuno da Costa",
        "pos": "ST",
        "age": 35,
        "valueEUR": 350000,
        "fictionalName": "İsmail Aksoy",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Nikola Storm",
        "pos": "LW",
        "age": 32,
        "valueEUR": 1200000,
        "fictionalName": "Furkan Kılıç",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yohan Boli",
        "pos": "ST",
        "age": 32,
        "valueEUR": 800000,
        "fictionalName": "Necati Taş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ahmet Sağat",
        "pos": "ST",
        "age": 30,
        "valueEUR": 200000,
        "fictionalName": "Rıza Kılıç",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Bachir Gueye",
        "pos": "ST",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "Volkan Işık",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Doğukan Sinik",
        "pos": "LW",
        "age": 27,
        "valueEUR": 800000,
        "fictionalName": "Güven Aydın",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Arda Altun",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Emir Arslan",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Mevlüt Şimşek",
        "pos": "RW",
        "age": 19,
        "valueEUR": 400000,
        "fictionalName": "Güven Sarı",
        "nationality": "-"
      }
    ]
  },
  "tr1_kg": {
    "name": "Fatih Karagümrük",
    "coach": "Salvatore Bocchetti",
    "stadium": "Yusuf Ziya Öniş Stadyumu (5000)",
    "stadiumCapacityParsed": 5000,
    "totalValueEUR": 11700000,
    "players": [
      {
        "no": 1,
        "name": "Marco Silvestri",
        "pos": "GK",
        "age": 35,
        "valueEUR": 300000,
        "fictionalName": "Güven Güneş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Batuhan Şen",
        "pos": "GK",
        "age": 27,
        "valueEUR": 200000,
        "fictionalName": "Alper Güler",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Berke Can Evli",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Güven Ergin",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Atınç Nukan",
        "pos": "CB",
        "age": 33,
        "valueEUR": 150000,
        "fictionalName": "Efe Ergin",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Davide Biraschi",
        "pos": "CB",
        "age": 32,
        "valueEUR": 350000,
        "fictionalName": "Volkan Eken",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Robin Yalçın",
        "pos": "CB",
        "age": 32,
        "valueEUR": 400000,
        "fictionalName": "Poyraz Doğan",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Ramazan Civelek",
        "pos": "RB",
        "age": 30,
        "valueEUR": 600000,
        "fictionalName": "İsmail Sönmez",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Burhan Ersoy",
        "pos": "CB",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "Necati Yalçın",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Muhammed Sarıkaya",
        "pos": "RB",
        "age": 24,
        "valueEUR": 400000,
        "fictionalName": "Necati Güler",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Muhammed Kadıoğlu",
        "pos": "CB",
        "age": 19,
        "valueEUR": 200000,
        "fictionalName": "Gökhan Eken",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Anıl Yiğit Çınar",
        "pos": "CB",
        "age": 23,
        "valueEUR": 400000,
        "fictionalName": "Koray Güneş",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Çağtay Kurukalıp",
        "pos": "LB",
        "age": 24,
        "valueEUR": 600000,
        "fictionalName": "İsmail Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Emre Akbaba",
        "pos": "CAM",
        "age": 34,
        "valueEUR": 300000,
        "fictionalName": "Zafer Şahin",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Dorukhan Toköz",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 700000,
        "fictionalName": "Ferhat Başar",
        "nationality": "TUR"
      },
      {
        "no": 14,
        "name": "Marius Tresor Doh",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 1000000,
        "fictionalName": "Mert Öztürk",
        "nationality": "CIV"
      },
      {
        "no": 19,
        "name": "Yaya Onogo",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ferhat Eken",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Manolis Siopis",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 900000,
        "fictionalName": "Cem Işık",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Candan Başkale",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Tarik Şahin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kaan Arda Demir",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Alper Koç",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Özmen",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Bora Yılmaz",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Barış Kalaycı",
        "pos": "LW",
        "age": 21,
        "valueEUR": 1600000,
        "fictionalName": "Levent Yalçın",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Cenk Tosun",
        "pos": "ST",
        "age": 35,
        "valueEUR": 300000,
        "fictionalName": "Güven Bulut",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Daniele Verde",
        "pos": "RW",
        "age": 30,
        "valueEUR": 600000,
        "fictionalName": "Ferhat Kaya",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Tiago Çukur",
        "pos": "ST",
        "age": 23,
        "valueEUR": 700000,
        "fictionalName": "Cem Kaya",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Tarık Buğra Kalpaklı",
        "pos": "RW",
        "age": 17,
        "valueEUR": 400000,
        "fictionalName": "Cihan Şahin",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Ahmed Traore",
        "pos": "RW",
        "age": 19,
        "valueEUR": 900000,
        "fictionalName": "Ufuk Sönmez",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Josh Esen",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Necati Başar",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Aleksandar Pešić",
        "pos": "ST",
        "age": 34,
        "valueEUR": 500000,
        "fictionalName": "Gökhan Koç",
        "nationality": "SRB"
      }
    ]
  },
  "tr1_umr": {
    "name": "Ümraniyespor",
    "coach": "Bülent Bölükbaşı",
    "stadium": "Ümraniye Belediyesi Şehir Stadyumu (3425)",
    "stadiumCapacityParsed": 3425,
    "totalValueEUR": 8250000,
    "players": [
      {
        "no": 13,
        "name": "Özgün Ali Köklü",
        "pos": "GK",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "Güven Yücel",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Cihan Topaloğlu",
        "pos": "GK",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Poyraz Yalçın",
        "nationality": "TUR"
      },
      {
        "no": 4,
        "name": "Mustafa Eser",
        "pos": "CB",
        "age": 25,
        "valueEUR": 300000,
        "fictionalName": "Doruk Başar",
        "nationality": "TUR"
      },
      {
        "no": 26,
        "name": "Batuhan Çakır",
        "pos": "CB",
        "age": 25,
        "valueEUR": 250000,
        "fictionalName": "Rıza Kurt",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Tomislav Glumac",
        "pos": "CB",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "Doruk Taş",
        "nationality": "CRO"
      },
      {
        "no": 51,
        "name": "Yiğit Yasin Yüksel",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Cem Şahin",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Burak Öksüz",
        "pos": "CB",
        "age": 30,
        "valueEUR": 300000,
        "fictionalName": "Sinan Öztürk",
        "nationality": "TUR"
      },
      {
        "no": 58,
        "name": "Mustafa Arda Kartal",
        "pos": "CB",
        "age": 21,
        "valueEUR": 275000,
        "fictionalName": "Efe Tekin",
        "nationality": "-"
      },
      {
        "no": 59,
        "name": "Yunus Emre Yılmaz",
        "pos": "LB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Efe Güler",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Ali Yaşar",
        "pos": "LB",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Alper Doğan",
        "nationality": "TUR"
      },
      {
        "no": 70,
        "name": "Oğuz Yıldırım",
        "pos": "RB",
        "age": 31,
        "valueEUR": 250000,
        "fictionalName": "Efe Sarı",
        "nationality": "TUR"
      },
      {
        "no": 88,
        "name": "Emre Gedik",
        "pos": "LB",
        "age": 27,
        "valueEUR": 300000,
        "fictionalName": "Aras Eken",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "David Chisom Otugo",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 125000,
        "fictionalName": "Tarik Eken",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Serkan Göksu",
        "pos": "CM",
        "age": 33,
        "valueEUR": 150000,
        "fictionalName": "Koray Yılmaz",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Andrej Djokanovic",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 650000,
        "fictionalName": "Alper Polat",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Kerem Şen",
        "pos": "CM",
        "age": 24,
        "valueEUR": 350000,
        "fictionalName": "İsmail Güneş",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Berat Yılmaz",
        "pos": "CM",
        "age": 20,
        "valueEUR": 400000,
        "fictionalName": "Alper Tekin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Atalay Babacan",
        "pos": "CM",
        "age": 26,
        "valueEUR": 400000,
        "fictionalName": "Furkan Kılıç",
        "nationality": "TUR"
      },
      {
        "no": 28,
        "name": "Oğuzhan Aydoğan",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 225000,
        "fictionalName": "Furkan Güler",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yusuf Deniz Şaş",
        "pos": "CM",
        "age": 21,
        "valueEUR": 350000,
        "fictionalName": "Rıza Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Santeri Hostikka",
        "pos": "LW",
        "age": 29,
        "valueEUR": 400000,
        "fictionalName": "Orhan Demir",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Melih Bostan",
        "pos": "ST",
        "age": 22,
        "valueEUR": 800000,
        "fictionalName": "Yaman Şahin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Álex Blanco",
        "pos": "LW",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Necati Öztürk",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Toheeb Adeola Kosoko",
        "pos": "ST",
        "age": 21,
        "valueEUR": 400000,
        "fictionalName": "Orhan Arslan",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Talha Bartu Özdemir",
        "pos": "RW",
        "age": 19,
        "valueEUR": 500000,
        "fictionalName": "Yaman Kaya",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Cebio Soukou",
        "pos": "RW",
        "age": 34,
        "valueEUR": 125000,
        "fictionalName": "Alper Özdemir",
        "nationality": "BEN"
      },
      {
        "no": 31,
        "name": "Deniz Aksoy",
        "pos": "ST",
        "age": 19,
        "valueEUR": 150000,
        "fictionalName": "Poyraz Kılıç",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Fodé Koita",
        "pos": "ST",
        "age": 36,
        "valueEUR": 50000,
        "fictionalName": "Gökhan Kaya",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Tunahan Taşçı",
        "pos": "RW",
        "age": 24,
        "valueEUR": 700000,
        "fictionalName": "Aras Öztürk",
        "nationality": "-"
      }
    ]
  },
  "tr1_mar": {
    "name": "Mardin 1969 Spor",
    "coach": "Ivaylo Petev",
    "stadium": "Mardin 21 Kasım Stadı (5700)",
    "stadiumCapacityParsed": 5700,
    "totalValueEUR": 7680000,
    "players": [
      {
        "no": 1,
        "name": "Erce Kardeşler",
        "pos": "GK",
        "age": 32,
        "valueEUR": 350000,
        "fictionalName": "Tarik Ergin",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Ömer Kahveci",
        "pos": "GK",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Orhan Aydın",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Nafican Yardımcı",
        "pos": "LB",
        "age": 25,
        "valueEUR": 300000,
        "fictionalName": "Kaan Polat",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ömer Karslıoğlu",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Mert Kurt",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Uğur Gezer",
        "pos": "CB",
        "age": 32,
        "valueEUR": 200000,
        "fictionalName": "Kaan Karaca",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Eray Korkmaz",
        "pos": "RB",
        "age": 23,
        "valueEUR": 600000,
        "fictionalName": "Yaman Karaca",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Mustafa Şengül",
        "pos": "CB",
        "age": 27,
        "valueEUR": 350000,
        "fictionalName": "Emir Şahin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Kerim Alıcı",
        "pos": "RB",
        "age": 29,
        "valueEUR": 350000,
        "fictionalName": "İsmail Koç",
        "nationality": "TUR"
      },
      {
        "no": 33,
        "name": "Emre Taşdemir",
        "pos": "LB",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Kaan Eken",
        "nationality": "TUR"
      },
      {
        "no": 64,
        "name": "Berkay Dogan",
        "pos": "CB",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "Rıza Yücel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Şahverdi Çetin",
        "pos": "CM",
        "age": 26,
        "valueEUR": 175000,
        "fictionalName": "Cem Kurt",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Djordje Denić",
        "pos": "CM",
        "age": 30,
        "valueEUR": 400000,
        "fictionalName": "Efe Bulut",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Bünyamin Balat",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "Cihan Özdemir",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Adem Eren Kabak",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 450000,
        "fictionalName": "Emir Sarı",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Baba Alhassan",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 900000,
        "fictionalName": "Orhan Karaca",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Enes Erol",
        "pos": "CM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "Sinan Başar",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Tonio Teklic",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 550000,
        "fictionalName": "Deniz Güneş",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Olarenwaju Kayode",
        "pos": "ST",
        "age": 33,
        "valueEUR": 225000,
        "fictionalName": "Efe Aydın",
        "nationality": "NGA"
      },
      {
        "no": 10,
        "name": "Zdravko Dimitrov",
        "pos": "LW",
        "age": 28,
        "valueEUR": 800000,
        "fictionalName": "Koray Koç",
        "nationality": "BUL"
      },
      {
        "no": 19,
        "name": "Ahmet Ülük",
        "pos": "RW",
        "age": 24,
        "valueEUR": 200000,
        "fictionalName": "Tarik Sarı",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Osman Yıldırım",
        "pos": "ST",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "Ufuk Işık",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Mallik Wilks",
        "pos": "RW",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Gökhan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Denizhan Taşkan",
        "pos": "RW",
        "age": 26,
        "valueEUR": 300000,
        "fictionalName": "Emir Aksoy",
        "nationality": "-"
      }
    ]
  },
  "tr1_mug": {
    "name": "Muğlaspor",
    "coach": "Yalçın Koşukavak",
    "stadium": "Muğla Atatürk (7755)",
    "stadiumCapacityParsed": 7755,
    "totalValueEUR": 9430000,
    "players": [
      {
        "no": 17,
        "name": "Ekrem Kılıçarslan",
        "pos": "GK",
        "age": 29,
        "valueEUR": 350000,
        "fictionalName": "Furkan Turan",
        "nationality": "TUR"
      },
      {
        "no": 31,
        "name": "Arel Ekinci",
        "pos": "GK",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "İsmail Arslan",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Batıhan Gebecelioğlu",
        "pos": "GK",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "Cihan Aksoy",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ali Barak",
        "pos": "LB",
        "age": 23,
        "valueEUR": 400000,
        "fictionalName": "Efe Özdemir",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Oğuzhan Matur",
        "pos": "LB",
        "age": 27,
        "valueEUR": 275000,
        "fictionalName": "Mert Polat",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Bilal Ceylan",
        "pos": "RB",
        "age": 23,
        "valueEUR": 400000,
        "fictionalName": "Ferhat Kaya",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Batuhan Yılmaz",
        "pos": "LB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Furkan Sönmez",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Luis Mago",
        "pos": "CB",
        "age": 32,
        "valueEUR": 250000,
        "fictionalName": "Poyraz Demir",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Alihan Kazmaz",
        "pos": "CB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Tarik Güneş",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Yiğit Fidan",
        "pos": "CB",
        "age": 21,
        "valueEUR": 1200000,
        "fictionalName": "Volkan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Daniel Avramovski",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 300000,
        "fictionalName": "Deniz Sarı",
        "nationality": "MKD"
      },
      {
        "no": 15,
        "name": "Orhan Nahırcı",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 175000,
        "fictionalName": "Sinan Sönmez",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Yiğitali Bayrak",
        "pos": "CM",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "Halil Öztürk",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Oguzhan Özlesen",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Tarik Candan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Buluthan Bulut",
        "pos": "CM",
        "age": 24,
        "valueEUR": 125000,
        "fictionalName": "Alper Güneş",
        "nationality": "TUR"
      },
      {
        "no": 21,
        "name": "Jurgen Çelhaka",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 400000,
        "fictionalName": "Levent Koç",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ali Kaan Güneren",
        "pos": "CM",
        "age": 26,
        "valueEUR": 600000,
        "fictionalName": "Mert Karaca",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Selim Dilli",
        "pos": "CM",
        "age": 28,
        "valueEUR": 200000,
        "fictionalName": "Cem Öztürk",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Baran Ekiz",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İsmail Güneş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Driton Camaj",
        "pos": "LW",
        "age": 29,
        "valueEUR": 400000,
        "fictionalName": "Levent Yücel",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Poyraz Yıldırım",
        "pos": "ST",
        "age": 21,
        "valueEUR": 1200000,
        "fictionalName": "Sinan Taş",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mamady Diarra",
        "pos": "RW",
        "age": 26,
        "valueEUR": 350000,
        "fictionalName": "Berk Taş",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Korede Osundina",
        "pos": "RW",
        "age": 22,
        "valueEUR": 550000,
        "fictionalName": "Doruk Yalçın",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Salem Bouajila",
        "pos": "RW",
        "age": 19,
        "valueEUR": 350000,
        "fictionalName": "Poyraz Yalçın",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ibrahim Sissoko",
        "pos": "ST",
        "age": 30,
        "valueEUR": 500000,
        "fictionalName": "Bora Sarı",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Ahmet Engin",
        "pos": "RW",
        "age": 30,
        "valueEUR": 400000,
        "fictionalName": "Bora Yılmaz",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Ozan Sol",
        "pos": "LW",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "İlker Turan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Ertuğrul Furat",
        "pos": "RW",
        "age": 25,
        "valueEUR": 250000,
        "fictionalName": "Rıza Sarı",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Yasin Uzunoğlu",
        "pos": "ST",
        "age": 24,
        "valueEUR": 500000,
        "fictionalName": "Doruk Ergin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Şimşek",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Rıza Candan",
        "nationality": "-"
      }
    ]
  },
  "tr1_sar": {
    "name": "Sarıyer",
    "coach": "Umut Eskiköy",
    "stadium": "Yusuf Ziya Öniş Stadyumu (5000)",
    "stadiumCapacityParsed": 5000,
    "totalValueEUR": 7080000,
    "players": [
      {
        "no": 1,
        "name": "Furkan Akyüz",
        "pos": "GK",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "Kaan Koç",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "Ibrahim Sehic",
        "pos": "GK",
        "age": 38,
        "valueEUR": 100000,
        "fictionalName": "Emir Candan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Ahmet Hasan Göcen",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Cem Kurt",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Joseph Attamah",
        "pos": "CB",
        "age": 32,
        "valueEUR": 250000,
        "fictionalName": "Kaan Yücel",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Erdi Dikmen",
        "pos": "CB",
        "age": 29,
        "valueEUR": 200000,
        "fictionalName": "Koray Taş",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Eşref Korkmazoğlu",
        "pos": "LB",
        "age": 32,
        "valueEUR": 125000,
        "fictionalName": "Rıza Karaca",
        "nationality": "TUR"
      },
      {
        "no": 23,
        "name": "Üzeyir Ergün",
        "pos": "RB",
        "age": 34,
        "valueEUR": 75000,
        "fictionalName": "Ü. Ergün",
        "nationality": "TUR"
      },
      {
        "no": 24,
        "name": "Kaan Arslan",
        "pos": "CB",
        "age": 25,
        "valueEUR": 600000,
        "fictionalName": "Sinan Uslu",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Hasan Berat Kayalı",
        "pos": "RB",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "Zafer Kaya",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Emre Oğuz",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Sinan Ergin",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Cebrail Karayel",
        "pos": "RB",
        "age": 32,
        "valueEUR": 75000,
        "fictionalName": "Deniz Karaca",
        "nationality": "TUR"
      },
      {
        "no": 88,
        "name": "Caner Osmanpaşa",
        "pos": "CB",
        "age": 38,
        "valueEUR": 50000,
        "fictionalName": "Koray Yücel",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Marcos Silva",
        "pos": "CM",
        "age": 29,
        "valueEUR": 500000,
        "fictionalName": "Güven Tekin",
        "nationality": "BRA"
      },
      {
        "no": 14,
        "name": "Tunahan Ergül",
        "pos": "CM",
        "age": 26,
        "valueEUR": 250000,
        "fictionalName": "Necati Yücel",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Doğan Can Davas",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 600000,
        "fictionalName": "Aras Tekin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Yağız Şen",
        "pos": "CM",
        "age": 17,
        "valueEUR": 300000,
        "fictionalName": "İlker Demir",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Mahmut Celal Yücel",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Sinan Güler",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Hasan Emre Yeşilyurt",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 500000,
        "fictionalName": "Koray Kurt",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "André Poko",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 150000,
        "fictionalName": "Rıza Uslu",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Emirhan Özkan",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Tarik Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Barış Alıcı",
        "pos": "RW",
        "age": 29,
        "valueEUR": 600000,
        "fictionalName": "Gökhan Arslan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Batuhan Kör",
        "pos": "ST",
        "age": 25,
        "valueEUR": 600000,
        "fictionalName": "Güven Kaya",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Efecan Karaca",
        "pos": "RW",
        "age": 36,
        "valueEUR": 100000,
        "fictionalName": "Aras Taş",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "Eren Karadağ",
        "pos": "LW",
        "age": 26,
        "valueEUR": 300000,
        "fictionalName": "Furkan Aksoy",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Furkan Gedik",
        "pos": "LW",
        "age": 24,
        "valueEUR": 275000,
        "fictionalName": "Yaman Yılmaz",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Emeka Eze",
        "pos": "ST",
        "age": 30,
        "valueEUR": 600000,
        "fictionalName": "Volkan Şahin",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Mamadou Thiam",
        "pos": "ST",
        "age": 31,
        "valueEUR": 550000,
        "fictionalName": "Necati Işık",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Stann Élysée Dalo",
        "pos": "LW",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "Hakan Yılmaz",
        "nationality": "-"
      }
    ]
  },
  "tr1_man": {
    "name": "Manisa FK",
    "coach": "Nestor El Maestro",
    "stadium": "Manisa 19 Mayıs (16597)",
    "stadiumCapacityParsed": 16597,
    "totalValueEUR": 9450000,
    "players": [
      {
        "no": 1,
        "name": "Vedat Karakuş",
        "pos": "GK",
        "age": 28,
        "valueEUR": 400000,
        "fictionalName": "Tarik Sönmez",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Egemen Yaylı",
        "pos": "GK",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "Tarik Koç",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Metehan Başar",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ufuk Doğan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Yunus Emre Köse",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Emir Öztürk",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Osman Kaynak",
        "pos": "LB",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Poyraz Karaca",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Fırat İnal",
        "pos": "CB",
        "age": 23,
        "valueEUR": 125000,
        "fictionalName": "Zafer Yılmaz",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Christophe Hérelle",
        "pos": "CB",
        "age": 34,
        "valueEUR": 150000,
        "fictionalName": "Doruk Candan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Atakan Çankaya",
        "pos": "CB",
        "age": 28,
        "valueEUR": 900000,
        "fictionalName": "Gökhan Polat",
        "nationality": "TUR"
      },
      {
        "no": 7,
        "name": "Yusuf Talum",
        "pos": "RB",
        "age": 24,
        "valueEUR": 600000,
        "fictionalName": "İlker Demir",
        "nationality": "TUR"
      },
      {
        "no": 27,
        "name": "Yasin Güreler",
        "pos": "LB",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "Volkan Yücel",
        "nationality": "TUR"
      },
      {
        "no": 45,
        "name": "Ada İbik",
        "pos": "CB",
        "age": 18,
        "valueEUR": 1400000,
        "fictionalName": "Sinan Tekin",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Bican Tibukoğlu",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Efe Taş",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Kerem Arık",
        "pos": "CM",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Rıza Eken",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Jonathan Lindseth",
        "pos": "CM",
        "age": 30,
        "valueEUR": 1200000,
        "fictionalName": "Orhan Arslan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Noha Lemina",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 175000,
        "fictionalName": "Gökhan Taş",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Yassine Benrahou",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 1000000,
        "fictionalName": "Orhan Başar",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Emre Akboğa",
        "pos": "CAM",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Gökhan Güneş",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Kadir Kaan Yurdakul",
        "pos": "CM",
        "age": 25,
        "valueEUR": 250000,
        "fictionalName": "Sinan Yalçın",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Julien Anziani",
        "pos": "CM",
        "age": 27,
        "valueEUR": 900000,
        "fictionalName": "Deniz Işık",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Yunus Emre Dursun",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 175000,
        "fictionalName": "Koray Güler",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Ahmet Şen",
        "pos": "CDM",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "Doruk Bulut",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Birama Touré",
        "pos": "CDM",
        "age": 34,
        "valueEUR": 200000,
        "fictionalName": "Tarik Karaca",
        "nationality": "MLI"
      },
      {
        "no": 9,
        "name": "Cheikne Sylla",
        "pos": "ST",
        "age": 32,
        "valueEUR": 175000,
        "fictionalName": "Mert Turan",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Osman Kahraman",
        "pos": "RW",
        "age": 18,
        "valueEUR": 600000,
        "fictionalName": "Halil Karaca",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Alenis Vargas",
        "pos": "RW",
        "age": 22,
        "valueEUR": 600000,
        "fictionalName": "Doruk Başar",
        "nationality": "-"
      }
    ]
  },
  "tr1_ban": {
    "name": "Bandırmaspor",
    "coach": "Mustafa İzgi",
    "stadium": "Bandırma 17 Eylül Stadyumu (12725)",
    "stadiumCapacityParsed": 12725,
    "totalValueEUR": 8150000,
    "players": [
      {
        "no": 16,
        "name": "Akın Alkan",
        "pos": "GK",
        "age": 37,
        "valueEUR": 25000,
        "fictionalName": "Cem Kaya",
        "nationality": "TUR"
      },
      {
        "no": 25,
        "name": "Bartu Kulbilge",
        "pos": "GK",
        "age": 23,
        "valueEUR": 250000,
        "fictionalName": "Sinan Çelik",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Furkan Bekleviç",
        "pos": "GK",
        "age": 27,
        "valueEUR": 200000,
        "fictionalName": "Necati Taş",
        "nationality": "TUR"
      },
      {
        "no": 3,
        "name": "Ahmet Biler",
        "pos": "LB",
        "age": 24,
        "valueEUR": 125000,
        "fictionalName": "Sinan Yalçın",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Lucas Lima",
        "pos": "LB",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Kaan Güler",
        "nationality": "BRA"
      },
      {
        "no": 14,
        "name": "Yusuf Kocatürk",
        "pos": "CB",
        "age": 22,
        "valueEUR": 500000,
        "fictionalName": "Necati Demir",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Arda Midiliç",
        "pos": "CB",
        "age": 19,
        "valueEUR": 75000,
        "fictionalName": "Bora Şahin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Ali Ülgen",
        "pos": "RB",
        "age": 27,
        "valueEUR": 400000,
        "fictionalName": "Ferhat Eken",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Enes Aydın",
        "pos": "CB",
        "age": 22,
        "valueEUR": 500000,
        "fictionalName": "Poyraz Arslan",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Cumali Gürsel",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Furkan Eken",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Hakan Bilgiç",
        "pos": "RB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Gökhan Tekin",
        "nationality": "TUR"
      },
      {
        "no": 86,
        "name": "Burak Bekaroğlu",
        "pos": "CB",
        "age": 29,
        "valueEUR": 300000,
        "fictionalName": "Deniz Candan",
        "nationality": "TUR"
      },
      {
        "no": 8,
        "name": "Dean Liço",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 650000,
        "fictionalName": "Poyraz Güneş",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Muhammed Gümüşkaya",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 600000,
        "fictionalName": "Rıza Sarı",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Emirhan Ayhan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 400000,
        "fictionalName": "Necati Doğan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Enes Çinemre",
        "pos": "CAM",
        "age": 19,
        "valueEUR": 175000,
        "fictionalName": "Sinan Doğan",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Emirhan Acar",
        "pos": "CM",
        "age": 21,
        "valueEUR": 700000,
        "fictionalName": "Gökhan Koç",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Eray Özbek",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 200000,
        "fictionalName": "Ferhat Kılıç",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Kerem Dönertaş",
        "pos": "CM",
        "age": 25,
        "valueEUR": 300000,
        "fictionalName": "Levent Koç",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Atalay Atcı",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Bora Yücel",
        "nationality": "-"
      },
      {
        "no": 92,
        "name": "Remi Mulumba",
        "pos": "CDM",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "Cihan Aydın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Cem Türkmen",
        "pos": "CM",
        "age": 24,
        "valueEUR": 200000,
        "fictionalName": "Mert Tekin",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Harun Genç",
        "pos": "RW",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "Volkan Doğan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Gianni Bruno",
        "pos": "ST",
        "age": 35,
        "valueEUR": 200000,
        "fictionalName": "Volkan Çelik",
        "nationality": "BEL"
      },
      {
        "no": 11,
        "name": "Tosin Kehinde",
        "pos": "LW",
        "age": 28,
        "valueEUR": 700000,
        "fictionalName": "Berk Kılıç",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Dame Seck",
        "pos": "ST",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Necati Kurt",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Amidou Badji",
        "pos": "LW",
        "age": 20,
        "valueEUR": 1600000,
        "fictionalName": "Doruk Şahin",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Yalın Dilek",
        "pos": "ST",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "Koray Doğan",
        "nationality": "-"
      }
    ]
  },
  "tr1_van": {
    "name": "Vanspor FK",
    "coach": "Mustafa Gürsel",
    "stadium": "Spor Toto Akhisar Stadyumu (12139)",
    "stadiumCapacityParsed": 12139,
    "totalValueEUR": 9450000,
    "players": [
      {
        "no": 1,
        "name": "Alperen Uysal",
        "pos": "GK",
        "age": 32,
        "valueEUR": 200000,
        "fictionalName": "Bora Demir",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Abdulsamed Damlu",
        "pos": "GK",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "Alper Bulut",
        "nationality": "TUR"
      },
      {
        "no": 33,
        "name": "Çınar Tuna Benzer",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Volkan Bulut",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Muhammet Elyesa Çakmak",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Necati Arslan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Kadir Seven",
        "pos": "CB",
        "age": 23,
        "valueEUR": 400000,
        "fictionalName": "İlker Kurt",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Şahan Aslan",
        "pos": "CB",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Aras Şahin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Sinan Osmanoğlu",
        "pos": "CB",
        "age": 36,
        "valueEUR": 50000,
        "fictionalName": "Yaman Şahin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mehmet Manış",
        "pos": "RB",
        "age": 25,
        "valueEUR": 600000,
        "fictionalName": "Volkan Güler",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Naby Oularé",
        "pos": "CB",
        "age": 24,
        "valueEUR": 750000,
        "fictionalName": "Poyraz Özdemir",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Emre Aytun",
        "pos": "LB",
        "age": 26,
        "valueEUR": 175000,
        "fictionalName": "Mert Başar",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Batuhan İşçiler",
        "pos": "LB",
        "age": 31,
        "valueEUR": 150000,
        "fictionalName": "Cihan Bulut",
        "nationality": "TUR"
      },
      {
        "no": 53,
        "name": "Güvenç Usta",
        "pos": "LB",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "İlker Sarı",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Faruk Can Genç",
        "pos": "LB",
        "age": 26,
        "valueEUR": 200000,
        "fictionalName": "Volkan Koç",
        "nationality": "TUR"
      },
      {
        "no": 65,
        "name": "Medeni Bingöl",
        "pos": "RB",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "İsmail Aydın",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Celal Hanalp",
        "pos": "RB",
        "age": 30,
        "valueEUR": 200000,
        "fictionalName": "İlker Candan",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Engin Taş",
        "pos": "CB",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "Furkan Turan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Anıl Yıldırım",
        "pos": "CAM",
        "age": 19,
        "valueEUR": 75000,
        "fictionalName": "Alper Başar",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Jesse Khan",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 200000,
        "fictionalName": "Ufuk Sönmez",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ozan Kökcü",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 400000,
        "fictionalName": "Aras Bulut",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Hikmet Çiftçi",
        "pos": "CM",
        "age": 28,
        "valueEUR": 500000,
        "fictionalName": "Gökhan Aydın",
        "nationality": "TUR"
      },
      {
        "no": 27,
        "name": "Jurgen Bardhi",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 600000,
        "fictionalName": "Furkan Turan",
        "nationality": "ALB"
      },
      {
        "no": 41,
        "name": "Mehmet Özcan",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 600000,
        "fictionalName": "Doruk Uslu",
        "nationality": "TUR"
      },
      {
        "no": 57,
        "name": "Abdulsamet Kayman",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Berk Aksoy",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Özkan Yiğiter",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 500000,
        "fictionalName": "Necati Uslu",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Soran Tümen",
        "pos": "CM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Furkan Ergin",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ilias Alhaft",
        "pos": "RW",
        "age": 29,
        "valueEUR": 450000,
        "fictionalName": "Deniz Sönmez",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Alvaro de Oliveira",
        "pos": "ST",
        "age": 25,
        "valueEUR": 1000000,
        "fictionalName": "Doruk Taş",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Tenton Yenne",
        "pos": "LW",
        "age": 26,
        "valueEUR": 600000,
        "fictionalName": "Necati Güneş",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "İlkan Sever",
        "pos": "ST",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "Bora Sönmez",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Furkan Özhan",
        "pos": "LW",
        "age": 26,
        "valueEUR": 350000,
        "fictionalName": "Doruk Turan",
        "nationality": "TUR"
      },
      {
        "no": 30,
        "name": "Richairo Zivkovic",
        "pos": "ST",
        "age": 30,
        "valueEUR": 600000,
        "fictionalName": "Orhan Candan",
        "nationality": "-"
      },
      {
        "no": 46,
        "name": "Mehmet Can Davarcıoğlu",
        "pos": "ST",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Mert Polat",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Boran Yağızer",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Cem Polat",
        "nationality": "-"
      }
    ]
  },
  "tr1_pen": {
    "name": "Pendikspor",
    "coach": "Murat Şahin",
    "stadium": "Pendik Stadı (4105)",
    "stadiumCapacityParsed": 4105,
    "totalValueEUR": 8950000,
    "players": [
      {
        "no": 30,
        "name": "Emre Koyuncu",
        "pos": "GK",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Ferhat Öztürk",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Hüseyin İşlek",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Poyraz Kaya",
        "nationality": "-"
      },
      {
        "no": 78,
        "name": "Emir Dadük",
        "pos": "GK",
        "age": 18,
        "valueEUR": 225000,
        "fictionalName": "Bora Doğan",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Utku Yuvakuran",
        "pos": "GK",
        "age": 29,
        "valueEUR": 250000,
        "fictionalName": "İsmail Candan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Taha Emre İnce",
        "pos": "CB",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Bora Kılıç",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ahmet Özkaya",
        "pos": "CB",
        "age": 22,
        "valueEUR": 300000,
        "fictionalName": "Levent Çelik",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Berkay Sülüngöz",
        "pos": "CB",
        "age": 30,
        "valueEUR": 250000,
        "fictionalName": "Emir Karaca",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Vinko Soldo",
        "pos": "CB",
        "age": 28,
        "valueEUR": 700000,
        "fictionalName": "Berk Candan",
        "nationality": "CRO"
      },
      {
        "no": 17,
        "name": "Samuel Abifade",
        "pos": "LB",
        "age": 27,
        "valueEUR": 275000,
        "fictionalName": "Furkan Işık",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Kerem Kalafat",
        "pos": "RB",
        "age": 25,
        "valueEUR": 500000,
        "fictionalName": "Koray Güneş",
        "nationality": "TUR"
      },
      {
        "no": 23,
        "name": "Erdem Gökçe",
        "pos": "RB",
        "age": 23,
        "valueEUR": 350000,
        "fictionalName": "Poyraz Öztürk",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Favour Fomujang",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Güven Çelik",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Furkan Doğan",
        "pos": "LB",
        "age": 24,
        "valueEUR": 500000,
        "fictionalName": "Deniz Öztürk",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kayra Karakullukçu",
        "pos": "CB",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "Kaan Bulut",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Hakan Yeşil",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 600000,
        "fictionalName": "İlker Aydın",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Yekta Sönmez",
        "pos": "CM",
        "age": 25,
        "valueEUR": 300000,
        "fictionalName": "Volkan Aydın",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Safa Yıldırım",
        "pos": "CM",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "Zafer Demir",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ismaila Manga",
        "pos": "CAM",
        "age": 19,
        "valueEUR": 300000,
        "fictionalName": "Aras Turan",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Efehan Pekdemir",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 350000,
        "fictionalName": "Kaan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Mesut Özdemir",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 125000,
        "fictionalName": "Deniz Yücel",
        "nationality": "TUR"
      },
      {
        "no": 60,
        "name": "Bekir Karadeniz",
        "pos": "CM",
        "age": 27,
        "valueEUR": 650000,
        "fictionalName": "Cem Kurt",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Adnan Uğur",
        "pos": "CM",
        "age": 25,
        "valueEUR": 250000,
        "fictionalName": "Yaman Çelik",
        "nationality": "TUR"
      },
      {
        "no": 93,
        "name": "Burak Gültekin",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Doruk Öztürk",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Açıkgöz",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "İsmail Doğan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ömer Neşat Çakıroğlu",
        "pos": "CM",
        "age": 15,
        "valueEUR": null,
        "fictionalName": "Levent Polat",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Emrah Başsan",
        "pos": "RW",
        "age": 34,
        "valueEUR": 100000,
        "fictionalName": "İlker Polat",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Jonson Clarke-Harris",
        "pos": "ST",
        "age": 32,
        "valueEUR": 500000,
        "fictionalName": "Volkan Koç",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Görkem Bitin",
        "pos": "ST",
        "age": 28,
        "valueEUR": 200000,
        "fictionalName": "Volkan Aydın",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Ahmet Karademir",
        "pos": "LW",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "Rıza Güler",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Baran Demiroğlu",
        "pos": "LW",
        "age": 21,
        "valueEUR": 175000,
        "fictionalName": "Tarik Şahin",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Thuram",
        "pos": "ST",
        "age": 35,
        "valueEUR": 100000,
        "fictionalName": "Cem Aksoy",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Mirko Susak",
        "pos": "LW",
        "age": 22,
        "valueEUR": 500000,
        "fictionalName": "Tarik Bulut",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Onuralp Çakıroğlu",
        "pos": "RW",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "Orhan Turan",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "Oğulcan Aşıkcı",
        "pos": "ST",
        "age": 17,
        "valueEUR": 25000,
        "fictionalName": "Tarik Demir",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Damir Hrelja",
        "pos": "RW",
        "age": 25,
        "valueEUR": 600000,
        "fictionalName": "Gökhan Aydın",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Muhammed Kiprit",
        "pos": "LW",
        "age": 27,
        "valueEUR": 500000,
        "fictionalName": "Mert Aksoy",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Bora Özdemir",
        "pos": "LW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ufuk Aydın",
        "nationality": "-"
      }
    ]
  },
  "tr1_ist": {
    "name": "İstanbulspor",
    "coach": "Özer Hurmacı",
    "stadium": "Necmi Kadıoğlu Stadyumu",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 9300000,
    "players": [
      {
        "no": 1,
        "name": "İsa Doğan",
        "pos": "GK",
        "age": 26,
        "valueEUR": 400000,
        "fictionalName": "İ. Doğan",
        "nationality": "TUR"
      },
      {
        "no": 28,
        "name": "Alp Tutar",
        "pos": "GK",
        "age": 29,
        "valueEUR": 225000,
        "fictionalName": "Berk Demir",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Mücahit Serbest",
        "pos": "GK",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "Halil Özdemir",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Demeaco Duhaney",
        "pos": "RB",
        "age": 28,
        "valueEUR": 300000,
        "fictionalName": "Cem Ergin",
        "nationality": "ENG"
      },
      {
        "no": 3,
        "name": "Yusuf Özer",
        "pos": "LB",
        "age": 24,
        "valueEUR": 450000,
        "fictionalName": "Necati Özdemir",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Duran Şahin",
        "pos": "CB",
        "age": 21,
        "valueEUR": 550000,
        "fictionalName": "Poyraz Candan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Michael Ologo",
        "pos": "CB",
        "age": 23,
        "valueEUR": 250000,
        "fictionalName": "Emir Özdemir",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Fatih Tultak",
        "pos": "CB",
        "age": 25,
        "valueEUR": 450000,
        "fictionalName": "Furkan Aydın",
        "nationality": "TUR"
      },
      {
        "no": 18,
        "name": "Turan Deniz Tuncer",
        "pos": "LB",
        "age": 19,
        "valueEUR": 250000,
        "fictionalName": "Sinan Karaca",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Özcan Şahan",
        "pos": "RB",
        "age": 27,
        "valueEUR": 350000,
        "fictionalName": "Ö. Şahiner",
        "nationality": "TUR"
      },
      {
        "no": 25,
        "name": "Batuhan Yavuz",
        "pos": "RB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Emir Güler",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Umut İslamoğlu",
        "pos": "CB",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Emir Demir",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Muhlis Dağaşan",
        "pos": "CB",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "Bora Şahin",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Emrecan Uzunhan",
        "pos": "CB",
        "age": 25,
        "valueEUR": 450000,
        "fictionalName": "Koray Işık",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "İzzet Erdal",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Berk Polat",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yakuphan Sarıalioğlu",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Sinan Özdemir",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "İsa Dayaklı",
        "pos": "CM",
        "age": 24,
        "valueEUR": 300000,
        "fictionalName": "Furkan Kılıç",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Vefa Temel",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 350000,
        "fictionalName": "Cem Ergin",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ilian Iliev",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 550000,
        "fictionalName": "Cem Karaca",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Kubilay Sönmez",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "Ferhat Eken",
        "nationality": "TUR"
      },
      {
        "no": 15,
        "name": "Elvin Mendy",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 300000,
        "fictionalName": "Sinan Kılıç",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Saviour Kagbetor",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Sinan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Dijlan Aydın",
        "pos": "CM",
        "age": 26,
        "valueEUR": 350000,
        "fictionalName": "İlker Turan",
        "nationality": "TUR"
      },
      {
        "no": 44,
        "name": "Erdem Seçgin",
        "pos": "CAM",
        "age": 26,
        "valueEUR": 325000,
        "fictionalName": "İsmail Çelik",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Ömer Faruk Duymaz",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 600000,
        "fictionalName": "Poyraz Karaca",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Enver Sarıalioğlu",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Emir Güler",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Can Özer",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Volkan Kaya",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yorro Savage",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Efe Özdemir",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Phellipe",
        "pos": "LW",
        "age": 22,
        "valueEUR": 400000,
        "fictionalName": "Levent Doğan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mustafa Sol",
        "pos": "ST",
        "age": 24,
        "valueEUR": 300000,
        "fictionalName": "Orhan Sarı",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Berk Ali Nizam",
        "pos": "LW",
        "age": 26,
        "valueEUR": 75000,
        "fictionalName": "Kaan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Essap Njie",
        "pos": "RW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Rıza Arslan",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Mamadou Fall",
        "pos": "RW",
        "age": 34,
        "valueEUR": 275000,
        "fictionalName": "Volkan Şahin",
        "nationality": "SEN"
      },
      {
        "no": 30,
        "name": "Alieu Cham",
        "pos": "LW",
        "age": 20,
        "valueEUR": 600000,
        "fictionalName": "Emir Kılıç",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Ertuğrul Sandıkcı",
        "pos": "ST",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Poyraz Bulut",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Mario Krstovski",
        "pos": "ST",
        "age": 28,
        "valueEUR": 250000,
        "fictionalName": "Deniz Işık",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Ali Akman",
        "pos": "ST",
        "age": 24,
        "valueEUR": 300000,
        "fictionalName": "Cem Karaca",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Soner Salih Yavuz",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Necati Başar",
        "nationality": "-"
      }
    ]
  },
  "tr1_siv": {
    "name": "Sivasspor",
    "coach": "Ziya Erdal",
    "stadium": "Yeni 4 Eylül Stadyumu",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 7500000,
    "players": [
      {
        "no": 1,
        "name": "Göktuğ Bakırbaş",
        "pos": "GK",
        "age": 30,
        "valueEUR": 350000,
        "fictionalName": "İsmail Eken",
        "nationality": "TUR"
      },
      {
        "no": 16,
        "name": "Arda Erdursun",
        "pos": "GK",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "Sinan Doğan",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Ali Şaşal Vural",
        "pos": "GK",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "Levent Çelik",
        "nationality": "TUR"
      },
      {
        "no": 53,
        "name": "Yiğit Baynazoğlu",
        "pos": "GK",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "Sinan Çelik",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Aaron Appindangoyé",
        "pos": "CB",
        "age": 33,
        "valueEUR": 400000,
        "fictionalName": "Furkan Bulut",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mert Çelik",
        "pos": "CB",
        "age": 26,
        "valueEUR": 450000,
        "fictionalName": "İsmail Yücel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Murat Paluli",
        "pos": "RB",
        "age": 32,
        "valueEUR": 350000,
        "fictionalName": "Koray Koç",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Okan Erdoğan",
        "pos": "CB",
        "age": 28,
        "valueEUR": 600000,
        "fictionalName": "Ferhat Yücel",
        "nationality": "TUR"
      },
      {
        "no": 25,
        "name": "Süleyman Özdamar",
        "pos": "CB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "Halil Arslan",
        "nationality": "TUR"
      },
      {
        "no": 26,
        "name": "Mehmet Feyzi Yıldırım",
        "pos": "RB",
        "age": 30,
        "valueEUR": 150000,
        "fictionalName": "Sinan Koç",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Turan Tuzlacık",
        "pos": "CB",
        "age": 25,
        "valueEUR": 75000,
        "fictionalName": "Tarik Aydın",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Uğur Çiftçi",
        "pos": "LB",
        "age": 34,
        "valueEUR": 200000,
        "fictionalName": "Sinan Taş",
        "nationality": "TUR"
      },
      {
        "no": 77,
        "name": "Yusuf Çağlar Kefkir",
        "pos": "CB",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Levent Özdemir",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Mehmet Albayrak",
        "pos": "CB",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "Gökhan Kaya",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Efe Şanlı",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Sinan Aksoy",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Charilaos Charisis",
        "pos": "CM",
        "age": 31,
        "valueEUR": 500000,
        "fictionalName": "Koray Karaca",
        "nationality": "GRE"
      },
      {
        "no": 20,
        "name": "Musah Mohammed",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 900000,
        "fictionalName": "Güven Güler",
        "nationality": "GHA"
      },
      {
        "no": 23,
        "name": "Yusuf Cihat Çelik",
        "pos": "CM",
        "age": 30,
        "valueEUR": 400000,
        "fictionalName": "Aras Kılıç",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Kerem Atakan Kesgin",
        "pos": "CM",
        "age": 26,
        "valueEUR": 300000,
        "fictionalName": "Hakan Kurt",
        "nationality": "TUR"
      },
      {
        "no": 66,
        "name": "Oğuzhan Aksoy",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 225000,
        "fictionalName": "İlker Başar",
        "nationality": "-"
      },
      {
        "no": 92,
        "name": "Savaş Ala",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Furkan Yılmaz",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Burak Kapacak",
        "pos": "RW",
        "age": 27,
        "valueEUR": 350000,
        "fictionalName": "Bora Doğan",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Clinton Duodu",
        "pos": "RW",
        "age": 21,
        "valueEUR": 350000,
        "fictionalName": "Volkan Sarı",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Emre Gökay",
        "pos": "RW",
        "age": 20,
        "valueEUR": 400000,
        "fictionalName": "Kaan Güneş",
        "nationality": "TUR"
      },
      {
        "no": 27,
        "name": "Valon Ethemi",
        "pos": "LW",
        "age": 29,
        "valueEUR": 800000,
        "fictionalName": "Hakan Kılıç",
        "nationality": "MKD"
      },
      {
        "no": 30,
        "name": "Ebrima Ceesay",
        "pos": "ST",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Alper Koç",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Sinan Kaya",
        "pos": "LW",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Efe Özdemir",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Amilton",
        "pos": "RW",
        "age": 37,
        "valueEUR": 75000,
        "fictionalName": "Poyraz Sönmez",
        "nationality": "BRA"
      },
      {
        "no": 99,
        "name": "Yılmaz Cin",
        "pos": "ST",
        "age": 18,
        "valueEUR": 250000,
        "fictionalName": "Orhan Şahin",
        "nationality": "-"
      }
    ]
  },
  "tr1_bol": {
    "name": "Boluspor",
    "coach": "Mustapha Yatabaré",
    "stadium": "Bolu Atatürk Stadyumu",
    "stadiumCapacityParsed": null,
    "totalValueEUR": 3530000,
    "players": [
      {
        "no": 1,
        "name": "Angelo Tafas",
        "pos": "GK",
        "age": 26,
        "valueEUR": 175000,
        "fictionalName": "Bora Işık",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Orkun Özdemir",
        "pos": "GK",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Koray Güler",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Muhammet Özkan",
        "pos": "GK",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "Alper Uslu",
        "nationality": "-"
      },
      {
        "no": 76,
        "name": "Kaan Alp Dizbay",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Necati Candan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Furkan Metin",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Cihan Güneş",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Kevin Cuesta",
        "pos": "CB",
        "age": 26,
        "valueEUR": 300000,
        "fictionalName": "Tarik Aksoy",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ali Çırak",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Aras Doğan",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Abdulsamet Kırım",
        "pos": "LB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "Bora Ergin",
        "nationality": "TUR"
      },
      {
        "no": 22,
        "name": "Arda Tuğra Saygı",
        "pos": "CB",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Cem Tekin",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Juan Argüello",
        "pos": "RB",
        "age": 26,
        "valueEUR": 225000,
        "fictionalName": "Tarik Kaya",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ali Uğurhan Uğurlu",
        "pos": null,
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Furkan Koç",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Elvin Yunuszade",
        "pos": "CB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Poyraz Bulut",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Bartu Göçmen",
        "pos": "CB",
        "age": 23,
        "valueEUR": 500000,
        "fictionalName": "Furkan Uslu",
        "nationality": "TUR"
      },
      {
        "no": 54,
        "name": "Canberk Özdemir",
        "pos": "LB",
        "age": 30,
        "valueEUR": 75000,
        "fictionalName": "Zafer Kurt",
        "nationality": "-"
      },
      {
        "no": 64,
        "name": "Ahmet Can Özdemir",
        "pos": "CB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "Volkan Uslu",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Yusuf Can Esendemir",
        "pos": "LB",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "Necati Aydın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ensar Bilir",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Güven Kurt",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Can Arda Yılmaz",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 150000,
        "fictionalName": "Aras Karaca",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Tolunay Artuç",
        "pos": "CM",
        "age": 21,
        "valueEUR": 125000,
        "fictionalName": "Efe Şahin",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Burak Topçu",
        "pos": null,
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Sinan Başar",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Hosue Díaz",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 250000,
        "fictionalName": "Cem Koç",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Muhammed Mert",
        "pos": "CM",
        "age": 31,
        "valueEUR": 125000,
        "fictionalName": "Rıza Kurt",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Muhammet Zeki Dursun",
        "pos": "CM",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "Ufuk Taş",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Bertu Alican Özyürek",
        "pos": null,
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Aras Uslu",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Deco",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Mert Güler",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mário Balbúrdia",
        "pos": "CM",
        "age": 28,
        "valueEUR": 550000,
        "fictionalName": "Alper Yılmaz",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Buğra Çağıran",
        "pos": "CM",
        "age": 30,
        "valueEUR": 200000,
        "fictionalName": "Alper Koç",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Arda Işık",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Volkan Yücel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Erdem Can Polat",
        "pos": "LW",
        "age": 24,
        "valueEUR": 50000,
        "fictionalName": "Zafer Taş",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Rodrigo Rivas",
        "pos": "ST",
        "age": 29,
        "valueEUR": 250000,
        "fictionalName": "Efe Polat",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Fernando Escobar",
        "pos": "RW",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "Tarik Kaya",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Furkan Emin Kaçmaz",
        "pos": "LW",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Zafer Özdemir",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Temel Çakmak",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Efe Yalçın",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Alptekin Çaylı",
        "pos": "RW",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "Cihan Uslu",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Deniz Yıldız",
        "pos": "LW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Yaman Kılıç",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Ege Özkayımoğlu",
        "pos": "ST",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "Deniz Arslan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Nurettin Korkmaz",
        "pos": null,
        "age": 24,
        "valueEUR": 125000,
        "fictionalName": "Berk Özdemir",
        "nationality": "-"
      }
    ]
  }
};
