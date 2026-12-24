import { Turkey2026RawPlayer } from './turkey2026JsonData';

export interface TurkeyLower2026RawClub {
  name: string;
  coach: string | null;
  stadium: string | null;
  totalValueEUR: number | null;
  status?: 'WITHDRAWN_RELEGATED' | 'RELEGATED_AMATEUR';
  note?: string | null;
  players: Turkey2026RawPlayer[];
}

/**
 * Source: tff_2lig_beyaz_2026_27_47ecaf64.json (18 clubs, 469 players)
 */
export const TR_2_LIG_BEYAZ_2026_JSON: Record<string, TurkeyLower2026RawClub> = {
  "tr2b_elz": {
    "name": "Elazığspor",
    "coach": "Serdar Bozkurt",
    "stadium": "Elazığ Stadyumu",
    "totalValueEUR": 2030000,
    "players": [
      {
        "no": 77,
        "name": "Furkan Köse",
        "pos": "GK",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "B. Bulut",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Atakan Ordu",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Polat",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Veli Çetin",
        "pos": "CB",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "Ö. Çakır",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Çağlayan Menderes",
        "pos": "CB",
        "age": 27,
        "valueEUR": 75000,
        "fictionalName": "Ç. Menderes",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Feyyaz Belen",
        "pos": "CB",
        "age": 36,
        "valueEUR": 25000,
        "fictionalName": "F. Belen",
        "nationality": "TUR"
      },
      {
        "no": 58,
        "name": "Ali Yeşilyurt",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Z. Şahin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Alp Ada Abay",
        "pos": "LB",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Ş. Doğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Onur Eriş",
        "pos": "LB",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "O. Eriş",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Erhan Kartal",
        "pos": "RB",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "E. Kartal",
        "nationality": "TUR"
      },
      {
        "no": 55,
        "name": "Mustafa Akyıldız",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Toprak",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emir Alagöz",
        "pos": "CDM",
        "age": 34,
        "valueEUR": 75000,
        "fictionalName": "Ü. Ergin",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Hakan Yavuz",
        "pos": "CM",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "R. Uçar",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Ali Altınöz",
        "pos": "CM",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "L. Güneş",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Alperen Pak",
        "pos": "CM",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "F. Varol",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Esat Buğa",
        "pos": "CM",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "A. Güzel",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Muhammed Demirci",
        "pos": "CAM",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "T. Yıldız",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Bünyamin Güler",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Kaya",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yiğit Karakaş",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "İ. Zorlu",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Barış Ekincier",
        "pos": "LW",
        "age": 27,
        "valueEUR": 250000,
        "fictionalName": "B. Ekincier",
        "nationality": "AZE"
      },
      {
        "no": 11,
        "name": "Enes Soy",
        "pos": "LW",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Y. Arslan",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Mert Örnek",
        "pos": "RW",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "S. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Sertaç Çam",
        "pos": "RW",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "M. Bağcı",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Kemal Rüzgar",
        "pos": "ST",
        "age": 31,
        "valueEUR": 300000,
        "fictionalName": "K. Rüzgar",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Serhat Genç",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Bilgin",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Muhammet Berat Sağlam",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Özkan",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Özkan Bal",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ö. Bulut",
        "nationality": "-"
      }
    ]
  },
  "tr2b_mus": {
    "name": "Muşspor",
    "coach": "Fatih Çardak",
    "stadium": "Muş Şehir Stadı",
    "totalValueEUR": 2110000,
    "players": [
      {
        "no": 71,
        "name": "Enes Çetin",
        "pos": "GK",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "G. Arslan",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Yusuf Balcıoğlu",
        "pos": "GK",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "B. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "Oğuzhan Açıl",
        "pos": "CB",
        "age": 26,
        "valueEUR": 125000,
        "fictionalName": "U. Bağcı",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ahmet Tekin",
        "pos": "CB",
        "age": 23,
        "valueEUR": 75000,
        "fictionalName": "Ö. Mutlu",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Erkam Reşmen",
        "pos": "CB",
        "age": 36,
        "valueEUR": 50000,
        "fictionalName": "K. Bilgin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Onur Akdeniz",
        "pos": "CB",
        "age": 29,
        "valueEUR": 50000,
        "fictionalName": "E. Özkan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Muharrem Cizgili",
        "pos": "CB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "Z. Bulut",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ali Dere",
        "pos": "LB",
        "age": 34,
        "valueEUR": 75000,
        "fictionalName": "Ş. Polat",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ferdi Burgaz",
        "pos": "LB",
        "age": 23,
        "valueEUR": 75000,
        "fictionalName": "N. Çakır",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Yusuf Ziya Gümüş",
        "pos": "RB",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "H. Sarı",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "İsa Halidi",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "C. Çolak",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Cumali Bişi",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "Ü. Şahin",
        "nationality": "-"
      },
      {
        "no": 49,
        "name": "Cem Çelik",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "R. Doğan",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Mustafa Emin Taşdemir",
        "pos": "CDM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "L. Taş",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Bilal Budak",
        "pos": "CM",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "F. Ekinci",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Emirhan Karagülle",
        "pos": "CM",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "A. Toprak",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Kubilay Yavuz",
        "pos": "CM",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "T. Ergin",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Ayetullah Korkmazer",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "O. Uçar",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Onur Toprak",
        "pos": "LW",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "İ. Güneş",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Malik Karaahmet",
        "pos": "ST",
        "age": 26,
        "valueEUR": 175000,
        "fictionalName": "D. Varol",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Seçim Can Koç",
        "pos": "ST",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "Y. Güzel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ersel Aslıyüksek",
        "pos": "ST",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "S. Yıldız",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Hamza Kılıç",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "M. Kaya",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Hamid Solak",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "G. Zorlu",
        "nationality": "-"
      }
    ]
  },
  "tr2b_geb": {
    "name": "Güzide Gebzespor",
    "coach": "Besim Durmuş",
    "stadium": "Gebze Alaettin Kurt Stadı",
    "totalValueEUR": 2100000,
    "players": [
      {
        "no": 26,
        "name": "Übeyd Adıyaman",
        "pos": "GK",
        "age": 29,
        "valueEUR": 75000,
        "fictionalName": "A. Bulut",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Furkan Taş",
        "pos": "GK",
        "age": 29,
        "valueEUR": 50000,
        "fictionalName": "T. Polat",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Kerem Türkmen",
        "pos": "GK",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "O. Çakır",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Adem Doğan",
        "pos": "CB",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "İ. Sarı",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Haşim Sarman",
        "pos": "CB",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "D. Çolak",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Sırat Yeşilördek",
        "pos": "CB",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "Y. Şahin",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Aytuğ Kömeç",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Doğan",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Batuhan Üzgül",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Taş",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Hakan Özkan",
        "pos": "LB",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "G. Ekinci",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Mustafa Erkasap",
        "pos": "LB",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "B. Toprak",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Abdurrahman Üresin",
        "pos": "RB",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "U. Ergin",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Berkan Aksoy",
        "pos": "RB",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "Ö. Uçar",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Hüseyin Seyhan",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 75000,
        "fictionalName": "K. Güneş",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Alperen Kanber",
        "pos": "CDM",
        "age": 15,
        "valueEUR": null,
        "fictionalName": "E. Varol",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emre Keskin",
        "pos": "CM",
        "age": 26,
        "valueEUR": 150000,
        "fictionalName": "Z. Güzel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mertcan Aktaş",
        "pos": "CM",
        "age": 32,
        "valueEUR": 50000,
        "fictionalName": "Ş. Yıldız",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Halil Çiçek",
        "pos": "CM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "N. Kaya",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Tolgahan Alan",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "H. Zorlu",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Berkay Aydoğmuş",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "C. Kılıç",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Mutlu Güler",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "Ü. Arslan",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Furkan Çelik",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "R. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Tolunay Yurtseven",
        "pos": "LW",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "L. Bağcı",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Burak Akyüz",
        "pos": "LW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "F. Mutlu",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Süleyman Güneş",
        "pos": "RW",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "A. Bilgin",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Batuhan Altıntaş",
        "pos": "ST",
        "age": 30,
        "valueEUR": 150000,
        "fictionalName": "T. Özkan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Enes Kuşçu",
        "pos": "ST",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "O. Bulut",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Mert Aktaş",
        "pos": "ST",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "İ. Polat",
        "nationality": "-"
      }
    ]
  },
  "tr2b_urf": {
    "name": "Şanlıurfaspor",
    "coach": "Ahmet Yıldırım",
    "stadium": "11 Nisan Stadyumu",
    "totalValueEUR": 2080000,
    "players": [
      {
        "no": 20,
        "name": "Abdulkadir Sünger",
        "pos": "GK",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "A. Süzen",
        "nationality": "TUR"
      },
      {
        "no": 1,
        "name": "Ahmet Güneş",
        "pos": "GK",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Ş. Yalçın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Aydın Bağ",
        "pos": "GK",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "N. Işık",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Baran Demir",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Umut Mert Toy",
        "pos": "CB",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "C. Keskin",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "İbrahim Sürgülü",
        "pos": "CB",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "Ü. Aksoy",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Hasan Hatipoğlu",
        "pos": "CB",
        "age": 37,
        "valueEUR": 50000,
        "fictionalName": "R. Koç",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Metehan Ataşsalar",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Aydın",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "İlker Günaslan",
        "pos": "LB",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "F. Kurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Aslan Gök",
        "pos": "LB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "A. Bayram",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Alper Tursun",
        "pos": "RB",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "T. Önal",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Fatih Ekinci",
        "pos": "RB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "O. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Sedat Dursun",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "İ. Öztürk",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Muhammed Gönülaçar",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "M. Kayode",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Mahmut Küçük",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "Y. Sağlam",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Ferhan Evren",
        "pos": "CM",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "S. Çetin",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Özgür Sert",
        "pos": "CM",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "M. Sezer",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Cebrail İrtürk",
        "pos": "CM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "G. Demir",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Yiğitali Bayrak",
        "pos": "CM",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "B. Şen",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Çekdar Orhan",
        "pos": "CAM",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "U. Duman",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Özcan Aydın",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "Ö. Tekin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Ahmet Karademir",
        "pos": "LW",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "K. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Tahsin Bülbül",
        "pos": "LW",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "E. Turan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ali Aydemir",
        "pos": "LW",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Z. Eser",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Oğuzhan Doğan",
        "pos": "LW",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "Ş. Ünal",
        "nationality": "-"
      },
      {
        "no": 75,
        "name": "Eyüp Özel",
        "pos": "RW",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "N. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Sinan Kurumuş",
        "pos": "ST",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "H. Yalçın",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Hüsamettin Yener",
        "pos": "ST",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "C. Işık",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Burak Işık",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Ü. Yılmaz",
        "nationality": "-"
      }
    ]
  },
  "tr2b_ali": {
    "name": "Aliağa FK",
    "coach": "Namet Ateş",
    "stadium": "Aliağa Atatürk Stadı",
    "totalValueEUR": 2020000,
    "players": [
      {
        "no": 12,
        "name": "Saim Sarp Bodur",
        "pos": "GK",
        "age": 18,
        "valueEUR": 150000,
        "fictionalName": "K. Güzel",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Halil Yeral",
        "pos": "GK",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "E. Yıldız",
        "nationality": "-"
      },
      {
        "no": 36,
        "name": "Samet Karabatak",
        "pos": "GK",
        "age": 25,
        "valueEUR": 25000,
        "fictionalName": "Z. Kaya",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Sergen Piçinciol",
        "pos": "CB",
        "age": 31,
        "valueEUR": 150000,
        "fictionalName": "Ş. Zorlu",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Birkan Yılmaz",
        "pos": "CB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "N. Kılıç",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Necati Özdemir",
        "pos": "CB",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "H. Arslan",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Caner Cavlan",
        "pos": "LB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "C. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Adnan Aktaş",
        "pos": "LB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "Ü. Bağcı",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Yusuf Gümüş",
        "pos": "RB",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "R. Mutlu",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Hamza Gür",
        "pos": "RB",
        "age": 32,
        "valueEUR": 75000,
        "fictionalName": "L. Bilgin",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Harun Kaya",
        "pos": "RB",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "F. Özkan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Eren Tunalı",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Eser",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Muammer Sarıkaya",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 300000,
        "fictionalName": "Y. Ünal",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Batuhan Artarslan",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "S. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Furkan Yöntem",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "M. Yalçın",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Okan Derici",
        "pos": "CM",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "G. Işık",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Furkan Malak",
        "pos": "CM",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "B. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ahmet Arslan",
        "pos": "CAM",
        "age": 32,
        "valueEUR": 250000,
        "fictionalName": "U. Keskin",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Yiğit Bayındır",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Aksoy",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Altar Hidayetoğlu",
        "pos": "LW",
        "age": 25,
        "valueEUR": 75000,
        "fictionalName": "K. Koç",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Berkay Topdemir",
        "pos": "LW",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "E. Aydın",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Sercan Demirkıran",
        "pos": "LW",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Z. Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Selim Ilgaz",
        "pos": "RW",
        "age": 31,
        "valueEUR": 10000,
        "fictionalName": "Ş. Bayram",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Emrehan Gedikli",
        "pos": "ST",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "N. Önal",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Tahir Babaoğlu",
        "pos": "ST",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "H. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mustafa Yıldırım",
        "pos": "ST",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "C. Öztürk",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mehmet Uysal",
        "pos": "ST",
        "age": 27,
        "valueEUR": 10000,
        "fictionalName": "Ü. Caner",
        "nationality": "-"
      }
    ]
  },
  "tr2b_kaf": {
    "name": "İnegöl Kafkasspor",
    "coach": "Çağdaş Uzun",
    "stadium": "İnegöl İlçe Stadyumu",
    "totalValueEUR": 665000,
    "players": [
      {
        "no": 23,
        "name": "Anıl Demir",
        "pos": "GK",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "İ. Sağlam",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Mustafa Güngör",
        "pos": "GK",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "D. Çetin",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Kerem Paykoç",
        "pos": "CB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Y. Sezer",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "Murat Türk",
        "pos": "CB",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "S. Demir",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Furkan Bacaklı",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Şen",
        "nationality": "-"
      },
      {
        "no": 75,
        "name": "Muhammed Arda Karataş",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "G. Duman",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Poyraz Gelen",
        "pos": "LB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "B. Tekin",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Abdullah Tazgel",
        "pos": "LB",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "U. Erdoğan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammet Eren Kamış",
        "pos": "LB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Turan",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Onur Takır",
        "pos": "RB",
        "age": 26,
        "valueEUR": 75000,
        "fictionalName": "K. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ertuğrul Şenlikoğlu",
        "pos": "RB",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "E. Ünal",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Hasan Bekil",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "Z. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Taşkın Çalış",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 10000,
        "fictionalName": "Ü. Bulut",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Caner Cengiz",
        "pos": "CM",
        "age": 26,
        "valueEUR": 75000,
        "fictionalName": "R. Polat",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mansur Aykut Demirci",
        "pos": "CM",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "L. Çakır",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Serdar Güncü",
        "pos": "CM",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "F. Sarı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ömer Talha Yılmaz",
        "pos": "CM",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "A. Çolak",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berkay Caymaz",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "T. Şahin",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Yahya Yusuf Kaya",
        "pos": "CAM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "O. Doğan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ahmet Sun",
        "pos": "LW",
        "age": 28,
        "valueEUR": 25000,
        "fictionalName": "İ. Taş",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Doğukan İnci",
        "pos": "LW",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "D. Ekinci",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Onur Toroman",
        "pos": "RW",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Y. Toprak",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Batuhan Doğrukıran",
        "pos": "ST",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "S. Ergin",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Kutay Kurt",
        "pos": "ST",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "M. Uçar",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Adnan Gülen",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "D. Caner",
        "nationality": "-"
      }
    ]
  },
  "tr2b_cor": {
    "name": "Çorluspor 1947",
    "coach": "Cihan Erdil",
    "stadium": "General Basri Saran Stadı",
    "totalValueEUR": 1590000,
    "players": [
      {
        "no": 1,
        "name": "Ahmet Pekgöz",
        "pos": "GK",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "U. Çakır",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Hüseyin Koç",
        "pos": "GK",
        "age": 28,
        "valueEUR": 75000,
        "fictionalName": "Ö. Sarı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Anıl Hekimoğulları",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "K. Çolak",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Recep Yemişci",
        "pos": "CB",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "E. Şahin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Alpay Koldaş",
        "pos": "CB",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "Z. Doğan",
        "nationality": "-"
      },
      {
        "no": 68,
        "name": "Sinan Baki Usluer",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ş. Taş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ömer Aydemir",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "N. Ekinci",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Ali Eren İyican",
        "pos": "LB",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "H. Toprak",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Muharrem Doğan",
        "pos": "LB",
        "age": 34,
        "valueEUR": 10000,
        "fictionalName": "C. Ergin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Batuhan Ekinci",
        "pos": "RB",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "Ü. Uçar",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Asım Efe Işık",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Güneş",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Oğuzhan Yıldırım",
        "pos": "CDM",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "L. Varol",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Efe Geçim",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "F. Güzel",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Recai Efe Kaygusuz",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "A. Yıldız",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Barış Zeren",
        "pos": "CM",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "T. Kaya",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Furkan Özyapı",
        "pos": "CM",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "O. Zorlu",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Buğra Çağlıyan",
        "pos": "CM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "İ. Kılıç",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mahsun Çapkan",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "D. Arslan",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ali Han Tunçer",
        "pos": "LW",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Y. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Yusuf Kaplan",
        "pos": "RW",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "S. Bağcı",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Yılmaz Ceylan",
        "pos": "RW",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "M. Mutlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Volkan Uluğ",
        "pos": "RW",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "G. Bilgin",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Esat Yiğit Alkurt",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Özkan",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Muhammet Beşir",
        "pos": "ST",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "U. Bulut",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Adnan Karahisar",
        "pos": "ST",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Ö. Polat",
        "nationality": "-"
      }
    ]
  },
  "tr2b_seb": {
    "name": "Sebat Gençlikspor",
    "coach": "Turgay Karslı",
    "stadium": "Ortahisar Yavuz Selim Stadı",
    "totalValueEUR": 1390000,
    "players": [
      {
        "no": 43,
        "name": "Ahmet Daş",
        "pos": "GK",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "H. Sağlam",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Efe Eren Sancak",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Çetin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Erman Ayvaz",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Sezer",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mete Yıldız",
        "pos": "CB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "R. Demir",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Burak Yamaç",
        "pos": "CB",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "L. Şen",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Halit Emre Acun",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Duman",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Rahmi Kaya",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Tekin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Rıdvan Dönmez",
        "pos": "LB",
        "age": 23,
        "valueEUR": 125000,
        "fictionalName": "T. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Eren Karaağaç",
        "pos": "LB",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "O. Turan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Umut Uzun",
        "pos": "RB",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "İ. Eser",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Furkan Şan",
        "pos": "RB",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "D. Ünal",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Burak Asan",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "Y. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Cemal Kızılateş",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "S. Yalçın",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Bulut Uysal",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "M. Işık",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Talha Özcan",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 10000,
        "fictionalName": "G. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Mert Önal",
        "pos": "CM",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "B. Keskin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ekrem Terzi",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "U. Aksoy",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Eren Altıntaş",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "Ö. Koç",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Veysel Sönmezsoy",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "K. Aydın",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Thierry Karadeniz",
        "pos": "LW",
        "age": 18,
        "valueEUR": 200000,
        "fictionalName": "E. Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Arda Tuzcu",
        "pos": "LW",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "Z. Bayram",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Yasin Dülger",
        "pos": "RW",
        "age": 31,
        "valueEUR": 25000,
        "fictionalName": "Ş. Önal",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "İlker Karakaş",
        "pos": "ST",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "N. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Harun Özcan",
        "pos": "ST",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "H. Öztürk",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Güneş Güventürk",
        "pos": "ST",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "C. Caner",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Harun Erdem Üçüncü",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Sağlam",
        "nationality": "-"
      }
    ]
  },
  "tr2b_erb": {
    "name": "Erbaaspor",
    "coach": "Özgür Ergün",
    "stadium": "Erbaa İlçe Stadı",
    "totalValueEUR": 930000,
    "players": [
      {
        "no": 1,
        "name": "Alp Arda",
        "pos": "GK",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "N. Kurt",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Abdullah Yılmaz",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "H. Bayram",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Oğuzhan Dertli",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "C. Önal",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ramazan Kallıoğlu",
        "pos": "CB",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "Ü. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ömer Alp Gülay",
        "pos": "CB",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "R. Öztürk",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "İbrahim Konuksever",
        "pos": "CB",
        "age": 36,
        "valueEUR": 10000,
        "fictionalName": "L. Caner",
        "nationality": "-"
      },
      {
        "no": 57,
        "name": "Melih Altıkulaç",
        "pos": "LB",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "F. Sağlam",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Enes Demiroğlu",
        "pos": "LB",
        "age": 31,
        "valueEUR": 25000,
        "fictionalName": "A. Çetin",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Hüseyin Soymaz",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Sezer",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Serhat Mutlu",
        "pos": "RB",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "O. Demir",
        "nationality": "-"
      },
      {
        "no": 68,
        "name": "Tolga Köksal",
        "pos": "RB",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "İ. Şen",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Muhammed Ali Doğan",
        "pos": "CDM",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "D. Duman",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Yunus Emre Aydemir",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 10000,
        "fictionalName": "Y. Tekin",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Ali Emre Keklikçi",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Cemal Şener",
        "pos": "CM",
        "age": 29,
        "valueEUR": 75000,
        "fictionalName": "M. Turan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Eslem Öztürk",
        "pos": "CM",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "G. Eser",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Dağhan Erdoğan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "B. Ünal",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Emre Turan",
        "pos": "CM",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "U. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Ömer Önder",
        "pos": "CM",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "Ö. Yalçın",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Ertuğrul Yıldırım",
        "pos": "CM",
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "K. Işık",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Adar Aygür",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "E. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Oğuz Han Aynaoğlu",
        "pos": "LW",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Z. Keskin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Yunus Azrak",
        "pos": "RW",
        "age": 18,
        "valueEUR": 150000,
        "fictionalName": "Ş. Aksoy",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Oktay Balcı",
        "pos": "ST",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "N. Koç",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yasin Kargı",
        "pos": "ST",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "H. Aydın",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Tugay Keleş",
        "pos": "ST",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "C. Kurt",
        "nationality": "-"
      }
    ]
  },
  "tr2b_ank": {
    "name": "Ankaraspor",
    "coach": "Ufuk Uysal",
    "stadium": "Sincan 15 Temmuz Milli Birlik Stadı",
    "totalValueEUR": 1200000,
    "players": [
      {
        "no": 99,
        "name": "Adal Beran Bülbül",
        "pos": "GK",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "Ş. Işık",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Muhammet Can Tuncer",
        "pos": "GK",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "N. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Emirhan Küçüksolak",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Keskin",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Ömer Faruk Yılmaz",
        "pos": "CB",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "C. Aksoy",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Oğuzhan Çapar",
        "pos": "CB",
        "age": 30,
        "valueEUR": 50000,
        "fictionalName": "Ü. Koç",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Ömer Alper Tatlısu",
        "pos": "CB",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "R. Aydın",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Enes Subaşı",
        "pos": "CB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "L. Kurt",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Batuhan Adıgüzel",
        "pos": "LB",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "F. Bayram",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Onur Atasayar",
        "pos": "LB",
        "age": 31,
        "valueEUR": 25000,
        "fictionalName": "A. Önal",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Alaaddin Okumuş",
        "pos": "RB",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "T. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Berkant Gündem",
        "pos": "RB",
        "age": 23,
        "valueEUR": 75000,
        "fictionalName": "O. Öztürk",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Berkay Akbaş",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "İ. Caner",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Selman Enes Canlı",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "D. Sağlam",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Samet Emre Gündüz",
        "pos": "CM",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "Y. Çetin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Doğukan Efe",
        "pos": "CM",
        "age": 25,
        "valueEUR": 75000,
        "fictionalName": "S. Sezer",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Halil Esen",
        "pos": "CM",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "M. Demir",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Emre Can Örme",
        "pos": "CM",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "G. Şen",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Serdarcan Eralp",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "B. Duman",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Emre Kaya",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "U. Tekin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Erdem Onur Beytaş",
        "pos": "LW",
        "age": 28,
        "valueEUR": 25000,
        "fictionalName": "Ö. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ramazan Eren Demir",
        "pos": "LW",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "K. Turan",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Batuhan Kırdaroğlu",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "E. Eser",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Muhammed Ertürk",
        "pos": "RW",
        "age": 32,
        "valueEUR": 50000,
        "fictionalName": "Z. Ünal",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Burak Tarlabölen",
        "pos": "RW",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "Ş. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 36,
        "name": "İsmail Yahşi",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Yalçın",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yusuf Buğra Koşal",
        "pos": "ST",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "H. Işık",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Mehmet Efe Çakmak",
        "pos": "ST",
        "age": 17,
        "valueEUR": 10000,
        "fictionalName": "C. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Hacı Doğru",
        "pos": "ST",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "Ü. Keskin",
        "nationality": "-"
      }
    ]
  },
  "tr2b_aks": {
    "name": "68 Aksaray Belediyespor",
    "coach": "Özcan Kızıltan",
    "stadium": "Dağılgan Stadı",
    "totalValueEUR": 1760000,
    "players": [
      {
        "no": 1,
        "name": "Hüseyin Altıntaş",
        "pos": "GK",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "L. Bayram",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Yazıcı",
        "pos": "GK",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "F. Önal",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Atalay Gökçe",
        "pos": "GK",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "A. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Ercan Yazıcı",
        "pos": "CB",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "E. Kaya-AK",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Şiyar Kepir",
        "pos": "CB",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "O. Caner",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Fatih Özkan",
        "pos": "LB",
        "age": 25,
        "valueEUR": 125000,
        "fictionalName": "M. Varol",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Onur Başyiğit",
        "pos": "LB",
        "age": 22,
        "valueEUR": 100000,
        "fictionalName": "G. Güzel",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Hümeyir Albayrak",
        "pos": "LB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "B. Yıldız",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mehmet Yıldızaç",
        "pos": "RB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "U. Kaya",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Ahmet Kağan Malatyalı",
        "pos": "RB",
        "age": 23,
        "valueEUR": 75000,
        "fictionalName": "Ö. Zorlu",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Aykut Uluç",
        "pos": "RB",
        "age": 33,
        "valueEUR": 10000,
        "fictionalName": "K. Kılıç",
        "nationality": "-"
      },
      {
        "no": 68,
        "name": "Emirhan Aslan",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "E. Arslan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Furkan Almacı",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "Z. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Batuhan Günaldı",
        "pos": "CM",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "Ş. Bağcı",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "İsmail Zehir",
        "pos": "CM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "N. Mutlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yusuf Yardımcı",
        "pos": "CM",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "H. Bilgin",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Özkan Yıldırım",
        "pos": "CAM",
        "age": 33,
        "valueEUR": 75000,
        "fictionalName": "C. Özkan",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Muhammet Enes Erdem",
        "pos": "LW",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "A. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ömer Karacagün",
        "pos": "LW",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "T. Ünal",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Devran Şahin",
        "pos": "LW",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "O. Gürsoy",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Cengiz Ötkün",
        "pos": "LW",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "C. Çelik",
        "nationality": "TUR"
      },
      {
        "no": 9,
        "name": "Bahattin Karahan",
        "pos": "RW",
        "age": 24,
        "valueEUR": 300000,
        "fictionalName": "D. Işık",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Emirhan Arkutcu",
        "pos": "RW",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "Y. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Efe Kurtulmuş",
        "pos": "RW",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "S. Keskin",
        "nationality": "-"
      },
      {
        "no": 92,
        "name": "Melik Derin",
        "pos": "RW",
        "age": 34,
        "valueEUR": 25000,
        "fictionalName": "M. Aksoy",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Oltan Karakullukçu",
        "pos": "ST",
        "age": 35,
        "valueEUR": 25000,
        "fictionalName": "G. Koç",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Kral Hanifi Deniz",
        "pos": "ST",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "B. Aydın",
        "nationality": "-"
      }
    ]
  },
  "tr2b_men": {
    "name": "Menemen FK",
    "coach": "Tolga Doğantez",
    "stadium": "Menemen İlçe Stadı",
    "totalValueEUR": 1060000,
    "players": [
      {
        "no": 99,
        "name": "Mehmet Emin Sapancı",
        "pos": "GK",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "K. Ergin",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Emir Akay",
        "pos": "GK",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "E. Uçar",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Alp Özge",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Z. Güneş",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "İsmail Buğra Torkut",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ş. Varol",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Eren Fansa",
        "pos": "CB",
        "age": 23,
        "valueEUR": 125000,
        "fictionalName": "N. Güzel",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Göktürk Efe Görgün",
        "pos": "CB",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "H. Yıldız",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Burak Enes Fıstıkçıoğlu",
        "pos": "CB",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "C. Kaya",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Hakan Selim Yıldız",
        "pos": "LB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "Ü. Zorlu",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Eyüp Poyraz",
        "pos": "RB",
        "age": 28,
        "valueEUR": 125000,
        "fictionalName": "R. Kılıç",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Fırat Arslan",
        "pos": "RB",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "L. Arslan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammet Ali Yavuz",
        "pos": "RB",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "F. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 36,
        "name": "Erkan Gövercin",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "A. Bağcı",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Mustafa Can Birol",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "T. Mutlu",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Yiğit Kerem",
        "pos": "CM",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "O. Bilgin",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Alican Özfesli",
        "pos": "CM",
        "age": 29,
        "valueEUR": 50000,
        "fictionalName": "İ. Özkan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Burak İngenç",
        "pos": "CM",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "D. Bulut",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Selim Can Sönmez",
        "pos": "LW",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "Y. Polat",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Doğukan Emeksiz",
        "pos": "RW",
        "age": 26,
        "valueEUR": 150000,
        "fictionalName": "S. Çakır",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Berkant Kök",
        "pos": "RW",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "M. Sarı",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Ömer Ege Ökte",
        "pos": "ST",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "G. Çolak",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Musa Kaan Pehlivan",
        "pos": null,
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "B. Şahin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emrullah Çöğgün",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Doğan",
        "nationality": "-"
      }
    ]
  },
  "tr2b_som": {
    "name": "Somaspor",
    "coach": "Mahir Çeneli",
    "stadium": "Soma Atatürk Stadı",
    "totalValueEUR": 590000,
    "players": [
      {
        "no": 1,
        "name": "Eran Şenol",
        "pos": "GK",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "R. Sarı",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Batuhan Ataç",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "L. Çolak",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Bilal Selamet",
        "pos": "CB",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "F. Şahin",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Berk Çetin",
        "pos": "LB",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "A. Doğan",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Serkan Yola",
        "pos": "LB",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "T. Taş",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Eniscan Atik",
        "pos": "LB",
        "age": 25,
        "valueEUR": 10000,
        "fictionalName": "O. Ekinci",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Arda Kutluer",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Toprak",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Dervis Erkan",
        "pos": "RB",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "D. Ergin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Enes Tayfun",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Uçar",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Aydın",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Güneş",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ferit Bay Gündüz",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "Ö. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Enes Yetkin",
        "pos": "CM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "K. Öztürk",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Emir Şenocak",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 50000,
        "fictionalName": "E. Caner",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mehmet Gündüz",
        "pos": "CM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Z. Sağlam",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Mustafa Doğru",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Ş. Çetin",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Berke Kayar",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "N. Sezer",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "İbrahim Semih Apaydın",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Demir",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Melih Altınışık",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Şen",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "İlker Eren Gedik",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Duman",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Ömür Pektaş",
        "pos": "ST",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "R. Tekin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Enes Keskin",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Mert Polat Keklik",
        "pos": "ST",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "F. Turan",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Mustafa Taner Tamer",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "D. Mutlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Orhan Ertaş",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Bilgin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Zeki Saki",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Özkan",
        "nationality": "-"
      }
    ]
  },
  "tr2b_isp": {
    "name": "Isparta 32 SK",
    "coach": "Hakan Hayati Karaca",
    "stadium": "Isparta Atatürk Stadyumu",
    "totalValueEUR": 720000,
    "players": [
      {
        "no": 1,
        "name": "Onur Can Özdemir",
        "pos": "GK",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "N. Uçar",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Fatih Gülmez",
        "pos": "GK",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "H. Güneş",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Yiğithan Güveli",
        "pos": "CB",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "C. Varol",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Hamit Kulya",
        "pos": "LB",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "Ü. Güzel",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Emirhan Parmaksız",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Yıldız",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Bedirhan Altunbaş",
        "pos": "RB",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "L. Kaya",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Oğulcan Başol",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "F. Zorlu",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Bahadır Yıldırım",
        "pos": "RB",
        "age": 24,
        "valueEUR": 50000,
        "fictionalName": "A. Kılıç",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Furkan Uludaş",
        "pos": "CB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "T. Arslan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mazlum Demir",
        "pos": "CB",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "O. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Kaan Yüksel",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "İ. Bağcı",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mustafa Acar",
        "pos": "CM",
        "age": 25,
        "valueEUR": 10000,
        "fictionalName": "G. Tekin",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Kerem Nurhan",
        "pos": "CM",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "B. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Muhammed Mustafa Özbay",
        "pos": "CM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "U. Turan",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Metehan Tiryaki",
        "pos": null,
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "İ. Yalçın",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Hasip Korkmazyürek",
        "pos": "CM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "G. Polat",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Vedat Bora",
        "pos": "CM",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "B. Çakır",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Alperen Karaca",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Sarı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mustafa Tıknaz",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ö. Çolak",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Devrim Taşkaya",
        "pos": "RW",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "K. Şahin",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Kaniwar Uzun",
        "pos": "ST",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "E. Doğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Cenk Şahin",
        "pos": "RW",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "U. Kurt",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Eray Akar",
        "pos": "LW",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "Ö. Bayram",
        "nationality": "-"
      },
      {
        "no": 51,
        "name": "Fatih Aktay",
        "pos": "ST",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "G. Güneş",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Mert Dursun",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Varol",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "İlke Tankul",
        "pos": "ST",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "U. Güzel",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Nurettin Çakır",
        "pos": "RW",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Ö. Yıldız",
        "nationality": "-"
      }
    ]
  },
  "tr2b_kas": {
    "name": "GMG Kastamonuspor",
    "coach": "Engin Korukır",
    "stadium": "Kastamonu Gazi Stadı",
    "totalValueEUR": 415000,
    "players": [
      {
        "no": 1,
        "name": "Deniz Çörtlen",
        "pos": "GK",
        "age": 28,
        "valueEUR": 10000,
        "fictionalName": "İ. Varol",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Kerem Çavdar",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Güzel",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "İsmail Hasan Bakkal",
        "pos": "CB",
        "age": 27,
        "valueEUR": 10000,
        "fictionalName": "Y. Yıldız",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Emir Açıkgöz",
        "pos": "LB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "S. Kaya",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Gökmen Özince",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "M. Zorlu",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Erdem Reis",
        "pos": "CB",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "G. Kılıç",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Ögeday Hadi Uyanık",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Arslan",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Enes Demirci",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "U. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Oğuz Duman",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Ö. Bağcı",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Yasin Hızar",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "K. Mutlu",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Necati Bilgiç",
        "pos": "CM",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "E. Bilgin",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Samet Tarık Güler",
        "pos": null,
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Z. Özkan",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Kerim Temizkan",
        "pos": null,
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "Ş. Bulut",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Deniz Güngör",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Polat",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Yasin Başaytaç",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 50000,
        "fictionalName": "H. Çakır",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Niyazi Kılıç",
        "pos": "CM",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "C. Sarı",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Doruk Paflak",
        "pos": "LW",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Ö. Taş",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Ahmethan Köse",
        "pos": "ST",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "K. Ekinci",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ahmet Yazar",
        "pos": "LW",
        "age": 31,
        "valueEUR": 25000,
        "fictionalName": "E. Toprak",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Serdar Avkaroğlu",
        "pos": "RW",
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "Z. Ergin",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Mert Çalışkan",
        "pos": "RW",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "Ş. Uçar",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Ali Çardak",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Güneş",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Rıdvan Tekkeşin",
        "pos": "ST",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "H. Varol",
        "nationality": "-"
      }
    ]
  },
  "tr2b_arn": {
    "name": "Arnavutköy Belediyespor",
    "coach": "Ufuk Çam",
    "stadium": "Bolluca Stadı",
    "totalValueEUR": 550000,
    "players": [
      {
        "no": 19,
        "name": "Mahmut Eren Güler",
        "pos": "GK",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "Ş. Ekinci",
        "nationality": "-"
      },
      {
        "no": 43,
        "name": "Durmuş Ayhan",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Önal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Samet Alptuğ Büyükbayrak",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "E. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Mustafa Yıldırım",
        "pos": "RB",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Z. Öztürk",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ahmet Kerem Karaaslan",
        "pos": "CB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "Ş. Caner",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Arda Yavaş",
        "pos": "CB",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "K. Kaya",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Arda Hacısalihoğlu",
        "pos": "RB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "E. Zorlu",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Anıl Şahin",
        "pos": "LB",
        "age": 33,
        "valueEUR": 25000,
        "fictionalName": "Z. Kılıç",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Muhammet Can Uludağ",
        "pos": "LB",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "Ş. Arslan",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Furkan Ulupınar",
        "pos": "CB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "N. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Baran Erdoğan",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "H. Bağcı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Öztürk",
        "pos": "CB",
        "age": 34,
        "valueEUR": 10000,
        "fictionalName": "C. Mutlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Bakacak",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ü. Bilgin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mert Gürhan",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "K. Çakır",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yakup Aytaş",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "E. Sarı",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Can Ediz Yıldız",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "Z. Çolak",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Berkan Turan",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "Ş. Şahin",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Cebrail Koç",
        "pos": "CM",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "N. Doğan",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Eren Can Cömert",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Taş",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Göktuğ Demirtürk",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "C. Ekinci",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Hüseyin İkiz",
        "pos": "ST",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "Ü. Toprak",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Cerem Dinçer",
        "pos": "RW",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "R. Ergin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mehmet Efe Şahin",
        "pos": "RW",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "L. Uçar",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Kerem Çapan",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Güneş",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Taha Dönmez",
        "pos": "LW",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "A. Varol",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammed Emre Taş",
        "pos": "ST",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Çetin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Rohat Çapa",
        "pos": "LW",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "L. Sezer",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Semih Mert Korkmaz",
        "pos": "RW",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "F. Demir",
        "nationality": "-"
      }
    ]
  },
  "tr2b_hat": {
    "name": "Hatayspor",
    "coach": "Akan Karasu",
    "stadium": "Sarıseki Fuat Tosyalı Spor Kompleksi",
    "totalValueEUR": 1100000,
    "players": [
      {
        "no": 1,
        "name": "Mert Çiçek",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "T. Turan",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Demir Sarıcalı",
        "pos": "GK",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "D. Dadük",
        "nationality": "TUR"
      },
      {
        "no": 98,
        "name": "Sedat Keleş",
        "pos": "GK",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "İ. Ünal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hüseyin Önder",
        "pos": "GK",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "D. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Sinan Özen",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Y. Yalçın",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Melih Şen",
        "pos": "CB",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "S. Işık",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Burak Yılmaz",
        "pos": "CB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "M. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Abdulkadir Adıyaman",
        "pos": "CB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "G. Keskin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Engin Can Aksoy",
        "pos": "LB",
        "age": 22,
        "valueEUR": 100000,
        "fictionalName": "B. Aksoy",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Seyit Gazanfer",
        "pos": "RB",
        "age": 28,
        "valueEUR": 75000,
        "fictionalName": "U. Koç",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Ersin Aydemir",
        "pos": "RB",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Ö. Aydın",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Barış Uzel",
        "pos": "LB",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "K. Kurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Alperen Alaca",
        "pos": "CB",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "E. Bayram",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Atakan Özenir",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Z. Önal",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Halil Can Cemali",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "Ş. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Ali Yıldız",
        "pos": "CM",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "N. Öztürk",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Mustafa Said Aydın",
        "pos": "CM",
        "age": 18,
        "valueEUR": 75000,
        "fictionalName": "H. Caner",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ali Eren Tan",
        "pos": "CAM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "C. Sağlam",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Bilal Toğ",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Çetin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Birhan Vatansever",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "R. Sezer",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Cemil Berk Aksu",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "L. Demir",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mustafa Çınar Baytar",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Şen",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "İbrahim Efe Sucuoğlu",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "A. Duman",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Taylan Özgün",
        "pos": "LW",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "T. Tekin",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ensar Arslan",
        "pos": "ST",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "O. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Volkan Alkan",
        "pos": "ST",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "İ. Turan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Bayam",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "G. Mutlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mert Hamit Şamlıoğlu",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "E. Erdoğan",
        "nationality": "-"
      }
    ]
  },
  "tr2b_ads": {
    "name": "Adana Demirspor",
    "coach": "Volkan Bekiroğlu",
    "stadium": "Yeni Adana Stadyumu",
    "totalValueEUR": 1400000,
    "players": [
      {
        "no": 1,
        "name": "Eren Fidan",
        "pos": "GK",
        "age": 17,
        "valueEUR": 50000,
        "fictionalName": "M. Keskin",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Murat Eser",
        "pos": "GK",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "G. Aksoy",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ata Gül",
        "pos": "GK",
        "age": 17,
        "valueEUR": 50000,
        "fictionalName": "B. Koç",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Oktay Çimen",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "U. Aydın",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Enes Demirtaş",
        "pos": "RB",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Ö. Kurt",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Aslan Atay",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "K. Bayram",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Yusuf Demirkıran",
        "pos": "CB",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "E. Önal",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yücel Gürol",
        "pos": "LB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Z. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 43,
        "name": "Ali Fidan",
        "pos": "CB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "Ş. Öztürk",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Doğuhan Asım Dübüş",
        "pos": "RB",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "N. Caner",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Seyfi Efe Irga",
        "pos": "LB",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "Z. Taş",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Demir Yavuz",
        "pos": "CM",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "A. Şahin",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mert Menemencioğlu",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 75000,
        "fictionalName": "N. Toprak",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Kağan Aldemir",
        "pos": null,
        "age": 16,
        "valueEUR": null,
        "fictionalName": "H. Ergin",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Kayra Saygan",
        "pos": "CM",
        "age": 17,
        "valueEUR": 100000,
        "fictionalName": "C. Uçar",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Toprak Bayar",
        "pos": "CDM",
        "age": 17,
        "valueEUR": 25000,
        "fictionalName": "Ü. Güneş",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Yılmaz",
        "pos": "CAM",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "N. Sağlam",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Halil Eray Aktaş",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "H. Çetin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammed Enes Gül",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "C. Sezer",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yiğit Can Okat",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ü. Demir",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Sefa Gülay",
        "pos": "RW",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "R. Şen",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Ahmet Arda Birinci",
        "pos": "ST",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "L. Duman",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Gökdeniz Tunç",
        "pos": "LW",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "F. Tekin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Kürşat Türkeş Küçük",
        "pos": "RW",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "A. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ahmet Bolat",
        "pos": "ST",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "R. Özkan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mustafa Bozkurt",
        "pos": "RW",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "L. Bulut",
        "nationality": "-"
      }
    ],
    "note": "2026/27 sezonunda -81 puan silme cezası ile düşme hattındadır."
  }
};

/**
 * Source: tff_2lig_kirmizi_2026_27_3bc1079d.json (18 clubs, 421 players)
 */
export const TR_2_LIG_KIRMIZI_2026_JSON: Record<string, TurkeyLower2026RawClub> = {
  "tr2k_ord": {
    "name": "52 Orduspor FK",
    "coach": "Onur Günal",
    "stadium": "Yeni Ordu Stadyumu",
    "totalValueEUR": 1640000,
    "players": [
      {
        "no": 1,
        "name": "Taha Tosun",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Eser",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Kıvanç Küçükkarış",
        "pos": "GK",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "M. Ünal",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "İsmail Güner",
        "pos": "CB",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "G. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Serhat Kot",
        "pos": "LB",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "B. Yalçın",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Enes Işık",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Işık",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Sezer Yıldırım",
        "pos": "CB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Ö. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Batuhan Tur",
        "pos": "RB",
        "age": 34,
        "valueEUR": 10000,
        "fictionalName": "K. Keskin",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Burak Sefa Kavraz",
        "pos": "RB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "E. Aksoy",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Burak Kavlak",
        "pos": "CB",
        "age": 30,
        "valueEUR": 150000,
        "fictionalName": "Z. Koç",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Alper Karaman",
        "pos": "CM",
        "age": 29,
        "valueEUR": 200000,
        "fictionalName": "Ş. Aydın",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Kazım Kahya",
        "pos": "CM",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "R. Taş",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Erkan Eyibil",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "L. Ekinci",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Yağızcan Erdem",
        "pos": "CM",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "F. Toprak",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Umut Can Kırılmaz",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "A. Ergin",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Mehmet Kurt",
        "pos": "CDM",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "T. Uçar",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Mehmet Ablay",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "O. Güneş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Harun Kavaklıdere",
        "pos": "LW",
        "age": 28,
        "valueEUR": 200000,
        "fictionalName": "M. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mücahit Can Akçay",
        "pos": "ST",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "G. Öztürk",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "İbrahim Yılmaz",
        "pos": "ST",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "B. Caner",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Suat Kaya",
        "pos": "RW",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "U. Sağlam",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Taha Osman Özmert",
        "pos": "LW",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Ö. Çetin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Alim Harlak",
        "pos": "LW",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "K. Sezer",
        "nationality": "-"
      }
    ]
  },
  "tr2k_bey": {
    "name": "Beyoğlu Yeni Çarşı FK",
    "coach": "Efe İnanç",
    "stadium": "Bayrampaşa Çetin Emeç Stadyumu",
    "totalValueEUR": 2040000,
    "players": [
      {
        "no": 1,
        "name": "Beytullah Buğra İpek",
        "pos": "GK",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Z. Sezer",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Muhammed Fatih Yeniay",
        "pos": "GK",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "Ş. Demir",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Burak Diker",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Şen",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Emir Terzi",
        "pos": "RB",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "H. Duman",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Taha Aydınlı",
        "pos": "LB",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "C. Tekin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Miraç Altınçayır",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Yağız Dilek",
        "pos": "CB",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "R. Turan",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Emircan Alturan",
        "pos": "LB",
        "age": 21,
        "valueEUR": 10000,
        "fictionalName": "L. Eser",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Ali Keten",
        "pos": "CB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "F. Ünal",
        "nationality": "-"
      },
      {
        "no": 63,
        "name": "Murat Arda Ayhan",
        "pos": "CB",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "A. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Recep Efe Koçak",
        "pos": "CB",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "T. Yalçın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Enes Gürbüz",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "O. Işık",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Onurcan Uyanık",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "İ. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Göktan Işılak",
        "pos": "CM",
        "age": 24,
        "valueEUR": 150000,
        "fictionalName": "D. Keskin",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ahmet Çakmak",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 10000,
        "fictionalName": "Y. Aksoy",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Alhan Kurtoğlu",
        "pos": "CM",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "S. Koç",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Erdem Dikbasan",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 200000,
        "fictionalName": "M. Aydın",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Eren Büyükbaş",
        "pos": "CM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "G. Kurt",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Mehmet Soyarslan",
        "pos": "CDM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "B. Bayram",
        "nationality": "-"
      },
      {
        "no": 56,
        "name": "Mustafa Kaçan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "U. Önal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emirhan Şuözer",
        "pos": "CAM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ş. Ergin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kayra Fırat Sevinç",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Bayram",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Fatih Bektaş",
        "pos": "RW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "L. Önal",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mustafa Özköroğlu",
        "pos": "RW",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "F. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Emre Eren",
        "pos": "RW",
        "age": 24,
        "valueEUR": 200000,
        "fictionalName": "A. Öztürk",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Arda Uzun",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Caner",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Alperen Yılmaz",
        "pos": "RW",
        "age": 17,
        "valueEUR": 100000,
        "fictionalName": "O. Sağlam",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Emre Burgaz",
        "pos": "ST",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "İ. Çetin",
        "nationality": "-"
      },
      {
        "no": 82,
        "name": "Emre Can Yesilöz",
        "pos": "LW",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "D. Sezer",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Berke Demircan",
        "pos": "ST",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "Y. Demir",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Yusuf Can Calayır",
        "pos": "LW",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "S. Şen",
        "nationality": "-"
      }
    ]
  },
  "tr2k_erz": {
    "name": "24 Erzincanspor",
    "coach": "Mustafa Sarıgül",
    "stadium": "13 Şubat Şehir Stadı",
    "totalValueEUR": 2430000,
    "players": [
      {
        "no": 16,
        "name": "Talha Yakın",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Kılıç",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "İsmet Yumakoğulları",
        "pos": "GK",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "R. Arslan",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Baran Can",
        "pos": "CB",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "L. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mert Çetin",
        "pos": "CB",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "F. Bağcı",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Sakıb Aytaç",
        "pos": "CB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "A. Mutlu",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Serhat Enes Çalışan",
        "pos": "LB",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "T. Bilgin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Yalçın Eycan Kaya",
        "pos": "CB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "O. Özkan",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Onur Ural",
        "pos": "RB",
        "age": 29,
        "valueEUR": 125000,
        "fictionalName": "İ. Bulut",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Oğuz Kağan Güçtekin",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 300000,
        "fictionalName": "D. Polat",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mert Çölgeçen",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "Y. Çakır",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Osman Resat Bulut",
        "pos": "CDM",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "S. Sarı",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Alperen Aydın",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "M. Çolak",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "İsmet Kaan Arslan",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Şahin",
        "nationality": "-"
      },
      {
        "no": 75,
        "name": "Yunus Emre Karagöz",
        "pos": "CM",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "B. Doğan",
        "nationality": "-"
      },
      {
        "no": 76,
        "name": "Bekir Can Kara",
        "pos": "CM",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "U. Taş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Buğra Akçagün",
        "pos": "LW",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "Ö. Ekinci",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Atabey Çiçek",
        "pos": "ST",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "K. Toprak",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ahmet Sivri",
        "pos": "LW",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "E. Ergin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhammet Enes Gök",
        "pos": "LW",
        "age": 27,
        "valueEUR": 125000,
        "fictionalName": "Z. Uçar",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Berke Çelik",
        "pos": "RW",
        "age": 20,
        "valueEUR": 75000,
        "fictionalName": "Ş. Güneş",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Ozan Papaker",
        "pos": "ST",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "N. Varol",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Efe Taylan Altunkara",
        "pos": "RW",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "H. Güzel",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Mert Çapar",
        "pos": "LW",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "C. Yıldız",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Kadircan Bilikli",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Kaya",
        "nationality": "-"
      }
    ]
  },
  "tr2k_sak": {
    "name": "Sakaryaspor",
    "coach": "Ümit Bozkurt",
    "stadium": "Yeni Sakarya Atatürk Stadyumu",
    "totalValueEUR": 1730000,
    "players": [
      {
        "no": 1,
        "name": "Göktuğ Baytekin",
        "pos": "GK",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "G. Baytekin",
        "nationality": "TUR"
      },
      {
        "no": 13,
        "name": "İbrahim Demir",
        "pos": "GK",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "K. Bulut",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Hüseyin Can Toran",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "E. Polat",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ömer Çakı",
        "pos": "LB",
        "age": 26,
        "valueEUR": 150000,
        "fictionalName": "Z. Çakır",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Yalçın Kılınç",
        "pos": "CB",
        "age": 38,
        "valueEUR": 50000,
        "fictionalName": "Y. Kılınç",
        "nationality": "TUR"
      },
      {
        "no": 17,
        "name": "Salih Sarıkaya",
        "pos": "RB",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "N. Çolak",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Evren Korkmaz",
        "pos": "CB",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "E. Korkmaz",
        "nationality": "TUR"
      },
      {
        "no": 28,
        "name": "Özgür Çoban",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Doğan",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Gökhan Akkan",
        "pos": "CB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "Ü. Taş",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ayberk Açıkgöz",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Ekinci",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Serkan Odabaşoğlu",
        "pos": "CM",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "L. Toprak",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Hakkı Türker",
        "pos": "CM",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "F. Ergin",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Abdulkerim Canlı",
        "pos": "CDM",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "A. Uçar",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Muhammet Özbaskıcı",
        "pos": "CM",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "T. Güneş",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Mert Akoğlu",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Varol",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Barış Sağır",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "İ. Güzel",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Uğur Can",
        "pos": "ST",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "D. Yıldız",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Berk Ünsal",
        "pos": "ST",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "Y. Kaya",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Kerim Frei",
        "pos": "LW",
        "age": 32,
        "valueEUR": 75000,
        "fictionalName": "K. Frei",
        "nationality": "TUR"
      },
      {
        "no": 11,
        "name": "İlhan Depe",
        "pos": "LW",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "M. Kılıç",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Hasan Bilal",
        "pos": "LW",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "H. Bilal",
        "nationality": "TUR"
      },
      {
        "no": 19,
        "name": "Erdem Dağlı",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "E. Şen",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Yasin Eratilla",
        "pos": "RW",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "Z. Duman",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Mertcan Açıkgöz",
        "pos": "RW",
        "age": 26,
        "valueEUR": 150000,
        "fictionalName": "M. Açıkgöz",
        "nationality": "TUR"
      },
      {
        "no": null,
        "name": "Yunus Emre Tekerci",
        "pos": "ST",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "N. Erdoğan",
        "nationality": "-"
      }
    ]
  },
  "tr2k_ankd": {
    "name": "Ankara Demirspor",
    "coach": "Abdul Fettah Kaldırım",
    "stadium": "Etimesgut Belediyesi Atatürk Stadı",
    "totalValueEUR": 1590000,
    "players": [
      {
        "no": 1,
        "name": "Ali Taha Demir",
        "pos": "GK",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "C. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Melih Akyüz",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Öztürk",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Murat Karadeniz",
        "pos": "CB",
        "age": 25,
        "valueEUR": 75000,
        "fictionalName": "R. Caner",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Batuhan Süer",
        "pos": "RB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "L. Sağlam",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Kadir Subaşı",
        "pos": "LB",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "F. Çetin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Furkan Ünver",
        "pos": "CB",
        "age": 29,
        "valueEUR": 75000,
        "fictionalName": "A. Sezer",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Mehmet Aslanboğa",
        "pos": "CB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "T. Demir",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Taylan Aydın",
        "pos": "CB",
        "age": 20,
        "valueEUR": 200000,
        "fictionalName": "O. Şen",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Hakan Vapurluoğlu",
        "pos": "RB",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "İ. Duman",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Çağrı Giritlioğlu",
        "pos": "LB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "D. Tekin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Furkan Işıkdemir",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "Y. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Eralp Aydın",
        "pos": "CM",
        "age": 22,
        "valueEUR": 100000,
        "fictionalName": "S. Turan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Emirhan Altundağ",
        "pos": "CM",
        "age": 19,
        "valueEUR": 75000,
        "fictionalName": "M. Eser",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Tunahan Akpınar",
        "pos": "CM",
        "age": 25,
        "valueEUR": 10000,
        "fictionalName": "G. Ünal",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Mehmet Özel",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Kerem Şenyüz",
        "pos": "CM",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "U. Yalçın",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Şems Yusuf Çakıroğlu",
        "pos": "CAM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ö. Işık",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Berk Karadağ",
        "pos": "RW",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "K. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Deniz Yaşar",
        "pos": "ST",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "E. Keskin",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Erdem Çetinkaya",
        "pos": "LW",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "Z. Aksoy",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Semih Akyıldız",
        "pos": "RW",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "Ş. Koç",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mehmet Özdıraz",
        "pos": "LW",
        "age": 35,
        "valueEUR": 25000,
        "fictionalName": "N. Aydın",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Burak Aydın",
        "pos": "ST",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "H. Kurt",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Furkan Rüzgar",
        "pos": "LW",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "C. Bayram",
        "nationality": "-"
      }
    ]
  },
  "tr2k_kah": {
    "name": "Kahramanmaraş İstiklalspor",
    "coach": "Mehmet Altıparmak",
    "stadium": "Batıpark Adem Şahan Sentetik Çim Sahası",
    "totalValueEUR": 2250000,
    "players": [
      {
        "no": 1,
        "name": "Yavuz Aygün",
        "pos": "GK",
        "age": 30,
        "valueEUR": 75000,
        "fictionalName": "U. Demir",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Tunay Meral",
        "pos": "GK",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Ö. Şen",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Enes Ali Oral",
        "pos": "GK",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "K. Duman",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Cenk Doğan",
        "pos": "LB",
        "age": 28,
        "valueEUR": 25000,
        "fictionalName": "E. Tekin",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Emir Kayacık",
        "pos": "CB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "Z. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Alpay Çelebi",
        "pos": "CB",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "Ş. Turan",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Berk Taşkın",
        "pos": "CB",
        "age": 28,
        "valueEUR": 125000,
        "fictionalName": "N. Eser",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Alpaslan Öztürk",
        "pos": "CB",
        "age": 33,
        "valueEUR": 25000,
        "fictionalName": "H. Ünal",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Oğuzhan Yılmaz",
        "pos": "RB",
        "age": 20,
        "valueEUR": 400000,
        "fictionalName": "C. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Talha Yünkuş",
        "pos": "LB",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "Ü. Yalçın",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Enes Yılmaz",
        "pos": "RB",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "R. Işık",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Yusuf İnci",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "L. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Bünyamin Yürür",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 50000,
        "fictionalName": "F. Keskin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Berkan Firat",
        "pos": "CAM",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "A. Aksoy",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Sefa Narin",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 50000,
        "fictionalName": "T. Koç",
        "nationality": "-"
      },
      {
        "no": 46,
        "name": "Ramazan Kaplan",
        "pos": "CDM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "O. Aydın",
        "nationality": "-"
      },
      {
        "no": 49,
        "name": "Muhammet İmre",
        "pos": "CM",
        "age": 21,
        "valueEUR": 150000,
        "fictionalName": "İ. Kurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Taner Gümüş",
        "pos": "LW",
        "age": 25,
        "valueEUR": 200000,
        "fictionalName": "D. Bayram",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mert Miraç Altıntaş",
        "pos": "LW",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "Y. Önal",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "İbrahim Halil Talay",
        "pos": "ST",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "S. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Görkem Bitin",
        "pos": "ST",
        "age": 28,
        "valueEUR": 200000,
        "fictionalName": "M. Öztürk",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Yasin Abdioğlu",
        "pos": "ST",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "G. Caner",
        "nationality": "-"
      },
      {
        "no": 40,
        "name": "Ömer Kuşan",
        "pos": "LW",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "B. Sağlam",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Tümer Oruç",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Çetin",
        "nationality": "-"
      }
    ]
  },
  "tr2k_ad01": {
    "name": "Adana 01 FK",
    "coach": "Sinan Paşalı",
    "stadium": "Ali Hoşfikirer Stadı",
    "totalValueEUR": 1145000,
    "players": [
      {
        "no": 17,
        "name": "Atamer Bilgin",
        "pos": "CDM",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "O. Eser",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Doğukan Tuzcu",
        "pos": "LB",
        "age": 21,
        "valueEUR": 100000,
        "fictionalName": "M. Bilgin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emre Keleşoğlu",
        "pos": "CM",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "G. Özkan",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Samed Kaya",
        "pos": "RW",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "H. Mutlu",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Siraçhan Nas",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "C. Bilgin",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Ali Demirel",
        "pos": "ST",
        "age": 23,
        "valueEUR": 75000,
        "fictionalName": "Ü. Özkan",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Mehmet Ali Büyüksayar",
        "pos": "LW",
        "age": 22,
        "valueEUR": 75000,
        "fictionalName": "K. Sarı",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Tuna Sezen",
        "pos": "ST",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "E. Çolak",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ege Araç",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "F. Çakır",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Emre Sağlık",
        "pos": "RB",
        "age": 29,
        "valueEUR": 50000,
        "fictionalName": "A. Sarı",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Erkan Sasa",
        "pos": "LB",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "N. Taş",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Mikail Arslan",
        "pos": "RW",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "H. Ekinci",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Batuhan Özduran",
        "pos": "CB",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "F. Aydın",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Erdem Erdogan",
        "pos": "CB",
        "age": 25,
        "valueEUR": 25000,
        "fictionalName": "A. Kurt",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Hakan Demir",
        "pos": "CM",
        "age": 28,
        "valueEUR": 25000,
        "fictionalName": "T. Bayram",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Taha Demirtaş",
        "pos": "GK",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "O. Önal",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Yusuf Abdioğlu",
        "pos": "CB",
        "age": 37,
        "valueEUR": 25000,
        "fictionalName": "İ. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "İshak Kurt",
        "pos": "ST",
        "age": 33,
        "valueEUR": 25000,
        "fictionalName": "D. Öztürk",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Ali Akçay",
        "pos": "RB",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "Y. Caner",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Talha Özler",
        "pos": "CB",
        "age": 26,
        "valueEUR": 10000,
        "fictionalName": "S. Sağlam",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Engin Can Biterge",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Çetin",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Mir Tuğra Bilgici",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "D. Kılıç",
        "nationality": "-"
      }
    ]
  },
  "tr2k_kut": {
    "name": "Kütahyaspor FSK",
    "coach": "Ahmet Cingöz",
    "stadium": "Dumlupınar Stadı",
    "totalValueEUR": 1450000,
    "players": [
      {
        "no": 35,
        "name": "Adem Yeşilyurt",
        "pos": "RW",
        "age": 19,
        "valueEUR": 200000,
        "fictionalName": "U. Sezer",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Abdurrahman Canlı",
        "pos": "CDM",
        "age": 29,
        "valueEUR": 150000,
        "fictionalName": "Ö. Demir",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Serkan Köse",
        "pos": "ST",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "K. Şen",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Çağrı Fedai",
        "pos": "ST",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "E. Duman",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ercan Coşkun",
        "pos": "CB",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Z. Tekin",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Fatih Somuncu",
        "pos": "CM",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Ş. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Semih Karadeniz",
        "pos": "RB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "N. Turan",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Tarkan Serbest",
        "pos": "CB",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "H. Eser",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Çınar Tarhan",
        "pos": "CAM",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "C. Ünal",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Berk Yıldız",
        "pos": "LW",
        "age": 30,
        "valueEUR": 75000,
        "fictionalName": "Ü. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Hasan Hüseyin Akınay",
        "pos": "GK",
        "age": 32,
        "valueEUR": 50000,
        "fictionalName": "R. Yalçın",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Onur İnan",
        "pos": "CAM",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "L. Işık",
        "nationality": "-"
      },
      {
        "no": 36,
        "name": "Burak Altıparmak",
        "pos": "CM",
        "age": 36,
        "valueEUR": 25000,
        "fictionalName": "F. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Halil İbrahim Sönmez",
        "pos": "LW",
        "age": 36,
        "valueEUR": 25000,
        "fictionalName": "A. Keskin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Mehmet Yiğit",
        "pos": "CB",
        "age": 35,
        "valueEUR": 25000,
        "fictionalName": "T. Aksoy",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Aykut Çift",
        "pos": "ST",
        "age": 33,
        "valueEUR": 10000,
        "fictionalName": "O. Koç",
        "nationality": "-"
      },
      {
        "no": 43,
        "name": "Ender Kılıç",
        "pos": "CB",
        "age": 34,
        "valueEUR": 10000,
        "fictionalName": "İ. Aydın",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mustafa Çeçenoğlu",
        "pos": "RW",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "D. Kurt",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Okan Erdik",
        "pos": "RB",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "Y. Bayram",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Sedat Cengiz",
        "pos": "CAM",
        "age": 34,
        "valueEUR": 10000,
        "fictionalName": "S. Önal",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Bora Yağız Aydın",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Ergin",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Boğaçhan Kazmaz",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Uçar",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Burak Evren",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "E. Güneş",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Emir Can Çelik",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Varol",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Emrehan Ceylan",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Güzel",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Latif Aklan",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Yıldız",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Yiğit Emir Ekiz",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Demir",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "İsmet William Gürkan",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Z. Şen",
        "nationality": "-"
      }
    ]
  },
  "tr2k_1461": {
    "name": "1461 Trabzon FK",
    "coach": "Adem Çağlayan",
    "stadium": "Yavuz Selim Stadyumu",
    "totalValueEUR": 2085000,
    "players": [
      {
        "no": 34,
        "name": "Naim Dönmez",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 300000,
        "fictionalName": "B. Demir",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Sami Satılmış",
        "pos": "CM",
        "age": 22,
        "valueEUR": 250000,
        "fictionalName": "U. Şen",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Emir Tintiş",
        "pos": "LB",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "Ö. Duman",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Ahmet Eren",
        "pos": "LB",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "K. Tekin",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Alperen Kuyubaşı",
        "pos": "CB",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "H. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Enes Karakuş",
        "pos": "ST",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "Z. Turan",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Metehan Yılmaz",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "Ş. Eser",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Serhat Polat",
        "pos": "LW",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "K. Polat",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Süleyman Yılmaz",
        "pos": "CB",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "E. Çakır",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Türker Dırdıroğlu",
        "pos": "GK",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "Z. Sarı",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Yasir Kuduban",
        "pos": "ST",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "Ş. Çolak",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Yusuf Örnek",
        "pos": "CB",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "N. Şahin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Zahit Çınar",
        "pos": "RB",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "H. Doğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Celal Bozkurt",
        "pos": "ST",
        "age": 28,
        "valueEUR": 75000,
        "fictionalName": "C. Taş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Can Degirmenci",
        "pos": "RW",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "Ü. Ekinci",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Eren Tokat",
        "pos": "CB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "R. Toprak",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Hamza Özdemir",
        "pos": "CB",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "L. Ergin",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Ömer Faruk Çalışkan",
        "pos": "CAM",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "F. Uçar",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "İshak Çakmak",
        "pos": "CDM",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "Ö. Sezer",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yasin-Cemal Kaya",
        "pos": "LW",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "K. Demir",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Yiğit Kemal Turan",
        "pos": "RW",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "L. Çetin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Melih Ataş",
        "pos": "GK",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "F. Sezer",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Furkan Can Kolcu",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ş. Tekin",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Rahmi Can Mutlu",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Şen",
        "nationality": "-"
      }
    ]
  },
  "tr2k_kar": {
    "name": "Karacabey Belediyespor",
    "coach": "Burhanettin Basatemür",
    "stadium": "Mustafa Fehmi Gerçeker Stadyumu",
    "totalValueEUR": 870000,
    "players": [
      {
        "no": 79,
        "name": "Atakan Dama",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 125000,
        "fictionalName": "R. Bulut",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Baran Engül",
        "pos": "ST",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "L. Polat",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Berke Özgün",
        "pos": "CDM",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "İ. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Arda Yumurtacı",
        "pos": "LW",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "D. Yalçın",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Doğanay Kılıç",
        "pos": "CAM",
        "age": 30,
        "valueEUR": 50000,
        "fictionalName": "R. Aksoy",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Kerem Kaya",
        "pos": "LB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "L. Koç",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Oğuz Çolak",
        "pos": "CB",
        "age": 22,
        "valueEUR": 50000,
        "fictionalName": "İ. Doğan",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Sabrican Vural",
        "pos": "LW",
        "age": 25,
        "valueEUR": 50000,
        "fictionalName": "D. Taş",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Yusuf Avcılar",
        "pos": "CB",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "Y. Ekinci",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Abdul Kadir Dursun",
        "pos": "RB",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "S. Toprak",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ahmet Ertuğrul Öztürk",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "M. Ergin",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Bora Yılmaz",
        "pos": "CAM",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "G. Uçar",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Niyazi Salman",
        "pos": "RW",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "B. Güneş",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Onur Özalgan",
        "pos": "GK",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "U. Varol",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Orhan Kurşun",
        "pos": "GK",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "Ö. Güzel",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Reşo Akın",
        "pos": "RB",
        "age": 30,
        "valueEUR": 25000,
        "fictionalName": "G. Sezer",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Tayyip Mevlüt Kaya",
        "pos": "ST",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "E. Kaya",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "İbrahim Has",
        "pos": "CB",
        "age": 29,
        "valueEUR": 25000,
        "fictionalName": "Z. Zorlu",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Enes Çalışkan",
        "pos": "CDM",
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "Ş. Kılıç",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Furkan Kütük",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "N. Arslan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ahmet Kayhan",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Ekinci",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Ali Kerim Yıldız",
        "pos": "RW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "C. Bağcı",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Arda Bilmez",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Mutlu",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Bedirhan Çetin",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "N. Ünal",
        "nationality": "-"
      }
    ]
  },
  "tr2k_bin": {
    "name": "12 Bingölspor",
    "coach": "Muhammet Emin Gül",
    "stadium": "Bingöl Şehir Stadyumu",
    "totalValueEUR": 1140000,
    "players": [
      {
        "no": 34,
        "name": "Baran Sarka",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "D. Toprak",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Furkan Özcan",
        "pos": "CB",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "Y. Ergin",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Mızhat Burak Sarı",
        "pos": "GK",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "S. Uçar",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Hüseyin Öztürk",
        "pos": "LB",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "M. Güneş",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Serkan Yavuz",
        "pos": "RB",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "G. Varol",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Talha Bulut",
        "pos": "CAM",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "B. Güzel",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Hasan Ayaroğlu",
        "pos": "LW",
        "age": 31,
        "valueEUR": 75000,
        "fictionalName": "U. Yıldız",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Berkay Muratoğlu",
        "pos": "CB",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "Ö. Kaya",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yusuf Karagöz",
        "pos": "GK",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "K. Zorlu",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Arda Berk Özüarap",
        "pos": "RB",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "E. Kılıç",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Cem Ekinci",
        "pos": "LW",
        "age": 36,
        "valueEUR": 25000,
        "fictionalName": "Z. Arslan",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Emirhan Çavuş",
        "pos": "CM",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "Ş. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Koray Yağcı",
        "pos": "ST",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "N. Bağcı",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Mertan Öztürk",
        "pos": "ST",
        "age": 34,
        "valueEUR": 25000,
        "fictionalName": "L. Tekin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhammed Eren",
        "pos": "RW",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "F. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Sergen Yatağan",
        "pos": "CM",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "A. Turan",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Aykut Hamdi Tezcan",
        "pos": "CM",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "T. Eser",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Cıvan Süer",
        "pos": "RW",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "O. Ünal",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Kerem Çağatay",
        "pos": "CDM",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "M. Özkan",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Ömer Yanık",
        "pos": "CB",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "G. Bulut",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Emre Çirkin",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Çolak",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Mehmet Gence Çelik",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Şahin",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Melih Alcu",
        "pos": "LB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "K. Arslan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Muhammet Furkan Azak",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "H. Şen",
        "nationality": "-"
      }
    ]
  },
  "tr2k_ag": {
    "name": "MKE Ankaragücü",
    "coach": "İlker Avcıbay",
    "stadium": "Eryaman Stadyumu",
    "totalValueEUR": 2215000,
    "players": [
      {
        "no": 90,
        "name": "Miraç Şimşek",
        "pos": "LW",
        "age": 19,
        "valueEUR": 300000,
        "fictionalName": "M. Aydoğdu",
        "nationality": "TUR"
      },
      {
        "no": 1,
        "name": "Görkem Cihan",
        "pos": "GK",
        "age": 20,
        "valueEUR": 250000,
        "fictionalName": "N. Demir",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Atakan Güner",
        "pos": "ST",
        "age": 21,
        "valueEUR": 200000,
        "fictionalName": "L. Zorlu",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Mervan Yiğit",
        "pos": "ST",
        "age": 25,
        "valueEUR": 200000,
        "fictionalName": "C. Duman",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "İsmail Çokçalış",
        "pos": "RB",
        "age": 26,
        "valueEUR": 200000,
        "fictionalName": "İ. Çokçalış",
        "nationality": "TUR"
      },
      {
        "no": 70,
        "name": "Enes Tepecik",
        "pos": "CAM",
        "age": 22,
        "valueEUR": 150000,
        "fictionalName": "E. Tepecik",
        "nationality": "TUR"
      },
      {
        "no": 6,
        "name": "Fatih Arhan",
        "pos": "CM",
        "age": 20,
        "valueEUR": 150000,
        "fictionalName": "L. Turan",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Mesut Kesik",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 150000,
        "fictionalName": "F. Eser",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Arda Doğan",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 100000,
        "fictionalName": "A. Ünal",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Hüseyin Sevgili",
        "pos": "CB",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "T. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "İbrahim Pehlivan",
        "pos": "LB",
        "age": 33,
        "valueEUR": 100000,
        "fictionalName": "O. Yalçın",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Batuhan Gürsoy",
        "pos": "LW",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "İ. Işık",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Diogo Coelho",
        "pos": "CB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "D. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Mert Can",
        "pos": "CB",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Y. Keskin",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Arda Bayram",
        "pos": "CAM",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "S. Aksoy",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Mahmut Tekdemir",
        "pos": "CDM",
        "age": 38,
        "valueEUR": 25000,
        "fictionalName": "M. Tekdemir",
        "nationality": "TUR"
      },
      {
        "no": 83,
        "name": "Mücahit Efe Poyraz",
        "pos": "CDM",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "G. Aydın",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Osman Çelik",
        "pos": "CDM",
        "age": 34,
        "valueEUR": 25000,
        "fictionalName": "O. Çelik",
        "nationality": "TUR"
      },
      {
        "no": 10,
        "name": "Yusuf Gültekin",
        "pos": "CM",
        "age": 33,
        "valueEUR": 25000,
        "fictionalName": "U. Bayram",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Efe Yiğit Toprak",
        "pos": null,
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "Ö. Önal",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Fatih Demir",
        "pos": "GK",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "F. Gül",
        "nationality": "TUR"
      },
      {
        "no": 30,
        "name": "Furkan Perker",
        "pos": null,
        "age": 17,
        "valueEUR": 10000,
        "fictionalName": "E. Öztürk",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Yusuf Eren Göktaş",
        "pos": "CB",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "Z. Caner",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Barış Yılmaz",
        "pos": "CAM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ş. Sağlam",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Şükrü Kara",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "N. Çetin",
        "nationality": "-"
      }
    ]
  },
  "tr2k_kir": {
    "name": "Kırklarelispor",
    "coach": null,
    "stadium": "Kırklareli Atatürk Stadı",
    "totalValueEUR": 1235000,
    "players": [
      {
        "no": 17,
        "name": "Furkan Güneş",
        "pos": "LW",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "F. Çolak",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Massis Gülük",
        "pos": "CAM",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "G. Çakır",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhammet Akpınar",
        "pos": "ST",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "T. Doğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "İbrahim Can Köse",
        "pos": "LW",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "O. Taş",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Şükür Toğrak",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "M. Koç",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Ulaş Zengin",
        "pos": "CB",
        "age": 29,
        "valueEUR": 75000,
        "fictionalName": "K. Doğan",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ömer Faruk Yücel",
        "pos": "CM",
        "age": 26,
        "valueEUR": 75000,
        "fictionalName": "B. Kurt",
        "nationality": "-"
      },
      {
        "no": 95,
        "name": "Anıl Koç",
        "pos": "RW",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "Z. Ekinci",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Arda Kılıç",
        "pos": "LW",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Ş. Toprak",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Berk Can Yıldızlı",
        "pos": "ST",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "K. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Hayrullah Akyüz",
        "pos": "GK",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "H. Uçar",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Hozan Harman",
        "pos": "CM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "C. Güneş",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Onur Karakabak",
        "pos": "LB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "Ü. Varol",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Semih Üstün",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "R. Güzel",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Serdar Cansu",
        "pos": "RB",
        "age": 34,
        "valueEUR": 50000,
        "fictionalName": "H. Sezer",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Utku Eriş",
        "pos": "CB",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "C. Demir",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Zihni Temelci",
        "pos": "CDM",
        "age": 27,
        "valueEUR": 50000,
        "fictionalName": "Ü. Şen",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Ahmet Emre Uzun",
        "pos": "CM",
        "age": 18,
        "valueEUR": 25000,
        "fictionalName": "R. Duman",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Koray Tekin Bulman",
        "pos": "RB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "O. Arslan",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Şener Kaya",
        "pos": "LW",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "İ. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 59,
        "name": "Caner Karakaş",
        "pos": "CM",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "D. Bağcı",
        "nationality": "-"
      },
      {
        "no": 71,
        "name": "Ahmet Ege Evsan",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Mutlu",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Ahmet Emir Çarktan",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Bilgin",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Berke Can Özsoy",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "G. Yıldız",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Enes Sarı",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "B. Kaya",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Yusuf Kaan Arslanboğa",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Işık",
        "nationality": "-"
      }
    ],
    "note": "Bilgin Erdem 1 Kasım 2026'da istifa etti; yeni teknik direktör doğrulanamadı."
  },
  "tr2k_fet": {
    "name": "Fethiyespor",
    "coach": "Mustafa Ceviz",
    "stadium": "Fethiye İlçe Stadyumu",
    "totalValueEUR": 1945000,
    "players": [
      {
        "no": 4,
        "name": "Cengiz Demir",
        "pos": "CB",
        "age": 25,
        "valueEUR": 200000,
        "fictionalName": "K. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Enes Şahin",
        "pos": "ST",
        "age": 27,
        "valueEUR": 150000,
        "fictionalName": "B. Sarı",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Eren Erdoğan",
        "pos": "RW",
        "age": 25,
        "valueEUR": 150000,
        "fictionalName": "U. Çolak",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Fatih Kurucuk",
        "pos": "CB",
        "age": 28,
        "valueEUR": 150000,
        "fictionalName": "Ö. Şahin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Şahan Akyüz",
        "pos": "CB",
        "age": 26,
        "valueEUR": 150000,
        "fictionalName": "N. Keskin",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Alberk Koç",
        "pos": "LB",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "R. Varol",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Deniz Erdoğan",
        "pos": "LW",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "R. Bilgin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Eray Karataş",
        "pos": "RW",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "H. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mehmet Kaan Türkmen",
        "pos": "ST",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "C. Yalçın",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Muhammed Akarslan",
        "pos": "CM",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Ü. Işık",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Nurullah Aslan",
        "pos": "GK",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "R. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "İrfan Akgün",
        "pos": "CM",
        "age": 30,
        "valueEUR": 100000,
        "fictionalName": "L. Keskin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Bora Aydınlık",
        "pos": "LW",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "F. Aksoy",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Burak Süleyman",
        "pos": "LW",
        "age": 32,
        "valueEUR": 75000,
        "fictionalName": "A. Koç",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Cihan Kazan",
        "pos": "CM",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "T. Aydın",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yusuf Türk",
        "pos": "ST",
        "age": 28,
        "valueEUR": 75000,
        "fictionalName": "O. Kurt",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Kerem Pala",
        "pos": "CM",
        "age": 27,
        "valueEUR": 25000,
        "fictionalName": "İ. Bayram",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Niyazi Özcan",
        "pos": "RW",
        "age": 22,
        "valueEUR": 25000,
        "fictionalName": "A. Güneş",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ramazan Çevik",
        "pos": "LW",
        "age": 34,
        "valueEUR": 25000,
        "fictionalName": "R. Sağlam",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Uğur Ayhan",
        "pos": "CM",
        "age": 34,
        "valueEUR": 25000,
        "fictionalName": "O. Güzel",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "İsmail Erdoğan",
        "pos": "RB",
        "age": 33,
        "valueEUR": 25000,
        "fictionalName": "İ. Yıldız",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Berkay İşcan",
        "pos": "ST",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "A. Demir",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Berkin Özgür",
        "pos": "GK",
        "age": 22,
        "valueEUR": 10000,
        "fictionalName": "Y. Zorlu",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Fatih Ok",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Duman",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Jamal Camcı",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Tekin",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Mert Apat",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 79,
        "name": "Miraç Göktürk Özel",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Turan",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Okan Dernek",
        "pos": "CDM",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "U. Mutlu",
        "nationality": "-"
      }
    ]
  },
  "tr2k_ine": {
    "name": "İnegölspor",
    "coach": "İsmail Güldüren",
    "stadium": "İnegöl İlçe Stadı",
    "totalValueEUR": 1050000,
    "players": [
      {
        "no": 58,
        "name": "Abdussamed Karnuçu",
        "pos": "CDM",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "D. Şahin",
        "nationality": "-"
      },
      {
        "no": 71,
        "name": "Mehmet Yılmaz",
        "pos": "RB",
        "age": 31,
        "valueEUR": 100000,
        "fictionalName": "Y. Doğan",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Orhan Aktaş",
        "pos": "LB",
        "age": 32,
        "valueEUR": 100000,
        "fictionalName": "S. Taş",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Taha Recep Cebeci",
        "pos": "RW",
        "age": 20,
        "valueEUR": 100000,
        "fictionalName": "M. Ekinci",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Yusuf Tursun",
        "pos": "CM",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "G. Toprak",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Kaan Akyazı",
        "pos": "LW",
        "age": 21,
        "valueEUR": 75000,
        "fictionalName": "B. Ergin",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Behzat Taha Dede",
        "pos": "CB",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "U. Uçar",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Emre Şeker",
        "pos": "GK",
        "age": 24,
        "valueEUR": 50000,
        "fictionalName": "Ö. Güneş",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Hasan Acar",
        "pos": "CM",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "K. Varol",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Koray Kılınç",
        "pos": "ST",
        "age": 26,
        "valueEUR": 50000,
        "fictionalName": "E. Güzel",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Mete Sevinç",
        "pos": "CB",
        "age": 28,
        "valueEUR": 50000,
        "fictionalName": "Z. Yıldız",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Abdullah Başdere",
        "pos": "LB",
        "age": 19,
        "valueEUR": 25000,
        "fictionalName": "Ş. Kaya",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Efekan Karayazi",
        "pos": "CM",
        "age": 21,
        "valueEUR": 25000,
        "fictionalName": "N. Zorlu",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Emircan Altıntaş",
        "pos": "LW",
        "age": 31,
        "valueEUR": 25000,
        "fictionalName": "H. Kılıç",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Görkem Demirel",
        "pos": "ST",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "C. Arslan",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Kadir Bakırtaş",
        "pos": "CM",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "Ü. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Muratcan Tutal",
        "pos": "LB",
        "age": 20,
        "valueEUR": 25000,
        "fictionalName": "R. Bağcı",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Oğuz Ceylan",
        "pos": "RB",
        "age": 35,
        "valueEUR": 25000,
        "fictionalName": "L. Mutlu",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Erdem Aygül",
        "pos": "CM",
        "age": 25,
        "valueEUR": 10000,
        "fictionalName": "F. Bilgin",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Furkan Sakı",
        "pos": "CB",
        "age": 29,
        "valueEUR": 10000,
        "fictionalName": "A. Özkan",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Harun Tekin",
        "pos": "GK",
        "age": 37,
        "valueEUR": 10000,
        "fictionalName": "T. Bulut",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Kaan Tesneli",
        "pos": "RW",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "O. Polat",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Uğur Çetinkaya",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 10000,
        "fictionalName": "İ. Çakır",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Emre Oğuz",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "D. Sarı",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Kerem Duran",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Çolak",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "Mehmet Efe Çelik",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Şahin",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Salih Kaan Kılıçoğlu",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Doğan",
        "nationality": "-"
      }
    ]
  },
  "tr2k_ser": {
    "name": "Serikspor",
    "coach": "Yusuf Şimşek",
    "stadium": "Serik İsmail Oğan Stadı",
    "totalValueEUR": 1245000,
    "players": [
      {
        "no": 83,
        "name": "Enes Öğrüce",
        "pos": "CM",
        "age": 19,
        "valueEUR": 150000,
        "fictionalName": "M. Polat",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Fatih Yıldırım",
        "pos": "CB",
        "age": 28,
        "valueEUR": 100000,
        "fictionalName": "N. Özkan",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Harun Alpsoy",
        "pos": "CM",
        "age": 29,
        "valueEUR": 100000,
        "fictionalName": "E. Yalçın",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Kamil Efe Üregen",
        "pos": "CB",
        "age": 18,
        "valueEUR": 100000,
        "fictionalName": "Z. Işık",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Siraç Susancak",
        "pos": "LB",
        "age": 26,
        "valueEUR": 100000,
        "fictionalName": "Ş. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Caner Aktaş",
        "pos": "LW",
        "age": 28,
        "valueEUR": 75000,
        "fictionalName": "Y. Bulut",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ahmet Daniel Akyıldız",
        "pos": "ST",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "E. Taş",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Alihan Erdoğan",
        "pos": "CDM",
        "age": 20,
        "valueEUR": 50000,
        "fictionalName": "C. Koç",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Alperen Köşker",
        "pos": "CM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "Ü. Aydın",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Baha Karakaya",
        "pos": "GK",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "N. Ergin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Kadir Ari",
        "pos": "LW",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "U. Şahin",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Maksut Taşkıran",
        "pos": "CM",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "Ö. Doğan",
        "nationality": "-"
      },
      {
        "no": 71,
        "name": "Metin Uçar",
        "pos": "GK",
        "age": 35,
        "valueEUR": 50000,
        "fictionalName": "K. Taş",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Oğuz Yılmaz",
        "pos": "CB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "T. Öztürk",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Sadık Çiftpınar",
        "pos": "CB",
        "age": 33,
        "valueEUR": 50000,
        "fictionalName": "L. Yıldız",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Sertan Yıldız",
        "pos": "CDM",
        "age": 19,
        "valueEUR": 50000,
        "fictionalName": "F. Kaya",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Şahin Fıstıkcı",
        "pos": "RW",
        "age": 31,
        "valueEUR": 50000,
        "fictionalName": "A. Zorlu",
        "nationality": "-"
      },
      {
        "no": 43,
        "name": "Abdullah Balıkuv",
        "pos": "LB",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "T. Kılıç",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Erhan Çelenk",
        "pos": "LW",
        "age": 37,
        "valueEUR": 25000,
        "fictionalName": "İ. Ergin",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Emre Can Atila",
        "pos": "CM",
        "age": 30,
        "valueEUR": 10000,
        "fictionalName": "D. Uçar",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Sadık Baş",
        "pos": "RW",
        "age": 32,
        "valueEUR": 10000,
        "fictionalName": "Y. Güneş",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Orkhan Tufan",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Varol",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yusuf İslam Atay",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Güzel",
        "nationality": "-"
      }
    ]
  },
  "tr2k_isk": {
    "name": "İskenderunspor",
    "coach": "Görkem Öncü",
    "stadium": "5 Temmuz Stadyumu",
    "totalValueEUR": 700000,
    "players": [
      {
        "no": 28,
        "name": "Baran Aksaka",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 100000,
        "fictionalName": "C. Şahin",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Cengizhan Şarli",
        "pos": "GK",
        "age": 25,
        "valueEUR": 100000,
        "fictionalName": "Ü. Doğan",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Hüseyin Biler",
        "pos": "RB",
        "age": 24,
        "valueEUR": 100000,
        "fictionalName": "B. Işık",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mustafa Kapı",
        "pos": "CM",
        "age": 24,
        "valueEUR": 75000,
        "fictionalName": "U. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Sevan Albay",
        "pos": "ST",
        "age": 21,
        "valueEUR": 50000,
        "fictionalName": "Ö. Keskin",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ulaş Yılmaz",
        "pos": "CDM",
        "age": 23,
        "valueEUR": 50000,
        "fictionalName": "G. Taş",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "İsmail Yaşar",
        "pos": "LW",
        "age": 18,
        "valueEUR": 50000,
        "fictionalName": "B. Ekinci",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Efe Geçili",
        "pos": "CAM",
        "age": 24,
        "valueEUR": 25000,
        "fictionalName": "U. Toprak",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Erbay Eker",
        "pos": "CB",
        "age": 35,
        "valueEUR": 25000,
        "fictionalName": "Ş. Kurt",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Hüseyin İçlek",
        "pos": "CB",
        "age": 23,
        "valueEUR": 25000,
        "fictionalName": "N. Bayram",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Talha Erdoğan",
        "pos": "CAM",
        "age": 26,
        "valueEUR": 25000,
        "fictionalName": "H. Önal",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ömer Gür",
        "pos": "RB",
        "age": 32,
        "valueEUR": 25000,
        "fictionalName": "A. Polat",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Ali Gücenmez",
        "pos": null,
        "age": 18,
        "valueEUR": 10000,
        "fictionalName": "T. Çakır",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Berkay Güverçinci",
        "pos": "RW",
        "age": 20,
        "valueEUR": 10000,
        "fictionalName": "O. Sarı",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Furkan Enes Uyar",
        "pos": "LB",
        "age": 19,
        "valueEUR": 10000,
        "fictionalName": "H. Kaya",
        "nationality": "-"
      },
      {
        "no": 1,
        "name": "Muhammet Eren Kazancı",
        "pos": "GK",
        "age": 23,
        "valueEUR": 10000,
        "fictionalName": "C. Zorlu",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Necati Gench",
        "pos": "LB",
        "age": 26,
        "valueEUR": 10000,
        "fictionalName": "Ş. Duman",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Eymen Emir",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "N. Tekin",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Mehmet Ali Eğe",
        "pos": "CAM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "H. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "İhsan Çirkin",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "C. Turan",
        "nationality": "-"
      }
    ]
  },
  "tr2k_alt": {
    "name": "Altınordu FK",
    "coach": null,
    "stadium": null,
    "totalValueEUR": 0,
    "players": [],
    "status": "WITHDRAWN_RELEGATED",
    "note": "2026/27 sezonunda ligden çekildi ve 10 Temmuz 2026'da TFF tarafından 3. Lig'e düşürüldü; Kırmızı Grup fikstürü 17 aktif takımla oynanmaktadır."
  }
};

/**
 * Source: tff_3lig_grup1_2026_27_94cf3402.json (18 clubs, 494 players)
 */
export const TR_3_LIG_1_2026_JSON: Record<string, TurkeyLower2026RawClub> = {
  "tr3g1_ama": {
    "name": "Amasyaspor FK",
    "coach": "Gökhan Ünal",
    "stadium": "12 Haziran Stadı",
    "totalValueEUR": 125000,
    "players": [
      {
        "no": 47,
        "name": "Yusuf Aklan",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "O. Çetin",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Orhan Can Bostan",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Bağcı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yusuf Nacar",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Bulut",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mert Erol",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "K. Ünal",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Fatih Ergen",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "E. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Murat Şevik",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Z. Yalçın",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Hüseyin Can Şavur",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Polat",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Mücahit Çakır",
        "pos": "CB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "R. Çakır",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ali Erkin",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Yıldız",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Bavver Özbahçeci",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ö. Ünal",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Atalay Gürel",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "T. Bağcı",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Buğrahan Bekar",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "H. Bulut",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Muhammet Doğukan Kalkışım",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "C. Polat",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Mikail Olgun",
        "pos": null,
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ü. Çakır",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Muhammet Taha Ağdağ",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Şükrü Göksu Öner",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Aksoy",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Hasan Çelik",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "L. Güzel",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Serdar Eylik",
        "pos": "LW",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "L. Özkan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Muhammed Öztürk",
        "pos": "ST",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "F. Bulut",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Savaş Çakır",
        "pos": "RW",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "T. Zorlu",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Safa Kınalı",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "O. Kılıç",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ahmet Aksakal",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Arslan",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Yunus Emre Kobya",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Çolak",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Muhammet Karahan",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Y. Bağcı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Sefa Turan",
        "pos": "ST",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "S. Mutlu",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 125.000 EUR (19 oyuncu)."
  },
  "tr3g1_bey": {
    "name": "Beykoz Anadoluspor",
    "coach": "Rızvan Şahin",
    "stadium": "Maltepe Hasan Polat Stadı",
    "totalValueEUR": 135000,
    "players": [
      {
        "no": 35,
        "name": "Kurtuluş Yurt",
        "pos": "GK",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "O. Mutlu",
        "nationality": "-"
      },
      {
        "no": 85,
        "name": "Mert Danışmaz",
        "pos": "GK",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "İ. Bilgin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Anıl Can Bozkuş",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Özkan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Beriş",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "E. Mutlu",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Berat Köşker",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Polat",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Görkem Yalçıner",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Çakır",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Dursun Ali Emirhan Topal",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Yıldız",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Alperen Arslan",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "A. Kaya",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Erhan Kara",
        "pos": "LB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Z. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Utku Burak Kunduzcu",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ş. Keskin",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Arda Taşar",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "N. Aksoy",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Enes Hakan Sığırcı",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Birkan Öksüz",
        "pos": "LB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "Z. Toprak",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Rüzgar Derici",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Kurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "İsmail Safa Mestanlar",
        "pos": "LB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Polat",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Oğuzhan Yılmaz",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Çakır",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Abdullah Yıldızer",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "D. Önal",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Savaş Yorulmaz",
        "pos": "CM",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "T. Varol",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Erdem Baytaroğlu",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Öztürk",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Merdan Erdinç",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "M. Caner",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Utku Kayra Yılmaz",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Kaya",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Anıl Emre Yılmaz",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "B. Çetin",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Berat Altındiş",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "S. Kılıç",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Onur Arı",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "M. Arslan",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Alpay Koçaklı",
        "pos": "RW",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "G. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Burak Temir",
        "pos": "RW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "B. Bağcı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mirza Ege Saracoğlu",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "İ. Kaya",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Seyfi Boran Özkan",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ö. Bilgin",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 135.000 EUR (25 oyuncu)."
  },
  "tr3g1_ish": {
    "name": "Büyükçekmece Gücü FK",
    "coach": "Nazım Gülay",
    "stadium": "Alemdağ Stadyumu",
    "totalValueEUR": 50000,
    "players": [
      {
        "no": 1,
        "name": "Boran Güngör",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "A. Taş",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Serkan Polat",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "T. Ekinci",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ege Kulbilge",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Toprak",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Ege Ketahte",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Keskin",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ender Alkan",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "L. Aksoy",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emirhan Verep",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Koç",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Halilcan Doğan",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "A. Aydın",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Kadir Mert Örentepe",
        "pos": "CB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "T. Kurt",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Taha Çavdaroğlu",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Bayram",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Yiğit Canguru",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "İ. Önal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Furkan Yılgın",
        "pos": "LB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "D. Bozkurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Kılıç",
        "pos": "RB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "T. Güzel",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Onur Akdoğan",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "O. Yıldız",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Ada Eseller",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "M. Sağlam",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Yiğit Can Korkmaz",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "A. Şen",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ömer Salihoğlu",
        "pos": "CAM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "T. Duman",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mert Altınöz",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "O. Tekin",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Selim Kayacı",
        "pos": "CM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "İ. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Ahmet Efe Şimşek",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Turan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Erk Eseller",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mustafa Gökdeniz Tost",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Ünal",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Abdurrahman Emek",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "M. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Enes Alp",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "G. Yalçın",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Emre Avan",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Duman",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Ozan Tanaydın",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Tekin",
        "nationality": "-"
      },
      {
        "no": 40,
        "name": "Enes Dilekli",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ş. Sarı",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "İsa Nalbant",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "K. Aksoy",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Ümit Kurt",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Koç",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Buğra Usta",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Z. Aydın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hamza Küçükköylü",
        "pos": "ST",
        "age": 30,
        "valueEUR": 50000,
        "fictionalName": "Ö. Gürsoy",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Recep Gül",
        "pos": "RW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "G. Sarı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "İlker Aslan",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Kurt",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_duz": {
    "name": "Düzcespor",
    "coach": "Uğur Balcıoğlu",
    "stadium": "İştirak Düzce Şehir Stadı",
    "totalValueEUR": 50000,
    "players": [
      {
        "no": 1,
        "name": "Ersin Aydın",
        "pos": "GK",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "İ. Şahin",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Akil Şakirt",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "D. Doğan",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Arda Doruk Kılıççeken",
        "pos": "CB",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "G. Sağlam",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Emrullah Ertuş",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "S. Ekinci",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Kadir Turhan",
        "pos": "CB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "M. Toprak",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Abdurrahman Ayhanoğlu",
        "pos": "CB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "G. Ergin",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Doğukan Ateş",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "Y. Öztürk",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Emircan Bayrakdar",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Caner",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Onur Seis",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ö. Varol",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Burhan Bülbül",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "D. Zorlu",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Bilal Güney",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Kılıç",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Kaan Onaran",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Arslan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Emirhan Kayar",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mahmut Esat Çelebi",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "G. Bağcı",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Yusuf Enes Çoşkun",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Mutlu",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Enishan Ceylan",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Bilgin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Hakan Akgül",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ö. Özkan",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Ali Alperen Çelik",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ş. Bilgin",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Oğuz Çakıroğlu",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "B. Kılıç",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Taha Yusuf Sarı",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Arslan",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Samet Bulut",
        "pos": "ST",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "M. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Özcan Yaşar",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "G. Turan",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Caner Doğan",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "H. Şahin",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Ömer Faruk Uzun",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Ünal",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Batuhan Kurt",
        "pos": "ST",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "Ş. Özkan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berat Yavuz",
        "pos": "ST",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "K. Yalçın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Sinan Bahar",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Çolak",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 50.000 EUR (29 oyuncu)."
  },
  "tr3g1_fat": {
    "name": "Fatsa Belediyespor",
    "coach": "Ahad Kömürlüoğlu",
    "stadium": "Fatsa İlçe Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Erdem Çakaltarla",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Z. Bilgin",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Mustafa Gürbüz",
        "pos": "GK",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Ü. Turan",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Yasin Ayan",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "N. Bulut",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emre Tosun",
        "pos": "CB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "E. Işık",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Oruç Yılmaz",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "C. Çakır",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Fatih Onay",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Sarı",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Metin Nilifırka",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Çolak",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Kerem Hayta",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "E. Ekinci",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Serkan Yeşilyurt",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "C. Aydın",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ali Ayberk Selvili",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Aksoy",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Erdem Çalık",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Koç",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Berat Satır",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Aydın",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Muhammet Fatih Karasu",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Kurt",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Umut Kerem Yeşil",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "G. Bayram",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Alp Huy",
        "pos": "CM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "B. Önal",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Kayra Elmalı",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "İbrahim Topaloğlu",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ö. Öztürk",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Osman Işıklı",
        "pos": "CM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "K. Caner",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Halil İbrahim Pekşen",
        "pos": "RW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "E. Sağlam",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Arda Köksal",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "B. Polat",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Can Vural",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "S. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Hasan Alp Altınoluk",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "R. Kaya",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Kayrahan Yılmaz",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Güzel",
        "nationality": "-"
      },
      {
        "no": 71,
        "name": "Arda Kaya",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Kılıç",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ulaş Şimşek",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ö. Eser",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Alperen Gündoğdu",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Bilgin",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_gal": {
    "name": "Galata SK",
    "coach": "Şaban Yıldırım",
    "stadium": "Beyoğlu Stadı",
    "totalValueEUR": 120000,
    "players": [
      {
        "no": 70,
        "name": "Kaan Mert Vardar",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "K. Taş 1",
        "nationality": "-"
      },
      {
        "no": 95,
        "name": "Edis Köksaldı",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Eser",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Yiğit İfet Has",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Polat",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Muharrem Öner",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "F. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Demir Mermerci",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "A. Yalçın",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Cihangir Çağlıyan",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "T. Işık",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Doğan Çamlı",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "H. Koç",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Aziz Aksoy",
        "pos": "RB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "F. Doğan",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Bartu Ermiş",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Ünal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Boray Türbedar",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Gürsoy",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Can Bartu Çığır",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "S. Zorlu",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ahmed Safa Ateş",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Sarı",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Sercan Kaya",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Y. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Berkay Kençtemur",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Doğan",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Abdülmecid Dönmez",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "F. Taş",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Ali Özdemir",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Y. Taş",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Ömer Turan",
        "pos": "CAM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "R. Önal",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Ökkeş Karaoğlu",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "H. Turan",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Muhammet Ali Apaydın",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Eser",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Enes Bal",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Ünal",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Yıldıray Koçal",
        "pos": "ST",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "R. Gürsoy",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Azad Demir",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Yalçın",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Arda Çeşmebaşı",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Işık",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Deha Bayramoğlu",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "A. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Muhammed Said Sipahiler",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Keskin",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Ethem Eren Vardar",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Aksoy",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Hasan Hüseyin Öztürk",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "İ. Koç",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 120.000 EUR (22 oyuncu)."
  },
  "tr3g1_gol": {
    "name": "Gölcükspor",
    "coach": "Yusuf Tokuş",
    "stadium": "Gölcük Şehir Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Mert Can Tunca",
        "pos": "GK",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Ş. Mutlu",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Servet Gaburga",
        "pos": "GK",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "R. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Abdulsamet Demirtürk",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Özkan",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Emir Kaan Baş",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Bulut",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Erdin Üzer",
        "pos": "CB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "D. Bilgin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "İbrahim Demirer",
        "pos": "CB",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "Y. Özkan",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Atakan Kargoğlu",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Sarı",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Umut Karataş",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Emir Can Yusuf",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Sezer",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Kuban Altunbudak",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Z. Demir",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Furkan Taştemir",
        "pos": "CDM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Ö. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Eren Yavuz",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "K. Bağcı",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Olcay Meydan",
        "pos": "CM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "H. Tekin",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Emirhan Durmuş",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Burak Başkaya",
        "pos": "CAM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "H. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Arif Ensar Aksoy",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Şahin",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Umut Doğdu",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "L. Ünal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Eyüp Ensar Bozkurt",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "R. Ünal 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Fatih Gümüşel",
        "pos": "CM",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "L. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Efe Güloğlu",
        "pos": null,
        "age": 21,
        "valueEUR": null,
        "fictionalName": "F. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Subaşı",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Efkan Kargoğlu",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Keskin",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Sercan Tüktaş",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Azat Çakar",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Hamza Selen",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Yalçın",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Orhan Yüksel",
        "pos": "ST",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Ü. Çolak",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_ink": {
    "name": "İnkılap FSK",
    "coach": "Zeki Ersoy",
    "stadium": "Ömerli Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Çağan Yılmazer",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "E. Bulut",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Kubilay Altunay",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Z. Polat",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Emre Çiğdem",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ş. Çakır",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ahmet Durmuşoğlu",
        "pos": "LB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "N. Sarı",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Süleyman Emre Atalı",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Çolak",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Emrah Taysi",
        "pos": "CB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "S. Bulut",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Rüstem Yiğit Yıkılmaz",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Şen",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Muhammed Enes Doğan",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "B. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 47,
        "name": "Ertuğrul Gazi Demirel",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Batuhan Güner",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Şen",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Tugay Gündem",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "N. Duman",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Berkay Özdeniz",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "E. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berk Demirtaş",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Caner 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Berke Açan",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ş. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mustafa Sezai Gülmez",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ömer Bozan",
        "pos": "CAM",
        "age": 39,
        "valueEUR": null,
        "fictionalName": "H. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Doğukan Saral",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "C. Demir 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Berkay Arslan",
        "pos": "CDM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ü. Şen 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Hasan Şen",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Duman 1",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Mutlu Aksu Doğan",
        "pos": "CAM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "L. Tekin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Baran Zan",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Tunahan Güngör",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Turan 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Batuhan Recep Atay",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "T. Eser 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Berkay Tekke",
        "pos": "ST",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "O. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ahmet Demirli",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "A. Işık",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Sarp Ekinci",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "O. Çolak",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Efe Tecimer",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "O. Keskin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Aliasker Toprak",
        "pos": null,
        "age": 24,
        "valueEUR": null,
        "fictionalName": "İ. Aksoy",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Furkan Tütüncü",
        "pos": "LW",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "Ü. Bayram",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yunus Daş",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "T. Toprak",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_kar": {
    "name": "Karabük İdmanyurdu Spor",
    "coach": "Ersin Büyüktepe",
    "stadium": "Dr. Necmettin Şeyhoğlu Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Berat Çelebi",
        "pos": "GK",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "R. Şahin",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Furkan Yasin Çevik",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "U. Zorlu",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Mustafa Kırkıkoğlu",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Uçar",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Berat Can Sebat",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Ekinci",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Muhammed Eren Erdinç",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Y. Aydın",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Tolga Aslan",
        "pos": "RB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "L. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Emirhan Tavukçu",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Z. Çetin",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Semih Kocatürk",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Duman",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "İlker Akar",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Sağlam",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Mert Mehmet Çakmak",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Öztürk",
        "nationality": "-"
      },
      {
        "no": 78,
        "name": "Ahmet Sezer",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Sezer",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Mustafa Yorulmaz",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ü. Tekin",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Osman Boz",
        "pos": "CDM",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mevlüt Han Ekelik",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Bağcı",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Taner Yıldız",
        "pos": "CM",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "İ. Mutlu",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Necdet Burak Okan",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "G. Erdoğan",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Melik Ahmet İpek",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Turan",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Akkaş",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Eser",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Cihan Aydın",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Çetin",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emirhan Korkmaz",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ö. Çetin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Ali Kılınç",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Sezer 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammet Gökmen Öztürk",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "E. Demir 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Özgür Dağdelen",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Z. Şen 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Berkcan Cengiz",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ş. Duman 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Halil İbrahim Kaya",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "N. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Mücahit Emre Sivri",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "L. Korkmaz 2",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Hasan Türkyılmaz",
        "pos": "ST",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "C. Turan 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Kaan Erdoğan",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "Ü. Eser 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Furkan Kılık",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Bilgin 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Umutlu",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Özkan 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_ere": {
    "name": "Karadeniz Ereğli 1980 SK",
    "coach": "Murat Sözkesen",
    "stadium": "Şehit Vefa Karakurdu Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Deniz Aydın",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Y. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Mert Kaya",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Demir 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Ada Çınar Asil",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Şen 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Selman Dibek",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Duman 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mehmet Can Gülerer",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Salih Mert Aksungur",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Cömert Kandemir",
        "pos": "RB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "Ö. Turan 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Berkehan Biçer",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "T. Yılmaz",
        "nationality": "-"
      },
      {
        "no": 59,
        "name": "Vedat Saygı",
        "pos": "LB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "E. Ünal 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerem Demir",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Z. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Rojhat Sağlam",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Koç",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Ahmet Efe Bektaşlı",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "N. Işık 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "İsmail Zobu",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Ergin",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Enginalp Yamaç",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "C. Güzel",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Mehmet Eren Aktaş",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ö. Kılıç",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Onurcan Güler",
        "pos": "CAM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "U. Güneş",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Emirhan Tekgül",
        "pos": "RM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "M. Şahin",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Emir Hakan Patan",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Kurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Çakırlı",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Bayram",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Gökdeniz Kara",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "G. Önal",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Hüseyin Mevlütoğlu",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhammed Kurt",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Tekin",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Yakal Taylan",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ö. Caner",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Serkan Dursun",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Sağlam",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Miraç Asıltekin",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "E. Çetin",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Alperen Duyar",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Caner",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ensar Danışmaz",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Sağlam",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_bul": {
    "name": "Kartal Bulvar Kartalimenspor",
    "coach": "Cemal Aykut Şenkul",
    "stadium": "Bulvar Mimar Kubilay Köse Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Hakan Aydın",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "E. Bağcı",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Muhammed Emin Çelik",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Mutlu",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Ali Deniz Erdoğan",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "L. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Oğuzhan Turan",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "F. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Serhat Emirler",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Erkin Kocakahya",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Kaan Arslan",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "O. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Berat Aktay",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "İ. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Tahir Derge",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Fatih Kızılay",
        "pos": "RB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "Y. Polat 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ahmet Arda Çakmak",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "S. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Beratcan Ot",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Egehan Gök",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "G. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Deniz Cebeci",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "B. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Can Bayırkan",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Furkan Akın",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ö. Taş 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Kaan Güdü",
        "pos": "CM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "K. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mertkan Cengiz",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "E. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Gülhan Üreyen",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Z. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Çağlar Özel",
        "pos": "LW",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "Ş. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ömer Faruk Uğurlu",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Orkun Kocakahya",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Varol 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Burak Yılmaz",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "C. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Alaattin Öner",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ş. Sezer",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Halit Furkan Kaya",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ahmet Mert Koşar",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Zorlu 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_kuc": {
    "name": "Küçükçekmece Sinopspor",
    "coach": "Korhan Özen",
    "stadium": "Küçükçekmece 100. Yıl Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 21,
        "name": "Ensar Akdağ",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Bayram",
        "nationality": "-"
      },
      {
        "no": 57,
        "name": "Kaan Ün",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Önal",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kaan Atakan",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "G. Bozkurt",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kıvanç Koral",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "B. Öztürk",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Emir Aydın",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Caner",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Efe Can Baran",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ö. Sağlam",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Buğrahan Karslı",
        "pos": "CB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "T. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Emir Mustafa Vuruşaner",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Mehmet Can Kocabaş",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Enes İlhan",
        "pos": "LB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Burak Can Alakuş",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Y. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Bora Çuha",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Oğuz Aksoy",
        "pos": "CDM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "M. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Tugay Yıldırım",
        "pos": "CM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "G. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Fatih Mert Çırtlık",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Emre Oymak",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "U. Polat 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Hakan Erçelik",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ö. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Kerem Yorulmaz",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "K. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ömer Gücel",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "E. Çolak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emir Can Aksu",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Z. Şahin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Enes Artun Azak",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Doğan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hüseyin Afkan",
        "pos": "CAM",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "N. Taş 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Alişan Durmuş",
        "pos": "LW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "H. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Atalay Yıldırım",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "C. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Doğanay Avcı",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Ahmet Gökbayrak",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "G. Çetin",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Hazarhan Karaca",
        "pos": "LW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "F. Öztürk",
        "nationality": "-"
      },
      {
        "no": 91,
        "name": "Yusuf Ensar Kaya",
        "pos": "ST",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ü. Yıldız",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Doruk Çavuş",
        "pos": "LW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Y. Varol",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Önder Selimoğlu",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Yıldız 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_ord": {
    "name": "Orduspor 1967 SK",
    "coach": "Cahit Erçevik",
    "stadium": "Yeni Ordu Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Mehmet Yağmur",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "M. Yıldız",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Onur Güney",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "İ. Uçar",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Emircan Dinar",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "A. Caner",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Yiğit Utku Gök",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Çolak",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Mustafa Emre Can",
        "pos": "LB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Ö. Arslan",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Samet Güneş",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ü. Önal",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Nihat Koç",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Arslan",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Emre Hürcan",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Y. Şen",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Barış Gün",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Duman",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Atakan Aybastı",
        "pos": "RB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "H. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Egehan Şensoy",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "K. Korkmaz",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Recep Metin",
        "pos": "CDM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "L. Kılıç",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Oğulcan İnanç",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "F. Arslan",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Fatih Ergen",
        "pos": "CDM",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "O. Demir 2",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Doğancan Aynacı",
        "pos": "CDM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "İ. Şen 2",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mustafa Efe Berber",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "D. Duman 2",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Gökdeniz Şensoy",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Tekin 2",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Berat Fidan",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Erdoğan 2",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Uğur Kurt",
        "pos": "CAM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "M. Turan 2",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Yiğit Tiryaki",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Eser 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Taha Yasin Ev",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "B. Ünal 2",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Berat Kalkan",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Gürsoy 2",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Gökberk Efe",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ö. Yalçın 2",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Ferdi Güzelsu",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Işık 2",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Hasan Gündoğdu",
        "pos": "RW",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "E. Yılmaz 2",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Taha Balsu",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Z. Keskin 2",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Abdullah Soğucak",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ş. Aksoy 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_paz": {
    "name": "Pazarspor",
    "coach": "Ramazan Öztürk",
    "stadium": "Pazar İlçe Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Dursun Miraç Vural",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "F. Koç 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Eren Girgin",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Alperen Çağlayan",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "T. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Volkan Genç",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Yusuf Işık",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "İ. Önal 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Erencan Uçak",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Emre Akgün",
        "pos": "CB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "Y. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Eren Türkkal",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "S. Caner 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Aykut Civelek",
        "pos": "LB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "M. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Abdullah Şahin",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "G. Çetin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Eren Bayar",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Çakır",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Serhat Hazır",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Güneş",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Erhan Şengül",
        "pos": "CM",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Ö. Şen 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Mete Han Genç",
        "pos": "CDM",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "K. Duman 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Can Efe Bozacı",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "D. Aydın",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhammed Baltacı",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Özkan",
        "nationality": "-"
      },
      {
        "no": 89,
        "name": "Berat Kartal",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Sarı",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Soner Aykurt",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "U. Kılıç",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Aziz Demir",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Seçkin Batuhan Fırıncı",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "G. Doğan",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Gökdeniz Karahan",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Demir",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Ata Kurtuluş",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "B. Zorlu",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Cengiz Özuslu",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Toprak",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Denizalp Özdemir",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "F. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Efe Sayhan",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Zorlu",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Abdussamed Saymaz",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Sezer",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_sil": {
    "name": "Silivrispor",
    "coach": "Kadir Kar",
    "stadium": "Müjdat Gürsü Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Onur Alp Sarman",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Turan 3",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "İlker Terzi",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Bulut 2",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Miraç Yaman Karakaş",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "A. Işık 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Onur Yıldırım",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Atakan Aksoy",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Sarı 2",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Enes An",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "M. Çolak 2",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Özkan Zileli",
        "pos": "CB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "D. Koç 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Mertcan Akkaya",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Y. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Fatih Mankır",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "S. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Yusuf Saitoğlu",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Mehmet Aydın",
        "pos": "CDM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "G. Önal 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Baran Işık",
        "pos": "CDM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "B. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Bilal Musa Şentürk",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Emirhan Türkmen",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ö. Caner 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Abdussamet Yılmaz",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "B. Sezer",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "İbrahim Aksu",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Said Can Açıkalın",
        "pos": "CAM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Z. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Salih Sebetci",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ş. Demir 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Efe Baran Kara",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Şen 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Hafız Görkem Vardar",
        "pos": "LW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "G. Kaya",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Umut Aydın",
        "pos": "ST",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "L. Öztürk",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mustafa Karaman",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Efe Eriş",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Turan 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Yasin Atiş",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Çetin",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Muhammed İlham Mallayev",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Eray Pazar",
        "pos": "ST",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "İ. Demir",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_tok": {
    "name": "Tokat Belediyespor",
    "coach": "Fuat Erarslan",
    "stadium": "Tokat Gaziosmanpaşa Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 24,
        "name": "Abdullah Özçelik",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Kılıç 2",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Kadem Yaşar",
        "pos": "GK",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "O. Arslan 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Baver Kuçkar",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "F. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Mehmet Albayrak",
        "pos": "CB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "D. Bağcı 2",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Efe Oktar",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Mutlu 2",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Ali Sefer",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Bilgin 2",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Serhat Ahmetoğlu",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "İ. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Mustafa Tarık Obut",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Seyit Ahmet Altın",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Y. Işık 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Murat Ünlüer",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "S. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Yusuf Kara",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "İlbey İnanç Çekiç",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "G. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Eren Özdemir",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "B. Koç 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Osman Çalış",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Volkan Diyenli",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ö. Kurt 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Abdullah Demir",
        "pos": null,
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Bayram 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Can Özer",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Önal 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Gezer",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Z. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Samed Karakoç",
        "pos": "CAM",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "R. Bozkurt",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Yiğit Kotan",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "U. Ekinci",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Deniz Pala",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "H. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Berkay Görmez",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "C. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Eray Uysal",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ü. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Fatih Dalgıç",
        "pos": "RW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "Y. Kurt",
        "nationality": "-"
      },
      {
        "no": 45,
        "name": "Gökdeniz Varol",
        "pos": "ST",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "L. Şen 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Alperen Öztaş",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Duman 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Gürkan Varlık",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Tekin 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g1_yal": {
    "name": "Yalova FK 77 SK",
    "coach": "Sinan Yücer",
    "stadium": "Yalova Atatürk Stadyumu",
    "totalValueEUR": 75000,
    "players": [
      {
        "no": 1,
        "name": "Mustafa Çalışkan",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ö. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Enes Kalyoncu",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Kaan Sarman",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Altuğ Tınaz",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Z. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ömer Efe Ecin",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ş. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Umut Can Aslan",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Muhammed Efe Küçük",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Polat 1",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Gençer Cansev",
        "pos": "CB",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "C. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Çağatay Furkan Kafkas",
        "pos": "CB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ü. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "İsmail Kayalı",
        "pos": "RB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "R. Çolak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Metehan Kurt",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Rıdvan Özdemir",
        "pos": "CDM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "F. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mehmet Emir Danış",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "A. Taş 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Diyar Kılıççeken",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Cuma Menize",
        "pos": "CAM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "O. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Yusuf Can Karademir",
        "pos": "CAM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "İ. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 49,
        "name": "Yusuf Yucer",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Kuzey Biçer",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Y. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Esat Narin",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Varol 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Oguzhan Sivrikaya",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "M. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Kubilay Yilmaz",
        "pos": "ST",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "G. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Osman Katipoğlu",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Bünyamin Dalkılıç",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Bora Alp Yüksel",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ö. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Enes Şenyiğit",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "K. Arslan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ayaz Yükseloğlu",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Efe Pekdemir",
        "pos": "ST",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Z. Bağcı 1",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 75.000 EUR (32 oyuncu)."
  },
  "tr3g1_zon": {
    "name": "Zonguldakspor FK",
    "coach": "Ali Çalış",
    "stadium": "Karaelmas Kemal Köksal Stadyumu",
    "totalValueEUR": 110000,
    "players": [
      {
        "no": 1,
        "name": "Bilal Karataş",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "O. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Osman Topçu",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Yusuf Mert Aydın",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "D. Turan 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Hakan Çinemre",
        "pos": "CB",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Y. Eser 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Necmican Cebeci",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Taş",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Umut Ayar",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "M. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Ahmet Gülay",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Sabahattin Emir Boz",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Işık 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Doğukan Nelik",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "U. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Enes Can Olcay",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Keskin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kağan Topçu",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Berkan Ünal",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Koç 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mert Kabasakal",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Aykut Yakut",
        "pos": "CAM",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Ş. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Eren Büyükkaya",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Emre Topçu",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "H. Önal 1",
        "nationality": "-"
      },
      {
        "no": 49,
        "name": "Beraat Doğan Yıldız",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "C. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Ufuk Birdal",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ü. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Yusuf Emre Alyaprak",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "R. Caner 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Fazlı Arda Topkaya",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "L. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Emre Köroğlu",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Bertuğ Bayar",
        "pos": "ST",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "A. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Serhat Baştan",
        "pos": "LW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "T. Demir 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Adem Barkın",
        "pos": "RW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "O. Şen 1",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Anıl Başaran",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "İ. Duman 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Nevzat Bilen",
        "pos": "LW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "D. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Muhammed Leyis Alzın",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Y. Erdoğan 1",
        "nationality": "-"
      }
    ],
    "note": "fmag.tr ek kaynak toplamı: 110.000 EUR (31 oyuncu)."
  }
};

/**
 * Source: tff_3lig_grup2_2026_27_297470dd.json (18 clubs, 53 players)
 */
export const TR_3_LIG_2_2026_JSON: Record<string, TurkeyLower2026RawClub> = {
  "tr3g2_aks": {
    "name": "1922 Akşehirspor",
    "coach": "Emre Özbayer",
    "stadium": "Akşehir Nasrettin Hoca Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": null,
        "name": "Uğur Özder",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "N. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Osman Gümüş",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "H. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Akın Arıcan",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "C. Bilgin 1",
        "nationality": "-"
      }
    ],
    "note": "sporindex.com kulüp sayfası dizinlenmediği için tam kadro doğrulanamadı; golcü listesinden 3 oyuncu eklendi."
  },
  "tr3g2_aln": {
    "name": "Alanya 1221 FSK",
    "coach": "Bulut Ferruhlar",
    "stadium": "Milli Egemenlik Stadyumu",
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_alt": {
    "name": "Altay SK",
    "coach": "Tuna Üzümcü",
    "stadium": "Alsancak Mustafa Denizli Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Ulaş Hasan Özçelik",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ş. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Arhan Deniz",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Kerem Can Göksal",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Demir 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Galip Semih Mendeş",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Şen 1",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Nurullah Efe Kocatürk",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Duman 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Salih Oktay",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "R. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Anıl Serhan Öztürk",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yunus Efe Sarıkaya",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Sarıkaya",
        "nationality": "TUR"
      },
      {
        "no": 5,
        "name": "Sefa Özdemir",
        "pos": "CB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "S. Özdemir-A",
        "nationality": "TUR"
      },
      {
        "no": 20,
        "name": "Mert Yıldırım",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Ahmet Yakup Çoban",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "İbrahim Kıravi",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "İ. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Arif Yanarlı",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Işık 1",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Yiğit Erdem Gençtürk",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Y. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Mert Tiyanşan",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Ali Kızılkuyu",
        "pos": "CAM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "A. Kızılkuyu",
        "nationality": "TUR"
      },
      {
        "no": 33,
        "name": "Özay Hepgüler",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "G. Koç 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "İsa Toygar Ekinci",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Oktay Özdede",
        "pos": "CAM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Sani Gerçek",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ö. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Ahmet Enes Erdem",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "K. Önal 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Kemal Şen",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "E. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Osman Utkan Gülalan",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Z. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Çınar Taha Aydöner",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ş. Caner 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Mehmet Nur Kaymaz",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Efe Pehlivan",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "H. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Caner Baycan",
        "pos": "LW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "C. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Murat Uluç",
        "pos": "ST",
        "age": 45,
        "valueEUR": null,
        "fictionalName": "Ü. Demir 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Mehmet Baran Köse",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Şen 1",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Barış Şentürk",
        "pos": "RW",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "L. Duman 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ferhat Öncel",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Tekin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Deniz Kadah",
        "pos": "ST",
        "age": 40,
        "valueEUR": null,
        "fictionalName": "A. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ünal Alihan Kavlak",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "T. Turan 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mehmet Onur Yıldız",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Eser 1",
        "nationality": "-"
      }
    ],
    "note": "Kadro ofsayt.com (Aralık 2026) üzerinden alındı; piyasa değerleri kaynakta boş."
  },
  "tr3g2_ayv": {
    "name": "Ayvalıkgücü Belediyespor",
    "coach": "Mehmet Yıkılmazdağ",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_bal": {
    "name": "Balıkesirspor",
    "coach": "Cem Kavçak",
    "stadium": "Balıkesir Atatürk Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 10,
        "name": "Emre Gemici",
        "pos": "ST",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "Ü. Bozkurt 1",
        "nationality": "-"
      }
    ],
    "note": "Tam kadro doğrulanamadı; sporindex.com üzerinden Emre Gemici doğrulandı."
  },
  "tr3g2_big": {
    "name": "Bigaspor",
    "coach": "Cüneyt Aytürk",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_buc": {
    "name": "Bucaspor 1928",
    "coach": null,
    "stadium": "Yeni Buca Stadyumu",
    "totalValueEUR": null,
    "players": [],
    "note": "Yasin Güleryüz 1 Aralık 2026'da istifa etti; yeni teknik direktör ve tam kadro doğrulanamadı."
  },
  "tr3g2_byd": {
    "name": "Bursa Yıldırımspor",
    "coach": "Fazlı Tan",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_den": {
    "name": "Denizli İdman Yurdu 1959",
    "coach": "Gökhan Kaynak",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_eaa": {
    "name": "Eskişehir Anadolu SF",
    "coach": "Özcan Sert",
    "stadium": "Osmangazi Üniversitesi Futbol Sahası",
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_esk": {
    "name": "Eskişehirspor",
    "coach": "Hakan Şapcı",
    "stadium": "Prof. Dr. Fethi Heper Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": null,
        "name": "Eren Damar",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "Ş. Sezer 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Okumuş",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "N. Demir 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Tangeldi",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Şen 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Osman Arslantaş",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "C. Duman 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Fırat Sarı",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "Ş. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Sarıkaya",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "N. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Sarper Çağlar",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "H. Özkan 1",
        "nationality": "-"
      }
    ],
    "note": "Tam kadro doğrulanamadı; 19 Aralık 2026 kamp kadrosu haberinden 7 oyuncu eklendi."
  },
  "tr3g2_eti": {
    "name": "Etimesgutspor",
    "coach": "Aykan Atik",
    "stadium": null,
    "totalValueEUR": 190000,
    "players": [
      {
        "no": null,
        "name": "Hasan Kılıç",
        "pos": null,
        "age": null,
        "valueEUR": 190000,
        "fictionalName": "T. Caner 1",
        "nationality": "-"
      }
    ],
    "note": "Tam kadro doğrulanamadı; Flashscore üzerinden Hasan Kılıç (190.000 EUR) doğrulandı."
  },
  "tr3g2_tir": {
    "name": "Gaziemir GOG",
    "coach": "Ulaş Şırlancı",
    "stadium": "Bornova Aziz Kocaoğlu Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": null,
        "name": "Mustafa Çalışkan",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "N. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Miraç Furkan Türközü",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "H. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Işıkcan Koca",
        "pos": null,
        "age": null,
        "valueEUR": null,
        "fictionalName": "C. Mutlu 1",
        "nationality": "-"
      }
    ],
    "note": "Tam kadro doğrulanamadı; sporindex.com golcü listesinden 3 oyuncu eklendi."
  },
  "tr3g2_bur": {
    "name": "Gemlik Sümerbey",
    "coach": "Mesut Çaytemel",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_ksk": {
    "name": "Karşıyaka SK",
    "coach": "Zafer Uysal",
    "stadium": "Alsancak Mustafa Denizli Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": null,
        "name": "Ababacar Sarr",
        "pos": "LW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ü. Varol 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Wes McDonald",
        "pos": "LW",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "R. Güzel 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mohamed Mbaye",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "L. Yıldız 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yoane Lasme",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "F. Kaya 2",
        "nationality": "-"
      }
    ],
    "note": "Tam kadro doğrulanamadı; fmag.tr (15 Aralık 2026) üzerinde listelenen 4 oyuncu eklendi."
  },
  "tr3g2_kep": {
    "name": "Kepezspor",
    "coach": "Serkan Söğüt",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_sok": {
    "name": "Söke 1970",
    "coach": "Mustafa Ali Gözlükaya",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Tam kadro ve stadyum açık kaynaklardan doğrulanamadı."
  },
  "tr3g2_usa": {
    "name": "Uşakspor",
    "coach": "Engin Dursun",
    "stadium": null,
    "totalValueEUR": null,
    "players": [],
    "note": "Engin Dursun Aralık 2026'da beklenen/yeni görevlendirme; tam kadro ve stadyum doğrulanamadı."
  }
};

/**
 * Source: tff_3lig_grup3_2026_27_d6e8c423.json (18 clubs, 460 players)
 */
export const TR_3_LIG_3_2026_JSON: Record<string, TurkeyLower2026RawClub> = {
  "tr3g3_sil": {
    "name": "1964 Silifke SK",
    "coach": "Abdullah Halman",
    "stadium": "Silifke İlçe Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 13,
        "name": "Umut Kılıç",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Ahmet Sabri Fener",
        "pos": "GK",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "M. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Çağrı Güney",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Demir 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ege Asım Duyar",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Şen 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Talha Gök",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Duman 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Batuhan Öztürk",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ö. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Emre Karataş",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "K. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Cumali Turhan",
        "pos": "LB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "E. Turan 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Ekrem Çalışanlar",
        "pos": "LB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "Z. Eser 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Yıldırım",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ş. Ünal 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Fırat Aras",
        "pos": "RB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "N. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mustafa Uslu",
        "pos": "RB",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "H. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Yusuf Yiğit Ünal",
        "pos": "CM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "C. Işık 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Şevki Çoban",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Aygün Duman",
        "pos": "CDM",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "R. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Emir Tunalı",
        "pos": null,
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Utkucan Boğa",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Şahin 2",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Burak Martin",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Doğan 2",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Arda Özkan",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Y. Taş 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kadir Baha Bortaş",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "S. Ekinci 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yiğit Sarp Kılınç",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "M. Toprak 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "İlker Ünver",
        "pos": "CAM",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "G. Ergin 2",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "İslam Aydın",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Uçar 2",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Selahattin Torbacı",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "U. Güneş 2",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Abdullah Öner",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ö. Varol 2",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Muhammet Ali Dedik",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "K. Güzel 2",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Olcay Atmaca",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Mehmet Şıralı",
        "pos": "ST",
        "age": 44,
        "valueEUR": null,
        "fictionalName": "U. Demir 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Bekircan Çoban",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ş. Zorlu 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Burak Özduman",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Kılıç 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_ada2": {
    "name": "Adana Adaletgücü Spor",
    "coach": "Cenk Laleci",
    "stadium": "Ali Hoşfikirer Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 13,
        "name": "Gürkan Yamak",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Önal 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Ender Güneş",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Seyit Alperen Ayyıldız",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "L. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Ahmet Cem Abaş",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Caner 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Engin Reşat Toğaçar",
        "pos": null,
        "age": 22,
        "valueEUR": null,
        "fictionalName": "A. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Sefa Akın Başıbüyük",
        "pos": "LB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "T. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Abdullah Güler",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Sezer 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berkehan Erol",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Demir 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Burak Avşar",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Şen 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Samican Keskin",
        "pos": "CM",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "Y. Duman 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Mustafa Hakan Demir",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Sefa Etöz",
        "pos": "CM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "M. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Talha Bora Gökburun",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "G. Turan 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Hüseyin Gündüz",
        "pos": "CAM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "B. Eser 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Mustafa Emin Şiran",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Ferhat Delidere",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ö. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 63,
        "name": "Yusuf Yüksekyayla",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "K. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Özgür Nasuh",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Işık 1",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Hami Diri",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Z. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Samet Eker",
        "pos": "RW",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "Ş. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yunus Nas",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "N. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yılmaz Can Taşkıran",
        "pos": "RW",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "H. Koç 1",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Görkem Dalmaz",
        "pos": "RW",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "C. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Kerem Can Meşe",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Kurt 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Serkan Kıvanç Şire",
        "pos": "LW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Bayram 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_ada": {
    "name": "Adanaspor",
    "coach": "Volkan Öztürk",
    "stadium": "Yeni Adana Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 31,
        "name": "Koray Anlar",
        "pos": "GK",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "İ. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 79,
        "name": "Saffet Vehbi Urhan",
        "pos": "GK",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "D. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Mustafa Talha Öz",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Mirac Akay",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Polat 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ömer Faruk Gökalp",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Bilal Zirak",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "G. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Arda Bulca",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ulaş Uzun",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Şahin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mesut İncekara",
        "pos": "LB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Doğan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Sefa Kaya",
        "pos": "RB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "N. Aksoy 2",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Muhammed Tap",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "E. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Serdar Yakıcı",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Z. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Deniz Devrim Özcan",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ş. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Görkem Gökçe",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "N. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Çağan Gediktaş",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Türker Kaplan",
        "pos": "CM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "C. Varol 1",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Ayaz Kestir",
        "pos": "CAM",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "Ü. Güzel 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Can Gürsoy",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mehmet Taşçı",
        "pos": "RW",
        "age": 16,
        "valueEUR": null,
        "fictionalName": "L. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Deniz Eşer",
        "pos": "RW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "F. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Bünyamin Oklu",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "A. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Kürşad Duran Şaş",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "T. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Cebeli Baturhan Ünal",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "İsmail Solmaz",
        "pos": "LW",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "İ. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Mücahit Beliren",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "D. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Bartu Büyüköztürk",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hasan Andaç Diyar",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Özkan 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_agr": {
    "name": "Ağrı 1970 SK",
    "coach": "Namık Altunsoy",
    "stadium": "Vali Lütfü Yiğenoğlu Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Can Türk",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "H. Eser 1",
        "nationality": "-"
      },
      {
        "no": 29,
        "name": "Ömercan Avci",
        "pos": "GK",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "C. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Emirhan Balarısı",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Atalay Kalma",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Halitcan Hicin",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Işık 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ramazan Karakurt",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "F. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Berkant Yaylan",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Ali Tarkan",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Ertuğrul Usta",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "O. Koç 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Hivan Özkurt",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Aydın 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Taner Çukadar",
        "pos": "RB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "D. Kurt 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yunus Kulazli",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Musa Orak",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "S. Önal 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Yusuf Akdeniz",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "M. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Ali Gündoğdu",
        "pos": "CAM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "G. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Alper Efe Pazar",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "B. Caner 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Üzeyir Kaya",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Bayduhan Taşova",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ş. Güzel 2",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Mustafa Kerim Sözen",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Yıldız 2",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Serkan Gürses",
        "pos": "CDM",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "H. Kaya 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Yaşar",
        "pos": "CAM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "C. Zorlu 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Erpolat",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Kılıç 2",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Alperen Yılmaz",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Arslan 2",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Ahmed Kağan Gürbüz",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "O. Şen 3",
        "nationality": "-"
      },
      {
        "no": 69,
        "name": "İbrahimcan Dursun",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "F. Bağcı 2",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Gökay Eser",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "A. Mutlu 2",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Hüseyin Emir İkiz",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Erdoğan 3",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Doğukan Ay Sarıtaş",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Bağcı 4",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_bit": {
    "name": "Bitlis 1916 FSK",
    "coach": "Bahaddin Güneş",
    "stadium": "Eren Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Mücahit Çıra",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "A. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Eren Kaya",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Koç 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Çolak",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "O. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Ali Kabahasanoğlu",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "İ. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Gürkan Başkan",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Vural Altan",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Y. Önal 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Ayaz Arslan",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Enes Bağdemir",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Alper Uludağ",
        "pos": "CB",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "G. Caner 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Mert Denizli",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "B. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 64,
        "name": "Muhammed Fatih Kunat",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "U. Çetin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Emin Öztürk",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 15,
        "name": "Ali Akkuş",
        "pos": "CDM",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "K. Demir 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Oguzhan Özlesen",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Şen 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Tuğkan Kamışoğlu",
        "pos": "CM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "Z. Duman 1",
        "nationality": "-"
      },
      {
        "no": 37,
        "name": "Efe Kemal Güler",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Okan Toprak",
        "pos": "CDM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "N. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ömer Gümüş",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "H. Turan 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Enes İlkin",
        "pos": "RW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "C. Eser 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Muhammet Arslantaş",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ü. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Stanley Ohawuchi",
        "pos": "ST",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "R. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Mert Çayir",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "L. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Yusuf Efe Saydam",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "F. Işık 1",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Halil Yılmaz",
        "pos": "RW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "A. Yılmaz 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_diy": {
    "name": "Diyarbekirspor",
    "coach": "Sadettin Özer",
    "stadium": "Seyrantepe 2 Nolu Çim Saha",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Alp Köseer",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ş. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 13,
        "name": "Emre Demiroğlu",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Salih Demircan",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "H. Caner 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Emir Koldere",
        "pos": "LB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "C. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Ali Fırat Horasan",
        "pos": "LB",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "Ü. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Şerif Doğan",
        "pos": "RB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "R. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Sefa Karan",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Demir 1",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Mevlüt Çelik",
        "pos": "CB",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "F. Şen 1",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Tarık Furkan Çalışır",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "A. Duman 1",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Bilal Ceylan",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Behiç Baran Ölmezer",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 87,
        "name": "Muhammed Kaplan",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "İ. Turan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yunus Emre Özbilek",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "D. Eser 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Seymen Yağmur",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Furkan Söyler",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Yunus Tarhan",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "M. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 62,
        "name": "Amed İnal",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "G. Işık 1",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Halit Çokyaşar",
        "pos": "CAM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 83,
        "name": "Ozan Resuloğlu",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Keskin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Boran Tütünci",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ö. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Fatih Dinç",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "K. Koç 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammed Umut Özdemir",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "E. Aydın 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Oktay Aydın",
        "pos": "CM",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "Z. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Alper Konuk",
        "pos": null,
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ş. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yunus Emre Atsız",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Önal 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Yusuf Yağmur",
        "pos": "LW",
        "age": 39,
        "valueEUR": null,
        "fictionalName": "H. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Osman Tukul",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "C. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 73,
        "name": "Umut Taniş",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Caner 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Emrullah Sayar",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "R. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Efe Gür",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Çetin 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_erc": {
    "name": "Erciyes 38 FSK",
    "coach": "Adem Çak",
    "stadium": "Atatürk Spor Kompleksi Yan Açık Saha",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Kerem Yandal",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Koç 1",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Yağız Efe Dere",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Mertcan Dağlı",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "M. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Mehmet Eksik",
        "pos": "CB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "G. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Hakan Eren Atabey",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Önal 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Halil Duman",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "U. Bozkurt 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Kemal Çetinkaya",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": 38,
        "name": "Batuhan Özgan",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "K. Caner 1",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Ensar Bilir",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "E. Sağlam 1",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Hüseyincan Kırıkcı",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Çetin 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Utkan Gökçen",
        "pos": "RB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ş. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Güney Gençel",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "N. Demir 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Caner Kaban",
        "pos": "CDM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "H. Şen 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mehmet Tosun",
        "pos": "CAM",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "C. Duman 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Fatih Şanlıtürk",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ü. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Seyit Ali Kahya",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "R. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Burak Efe Arslan",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Turan 1",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Mikail Koçak",
        "pos": "CDM",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "F. Eser 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berke Özçelik",
        "pos": "CAM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "A. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Çağrı Yağız Yasak",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Artun Akçakın",
        "pos": "ST",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "O. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Osman Şahin",
        "pos": "RW",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "İ. Işık 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "İlkay İşler",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "D. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Berkay Ekici",
        "pos": "ST",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "Y. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ali Kılıç",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Aksoy 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_kpr": {
    "name": "Karaköprü Belediyespor",
    "coach": "Ahmet Yavuz",
    "stadium": "Faruk Çelik Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Seyhan Karadaş",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Kaya 3",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Mustafa Erdem Uysal",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Zorlu 3",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Musa Gürel",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "F. Kılıç 3",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Ahmet Enes Akkan",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Tekin 2",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Alperen Erdoğan",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "R. Erdoğan 2",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "İbrahim Başer",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "L. Turan 2",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Metin Peker",
        "pos": "CB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "C. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Süleyman Enes Yıldırım",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Polat 1",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Turhan Orhan",
        "pos": "RB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Furkan Yaşa",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "L. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Hasan Yurtseven",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "F. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Muhammed Emin Yavaş",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "A. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Mehmet Ali Bakar",
        "pos": "CAM",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Yavuz Koç",
        "pos": "CAM",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "O. Taş 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Yusuf Şengüler",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "İ. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Tugay Güner",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Rüstem Patlar",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Y. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Mehmet Sarpkaya",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "S. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Tahsin Yılmaz",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Yavuz Alemdar",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "G. Varol 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Enes Karadeniz",
        "pos": "LW",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "B. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Emirkan Demir",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Muhammet Furkan Kılıç",
        "pos": "LW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "Ö. Kaya 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hulusi Mert Atlı",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Zorlu 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_kar": {
    "name": "Karaman FK",
    "coach": "Özgür Polat",
    "stadium": "Yeni Karaman Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 23,
        "name": "Oğuzhan Yeşilyurt",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "K. Mutlu 3",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Yavuz Ulaş Genç",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "E. Bilgin 3",
        "nationality": "-"
      },
      {
        "no": 31,
        "name": "Orhan İbrahim Güven",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Z. Özkan 3",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Yasin Cengiz",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ş. Bulut 3",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Berat Askan",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "N. Polat 3",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Mustafa Emir Meşe",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Çakır 3",
        "nationality": "-"
      },
      {
        "no": 12,
        "name": "Arda Ertekin",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Sarı 3",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Arda Soylu",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Çolak 3",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Hasan Berke Kayacan",
        "pos": "LB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "N. Koç 2",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Yasin Küçük",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "H. Aydın 2",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Mertcan Aşcı",
        "pos": "LB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "C. Kurt 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Uysal",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Ü. Bayram 2",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Azad Filiz",
        "pos": "CM",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "R. Önal 2",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mehmet Kaan Gündüz",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "L. Bozkurt 2",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Resul Türkkalesi",
        "pos": "CM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "F. Öztürk 2",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Harun Yerlikaya",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Ü. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Emir Çeşme",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Sağlam 2",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Talha Şeker",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "O. Çetin 2",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Melih Eren Uluer",
        "pos": "CAM",
        "age": 17,
        "valueEUR": null,
        "fictionalName": "F. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ahmet Can Gümüş",
        "pos": null,
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Arslan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Erdem Güleç",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "T. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Muhammed Baki Güneri",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "O. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Eren Dalkılıç",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "İ. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Cem Aktaş",
        "pos": "LW",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "D. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Hasan Akpınar",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "Y. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Bedirhan Akbaba",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Fahri Yağız Parlak",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "M. Polat 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Ömer Tuğ",
        "pos": "ST",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "G. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Enes Rıza Asarkaya",
        "pos": "LW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "B. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Batuhan Nizam",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "U. Çolak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Gökdeniz İpek",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ö. Şahin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kaan Cinkara",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "K. Doğan 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_kir": {
    "name": "Kırıkkale FK",
    "coach": "Uğur Kardal",
    "stadium": "Kırıkkale Başpınar Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 37,
        "name": "Hakan Canbazoğlu",
        "pos": "GK",
        "age": 38,
        "valueEUR": null,
        "fictionalName": "Y. Koç 2",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Ömer Bircan Camcı",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "S. Aydın 2",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Enes Yetim",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Kurt 2",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Şahin Şafakoğlu",
        "pos": "CB",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "G. Bayram 2",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Talha Akkaya",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "B. Önal 2",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Efe Can Mete",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "U. Bozkurt 2",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Alperen Bekli",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Öztürk 2",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Metin Polat",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "K. Caner 2",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Berkay Arı",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "E. Sağlam 2",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Hamza Arıkan",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Z. Çetin 2",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Batuhan Tunçay",
        "pos": "CDM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Ü. Yıldız 3",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Kerem Kurşun",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "T. Sağlam 4",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mümin Uyar",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "O. Çetin 4",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Kaan Baysal",
        "pos": "CM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "İ. Sezer 4",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Tunahan Şamdanlı",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "A. Arslan 3",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Furkan Şamil Çetin",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "T. Korkmaz 3",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Baha Kısacık",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "O. Bağcı 3",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Yusuf Tunç",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "F. Eser 2",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Eray Sürül",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Ünal 2",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Güney Sağır",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "T. Gürsoy 2",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Eray Halidi",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Yalçın 2",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Yasin Polat",
        "pos": "LW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Işık 2",
        "nationality": "-"
      },
      {
        "no": 55,
        "name": "Christopher Kröhn",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "D. Yılmaz 2",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "İsmail Cem Kara",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Y. Keskin 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Şimşek",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Aksoy 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Lyamıyaz Karslı",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Koç 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_krs": {
    "name": "Kırşehir FSK",
    "coach": "Ahmet Özen",
    "stadium": "Kırşehir Ahi Stadı",
    "totalValueEUR": 100000,
    "players": [
      {
        "no": 1,
        "name": "Yiğit Yıldız",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "A. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Evra Gülal",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "T. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 35,
        "name": "Efehan Kaptan",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "O. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Metin Esmer",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "İ. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Caner Uzun",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Yunus Emre Köse",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Y. Taş 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Alper Aşkın",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "S. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Muhammet Özkal",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "M. Toprak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Yılmaztürk",
        "pos": "RB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "G. Ergin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yusuf Ali Çakır",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "B. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Mikdat Can Türkmen",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Tayfun Çulha",
        "pos": "CDM",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "Ö. Varol 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Harun Atalay",
        "pos": "CM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "K. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Mustafa Pınarcı",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "E. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 30,
        "name": "Efe Can Saçıkara",
        "pos": "CAM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 48,
        "name": "Arda Abbak",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ş. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Çağdaş Şendur",
        "pos": "CDM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Güney Yılmaz",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "H. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Alperen Akar",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Furkan Güneş",
        "pos": "LW",
        "age": 27,
        "valueEUR": 100000,
        "fictionalName": "Ü. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Musa Bulut",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "R. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Enes Savucu",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 70,
        "name": "Alihan Bel",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "F. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Muhammed Ergin",
        "pos": "RW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "A. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Ozan Can Dursun",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Polat 1",
        "nationality": "-"
      }
    ],
    "note": "sporindex.com kaynağında Furkan Güneş mükerrer kayıtlıydı (9/28/değersiz ve 17/27/100000 EUR); değerli kayıt tutuldu."
  },
  "tr3g3_mye": {
    "name": "Malatya Yeşilyurtspor",
    "coach": "Mehmet Ak",
    "stadium": "Yeni Malatya Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Halil Bağcı",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ş. Bozkurt 3",
        "nationality": "-"
      },
      {
        "no": 32,
        "name": "Ramazan Özkanlı",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "N. Öztürk 3",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Admir Carlos Balat",
        "pos": "GK",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Yıldız 2",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Fadıl Kocaoğlu",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Z. Kaya 2",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Furkan Çolak",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ü. Çetin 3",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Eren Şimşek",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "R. Sezer 3",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Koray Uzun",
        "pos": "CB",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "E. Tekin 1",
        "nationality": "-"
      },
      {
        "no": 44,
        "name": "Yiğit Ulaş",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": 50,
        "name": "Oktay Gürdal",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Ş. Turan 1",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "Mert Göze",
        "pos": "CB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "N. Eser 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Görkem Koca",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Bilgin 2",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Eyüp Değirmenci",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "C. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Mustafa Alşimşek",
        "pos": "CDM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ü. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Cemal Kaya",
        "pos": "CDM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "R. Işık 1",
        "nationality": "-"
      },
      {
        "no": 73,
        "name": "Aykut Sarıdoğan",
        "pos": "CDM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "L. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 81,
        "name": "Ahmet Yağız Mengi",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "İ. Sarı 2",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Ümitcan Ekşi",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Çolak 2",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Kadir Can Gündoğdu",
        "pos": "LW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Şahin 2",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Enes Nalbantoğlu",
        "pos": "LW",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "S. Doğan 2",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Enes Yılmaz",
        "pos": "ST",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "M. Taş 2",
        "nationality": "-"
      },
      {
        "no": 27,
        "name": "Yılmaz Basravi",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "G. Ekinci 2",
        "nationality": "-"
      },
      {
        "no": 39,
        "name": "Tayyib Kanarya",
        "pos": "ST",
        "age": 31,
        "valueEUR": null,
        "fictionalName": "B. Toprak 2",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Emre Furtana",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "U. Ergin 2",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Berkay Kumlu",
        "pos": "RW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Uçar 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Ensar Duman",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "K. Güneş 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_maz": {
    "name": "Mazıdağı Fosfatspor",
    "coach": "Serdar Göçerler",
    "stadium": "Kızıltepe İlçe Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 34,
        "name": "Ali Kırmızıtaş",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Z. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Miraçcan Yavuz",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ş. Sarı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Atakan Şahintürk",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Musa Şahindere",
        "pos": "LB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "H. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Kamil İçer",
        "pos": "CB",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "C. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "İslam Çerioğlu",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ü. Taş 1",
        "nationality": "-"
      },
      {
        "no": 25,
        "name": "Erkam Kömür",
        "pos": "RB",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "R. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Yiğit Epözdemir",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "L. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Mehmet Bağcı",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "F. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Emir Toprak Dinç",
        "pos": "LB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "A. Uçar 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Berke Vural",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "T. Güneş 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Deniz Keskin",
        "pos": "CB",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "O. Varol 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ömer Gündüz",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Bedirhan Salih",
        "pos": "CAM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Mustafa Köroğlu",
        "pos": "CM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "Y. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Emre Eser",
        "pos": "CM",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "S. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Sefa Küpeli",
        "pos": "CM",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "M. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 67,
        "name": "Cihan Canpolat",
        "pos": "CDM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "G. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Furkan Çakar",
        "pos": null,
        "age": 20,
        "valueEUR": null,
        "fictionalName": "B. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Serdar Yiğit",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "U. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Burak Taşdemir",
        "pos": "ST",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Muhlis İstemi",
        "pos": "RW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "K. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Ahmet Teker",
        "pos": "RW",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "E. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 93,
        "name": "Salih Akçay",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Z. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 96,
        "name": "Veysel Aras",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Polat 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Murat Elkatmış",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "N. Çakır 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Furkan Bilden",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "H. Sarı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Umut Dilek",
        "pos": "ST",
        "age": 32,
        "valueEUR": null,
        "fictionalName": "C. Çolak 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_nig": {
    "name": "Niğde Belediyesispor",
    "coach": "Ferit Alper Salgın",
    "stadium": "Niğde 5 Şubat Stadı",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Yağız Çoğlular",
        "pos": "GK",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Mansur Darende",
        "pos": "GK",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 54,
        "name": "Yuşa Tığrak",
        "pos": "GK",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "F. Uçar 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Tunahan Dikişci",
        "pos": "GK",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "A. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Ebrar Yıldırım",
        "pos": "CB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "T. Varol 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Yusuf Balcı",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Emre Öztaş",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "İ. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 41,
        "name": "Ahmet Yalçın Öztürk",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "D. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Berkay Ekmekci",
        "pos": "CB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "Y. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 78,
        "name": "Samet Emlik",
        "pos": "CB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "S. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Emre Yenigül",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "M. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Furkan Uslu",
        "pos": "CDM",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "G. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Bilal Güven",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "B. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Efe Çelik",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "U. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 26,
        "name": "Furkan İncik",
        "pos": null,
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ö. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 51,
        "name": "Samet Erdem Olgaç",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 58,
        "name": "İbrahim Çam",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "E. Bulut 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Bünyamin Bedirhan Yemişçi",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Z. Polat 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Eyüp Can Temiz",
        "pos": "LW",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "Ş. Çakır 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yusuf Atasoy",
        "pos": "ST",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "N. Sarı 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Burak Çolak",
        "pos": "LW",
        "age": 33,
        "valueEUR": null,
        "fictionalName": "H. Çolak 1",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Şahin Uzun",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "C. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Remzi Kolcuoğlu",
        "pos": "ST",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Ü. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 73,
        "name": "Faysal Berdan Kaya",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "R. Taş 1",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Kerem Erener",
        "pos": "RW",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "İbrahim Koca",
        "pos": "ST",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "F. Toprak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Efe Kaan Kayanöz",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "A. Ergin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mert Kurt",
        "pos": "ST",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "T. Uçar 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_osm": {
    "name": "Osmaniyespor FK",
    "coach": "Kenan Aşkan",
    "stadium": "Cevdetiye 1 Nolu Saha",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Mert İslah",
        "pos": "GK",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "İ. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 72,
        "name": "Hüseyin Elma",
        "pos": "GK",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "D. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 2,
        "name": "Burak Yıldız",
        "pos": "RB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "Y. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "İsmail Karakaş",
        "pos": "CB",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "S. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Berke Çelik",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "M. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Ahmet Baha Bilgin",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "G. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 18,
        "name": "Emir Köksal",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "B. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 20,
        "name": "Enes Ertuğrul",
        "pos": "LB",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "U. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 28,
        "name": "Eren Kıryolcu",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ö. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Efekan Kadir Kıran",
        "pos": "RB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "K. Bulut 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yağız Efe Kaya",
        "pos": "LB",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "E. Polat 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Furkan Cöcü",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "C. Gürsoy 2",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Murat Çaydemir",
        "pos": "CM",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "Ü. Yalçın 2",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Muzaffer Efe Asker",
        "pos": "CDM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "R. Işık 2",
        "nationality": "-"
      },
      {
        "no": 65,
        "name": "Çağrı Ortakaya",
        "pos": "CDM",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "L. Yılmaz 2",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Mustafa İnan",
        "pos": "CM",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "F. Keskin 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mehmet Ali Yalçın",
        "pos": null,
        "age": 18,
        "valueEUR": null,
        "fictionalName": "A. Aksoy 2",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mustafa Yılmaz",
        "pos": "RW",
        "age": 27,
        "valueEUR": null,
        "fictionalName": "T. Koç 2",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yakup Alkan",
        "pos": "ST",
        "age": 34,
        "valueEUR": null,
        "fictionalName": "O. Aydın 2",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Çağatay Yılmaz",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "İ. Kurt 2",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Berkecan Çevik",
        "pos": "RW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "D. Bayram 2",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Mustafa Durgun",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Önal 2",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Ömer Şişmanoğlu",
        "pos": "ST",
        "age": 37,
        "valueEUR": null,
        "fictionalName": "S. Bozkurt 2",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Ali Mevran Ablak",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "M. Öztürk 2",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_ym": {
    "name": "Yeni Malatyaspor",
    "coach": null,
    "stadium": "Yeni Malatya Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": null,
        "name": "Talha Garip",
        "pos": "CB",
        "age": null,
        "valueEUR": null,
        "fictionalName": "F. Tekin 2",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Eray Şişman",
        "pos": "LB",
        "age": null,
        "valueEUR": null,
        "fictionalName": "Ü. Bilgin 1",
        "nationality": "-"
      }
    ],
    "status": "RELEGATED_AMATEUR",
    "note": "2026/27 sezonunda ilk 2 maça çıkmadığı için Eylül 2026'da PFDK kararıyla amatör lige düşürüldü; Transfermarkt kaydında sadece 2 oyuncu listelenmektedir."
  },
  "tr3g3_mer": {
    "name": "Yeni Mersin İdmanyurdu",
    "coach": "Nurullah Kaya",
    "stadium": "Mersin Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Emrehan Özçelik",
        "pos": "GK",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "O. Ergin 1",
        "nationality": "-"
      },
      {
        "no": 33,
        "name": "Sertaç Güzel",
        "pos": "GK",
        "age": 36,
        "valueEUR": null,
        "fictionalName": "İ. Uçar 1",
        "nationality": "-"
      },
      {
        "no": 3,
        "name": "Burak Bilgen",
        "pos": "CB",
        "age": 28,
        "valueEUR": null,
        "fictionalName": "D. Güneş 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "Okan Ağrap",
        "pos": "CB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Y. Varol 1",
        "nationality": "-"
      },
      {
        "no": 21,
        "name": "Berkant Alpşanlı",
        "pos": "RB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "S. Güzel 1",
        "nationality": "-"
      },
      {
        "no": 42,
        "name": "Ahmet Tırpancı",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "M. Yıldız 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Ali Yahya Bilgin",
        "pos": "CB",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "G. Kaya 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Özgür Ortaç",
        "pos": "LB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "B. Zorlu 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "İbrahim Kıraç Gündüz",
        "pos": "CM",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "U. Kılıç 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Mesih Kayabaş",
        "pos": "CAM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "Ö. Arslan 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Rohat Ağca",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "K. Korkmaz 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Oğuzhan Erdoğan",
        "pos": "CAM",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "E. Bağcı 1",
        "nationality": "-"
      },
      {
        "no": 14,
        "name": "Arda Işık",
        "pos": "CM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Z. Mutlu 1",
        "nationality": "-"
      },
      {
        "no": 34,
        "name": "Ahmet Dağdevir",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ş. Bilgin 1",
        "nationality": "-"
      },
      {
        "no": 88,
        "name": "Ege Okka",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "N. Özkan 1",
        "nationality": "-"
      },
      {
        "no": 90,
        "name": "Efe Binici",
        "pos": "CM",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "H. Bulut 1",
        "nationality": "-"
      },
      {
        "no": 99,
        "name": "Mehmet Güneş",
        "pos": "CAM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "C. Polat 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Arda Bitirgiç",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "Ü. Çakır 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yasin Yaşar",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "R. Sarı 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yusuf Korkmaz",
        "pos": null,
        "age": 19,
        "valueEUR": null,
        "fictionalName": "L. Çolak 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Yusuf Zahit Kahveci",
        "pos": "CDM",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "F. Şahin 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Kerem Yaşa",
        "pos": "ST",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "A. Doğan 1",
        "nationality": "-"
      },
      {
        "no": 11,
        "name": "Ethem Balcı",
        "pos": "RW",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "T. Taş 1",
        "nationality": "-"
      },
      {
        "no": 17,
        "name": "Sedat Peker",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "O. Ekinci 1",
        "nationality": "-"
      },
      {
        "no": 80,
        "name": "Hüseyin Ekici",
        "pos": "LW",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "İ. Toprak 1",
        "nationality": "-"
      },
      {
        "no": 98,
        "name": "Semih Emir Erdoğan",
        "pos": "RW",
        "age": 24,
        "valueEUR": null,
        "fictionalName": "D. Ergin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hasan Arda Üstündağ",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "Y. Uçar 1",
        "nationality": "-"
      }
    ]
  },
  "tr3g3_yoz": {
    "name": "Yozgat Belediyesi Bozokspor",
    "coach": "Nihat Tinel",
    "stadium": "Yozgat Şehir Stadyumu",
    "totalValueEUR": null,
    "players": [
      {
        "no": 1,
        "name": "Gökhan Siverek",
        "pos": "GK",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "R. Toprak 2",
        "nationality": "-"
      },
      {
        "no": 19,
        "name": "Nurullah Yıldırım",
        "pos": "GK",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "L. Ergin 2",
        "nationality": "-"
      },
      {
        "no": 4,
        "name": "Eyüpcan Delibalta",
        "pos": "CB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "F. Uçar 2",
        "nationality": "-"
      },
      {
        "no": 22,
        "name": "Semih İntepe",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "A. Güneş 2",
        "nationality": "-"
      },
      {
        "no": 24,
        "name": "Halil Karataş",
        "pos": "RB",
        "age": 26,
        "valueEUR": null,
        "fictionalName": "T. Varol 2",
        "nationality": "-"
      },
      {
        "no": 52,
        "name": "Serkan Özenc",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "O. Güzel 2",
        "nationality": "-"
      },
      {
        "no": 53,
        "name": "Caner Taşkıran",
        "pos": "LB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "F. Sezer 1",
        "nationality": "-"
      },
      {
        "no": 60,
        "name": "Özgür Sürer",
        "pos": "RB",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "A. Demir 1",
        "nationality": "-"
      },
      {
        "no": 74,
        "name": "Mert İsmet Aşıcı",
        "pos": "CB",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "T. Şen 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Hakkı Can Aksu",
        "pos": "CB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "O. Duman 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Osman Can Çötür",
        "pos": "CB",
        "age": 25,
        "valueEUR": null,
        "fictionalName": "İ. Tekin 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Reis Talat Akçay",
        "pos": "CB",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "D. Erdoğan 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Samet Acar",
        "pos": "LB",
        "age": 30,
        "valueEUR": null,
        "fictionalName": "Y. Turan 1",
        "nationality": "-"
      },
      {
        "no": 5,
        "name": "İsmail Onur Kalkan",
        "pos": "CM",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "S. Eser 1",
        "nationality": "-"
      },
      {
        "no": 8,
        "name": "Mustafa Eren Gençel",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "M. Ünal 1",
        "nationality": "-"
      },
      {
        "no": 16,
        "name": "Yunusemre Çelik",
        "pos": "CM",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "G. Gürsoy 1",
        "nationality": "-"
      },
      {
        "no": 66,
        "name": "Şamil Başaran",
        "pos": "CAM",
        "age": 29,
        "valueEUR": null,
        "fictionalName": "B. Yalçın 1",
        "nationality": "-"
      },
      {
        "no": 78,
        "name": "Emre Tepegöz",
        "pos": "CM",
        "age": 23,
        "valueEUR": null,
        "fictionalName": "U. Işık 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kerim Erdoğan",
        "pos": "CAM",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "Ö. Yılmaz 1",
        "nationality": "-"
      },
      {
        "no": 6,
        "name": "Abdullah Beytaş",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "K. Keskin 1",
        "nationality": "-"
      },
      {
        "no": 7,
        "name": "Ozan Demirbağ",
        "pos": "ST",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "E. Aksoy 1",
        "nationality": "-"
      },
      {
        "no": 9,
        "name": "Yakup Zorlu",
        "pos": "ST",
        "age": 35,
        "valueEUR": null,
        "fictionalName": "Z. Koç 1",
        "nationality": "-"
      },
      {
        "no": 10,
        "name": "Muhammed Ali Çağlar",
        "pos": "LW",
        "age": 21,
        "valueEUR": null,
        "fictionalName": "Ş. Aydın 1",
        "nationality": "-"
      },
      {
        "no": 23,
        "name": "Alperen Mustafa Gülel",
        "pos": "ST",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "N. Kurt 1",
        "nationality": "-"
      },
      {
        "no": 61,
        "name": "Hasan Karslı",
        "pos": "RW",
        "age": 18,
        "valueEUR": null,
        "fictionalName": "H. Bayram 1",
        "nationality": "-"
      },
      {
        "no": 77,
        "name": "Engincan Duman",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "C. Önal 1",
        "nationality": "-"
      },
      {
        "no": 94,
        "name": "Abdullah Kaygısız",
        "pos": "RW",
        "age": 19,
        "valueEUR": null,
        "fictionalName": "A. Ergin 2",
        "nationality": "-"
      },
      {
        "no": 97,
        "name": "Yavuz Selim Yalçınkaya",
        "pos": "LW",
        "age": 22,
        "valueEUR": null,
        "fictionalName": "R. Öztürk 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Kadir Yağız Karaca",
        "pos": "ST",
        "age": 20,
        "valueEUR": null,
        "fictionalName": "L. Caner 1",
        "nationality": "-"
      },
      {
        "no": null,
        "name": "Mert Emin Şahin",
        "pos": null,
        "age": 17,
        "valueEUR": null,
        "fictionalName": "F. Sağlam 1",
        "nationality": "-"
      }
    ]
  }
};

