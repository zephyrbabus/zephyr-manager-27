import { appStorage } from './appStorage';
import type { Language } from './types';

export const LEGAL_CONSENT_STORAGE_KEY = 'zm27_legal_consent_v1';
export const LEGAL_CONSENT_COOKIE_NAME = 'zm27_consent';
export const LEGAL_CONSENT_VERSION = 1;

export type LegalDocTab = 'terms' | 'privacy' | 'cookies';
export type ConsentDecision = 'accepted_all' | 'rejected_optional' | 'custom';

export interface ConsentPreferences {
  version: number;
  decision: ConsentDecision;
  essential: true;
  preferencesStorage: boolean;
  analyticsStorage: boolean;
  termsAccepted: boolean;
  updatedAt: string;
}

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalDocumentContent {
  tab: LegalDocTab;
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export function createAcceptAllConsent(nowIso = new Date().toISOString()): ConsentPreferences {
  return {
    version: LEGAL_CONSENT_VERSION,
    decision: 'accepted_all',
    essential: true,
    preferencesStorage: true,
    analyticsStorage: true,
    termsAccepted: true,
    updatedAt: nowIso,
  };
}

export function createRejectOptionalConsent(nowIso = new Date().toISOString()): ConsentPreferences {
  return {
    version: LEGAL_CONSENT_VERSION,
    decision: 'rejected_optional',
    essential: true,
    preferencesStorage: false,
    analyticsStorage: false,
    termsAccepted: true,
    updatedAt: nowIso,
  };
}

export function createCustomConsent(
  options: { preferencesStorage: boolean; analyticsStorage: boolean },
  nowIso = new Date().toISOString()
): ConsentPreferences {
  const preferencesStorage = Boolean(options.preferencesStorage);
  const analyticsStorage = Boolean(options.analyticsStorage);
  const decision: ConsentDecision =
    preferencesStorage && analyticsStorage
      ? 'accepted_all'
      : !preferencesStorage && !analyticsStorage
      ? 'rejected_optional'
      : 'custom';
  return {
    version: LEGAL_CONSENT_VERSION,
    decision,
    essential: true,
    preferencesStorage,
    analyticsStorage,
    termsAccepted: true,
    updatedAt: nowIso,
  };
}

export function parseConsentPreferences(raw: string | null): ConsentPreferences | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== LEGAL_CONSENT_VERSION) return null;
    if (
      parsed.decision !== 'accepted_all' &&
      parsed.decision !== 'rejected_optional' &&
      parsed.decision !== 'custom'
    ) {
      return null;
    }
    return {
      version: LEGAL_CONSENT_VERSION,
      decision: parsed.decision,
      essential: true,
      preferencesStorage: Boolean(parsed.preferencesStorage),
      analyticsStorage: Boolean(parsed.analyticsStorage),
      termsAccepted: parsed.termsAccepted !== false,
      updatedAt: typeof parsed.updatedAt === 'string' && parsed.updatedAt ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function loadLegalConsent(
  storage: Pick<Storage, 'getItem'> = appStorage
): ConsentPreferences | null {
  return parseConsentPreferences(storage.getItem(LEGAL_CONSENT_STORAGE_KEY));
}

export function saveLegalConsent(
  prefs: ConsentPreferences,
  storage: Pick<Storage, 'setItem'> = appStorage
): ConsentPreferences {
  const normalized: ConsentPreferences = {
    version: LEGAL_CONSENT_VERSION,
    decision: prefs.decision,
    essential: true,
    preferencesStorage: Boolean(prefs.preferencesStorage),
    analyticsStorage: Boolean(prefs.analyticsStorage),
    termsAccepted: Boolean(prefs.termsAccepted),
    updatedAt: prefs.updatedAt || new Date().toISOString(),
  };

  try {
    storage.setItem(LEGAL_CONSENT_STORAGE_KEY, JSON.stringify(normalized));
    if (storage === appStorage) {
      void appStorage.flush().catch(() => undefined);
    }
  } catch {
    /* Depolama doluysa oturum içi durum yine korunur */
  }

  if (typeof document !== 'undefined') {
    try {
      const cookieVal = `${normalized.decision}|p=${normalized.preferencesStorage ? 1 : 0}|a=${normalized.analyticsStorage ? 1 : 0}`;
      document.cookie = `${LEGAL_CONSENT_COOKIE_NAME}=${encodeURIComponent(cookieVal)}; path=/; max-age=15552000; SameSite=Lax`;
    } catch {
      /* Çerez yazılamazsa sessizce devam et */
    }
  }

  return normalized;
}

export function clearLegalConsent(
  storage: Pick<Storage, 'removeItem'> = appStorage
): void {
  try {
    storage.removeItem(LEGAL_CONSENT_STORAGE_KEY);
    if (storage === appStorage) {
      void appStorage.flush().catch(() => undefined);
    }
  } catch {
    /* yoksay */
  }
  if (typeof document !== 'undefined') {
    try {
      document.cookie = `${LEGAL_CONSENT_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    } catch {
      /* yoksay */
    }
  }
}

export function detectLegalTabFromLocation(pathname: string, hash: string): LegalDocTab | null {
  const p = (pathname || '').toLowerCase().replace(/\/+$/, '');
  const h = (hash || '').toLowerCase();
  if (
    p === '/terms' ||
    p === '/kullanim-sartlari' ||
    p === '/kullanim-kosullari' ||
    p === '/kullanim-politikasi' ||
    h === '#terms' ||
    h === '#kullanim' ||
    h === '#kullanim-sartlari'
  ) {
    return 'terms';
  }
  if (
    p === '/privacy' ||
    p === '/gizlilik' ||
    p === '/gizlilik-politikasi' ||
    h === '#privacy' ||
    h === '#gizlilik'
  ) {
    return 'privacy';
  }
  if (
    p === '/cookies' ||
    p === '/cerez' ||
    p === '/cerez-politikasi' ||
    h === '#cookies' ||
    h === '#cerez'
  ) {
    return 'cookies';
  }
  return null;
}

export function getConsentStatusLabel(
  consent: ConsentPreferences | null,
  language: Language
): string {
  const tr = language === 'tr';
  if (!consent) {
    return tr ? 'Henüz Seçim Yapılmadı' : 'Not Selected Yet';
  }
  if (consent.decision === 'accepted_all') {
    return tr ? 'Tümünü Kabul Ettiniz' : 'Accepted All';
  }
  if (consent.decision === 'rejected_optional') {
    return tr ? 'Reddedildi (Sadece Zorunlu)' : 'Rejected Optional (Essential Only)';
  }
  return tr ? 'Özel Tercih Kayıtlı' : 'Custom Preferences Saved';
}

export function getLegalDocuments(language: Language): Record<LegalDocTab, LegalDocumentContent> {
  if (language === 'en') {
    return {
      terms: {
        tab: 'terms',
        title: 'Terms of Use',
        subtitle: 'Comprehensive rules, license boundaries, and responsibilities for using Zephyr Manager 27.',
        lastUpdated: 'December 2026',
        sections: [
          {
            heading: '1. Scope of Service & Acceptance of Terms',
            body: [
              'Zephyr Manager 27 is an interactive 3D football management and player career simulation web application provided for personal, non-commercial entertainment.',
              'By accessing the website, creating a manager or player career, or saving preferences in your browser, you agree to comply with these Terms of Use. If you do not accept these terms, please discontinue using the application.',
            ],
          },
          {
            heading: '2. Simulation Modes, Visual Packs & Intellectual Property',
            body: [
              'By default, the simulation runs in "No Data" mode using fictional club names, player identities, and procedurally generated vector crests. Users may optionally switch to "Full License" visual/naming mode inside the License screen.',
              'Zephyr Manager 27 has no official affiliation, endorsement, sponsorship, or partnership with FIFA, UEFA, TFF, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, or any real-world club, federation, or player union.',
              'All source code, 3D stadium and match rendering pipelines, UI designs, sound effects, and original brand marks (Zephyr Studio / Zephyr Manager 27) remain protected intellectual property and may not be redistributed or sold commercially without permission.',
            ],
          },
          {
            heading: '3. Local Career Saves, Backups & Data Loss Responsibility',
            body: [
              'Career progress, squads, tactics, transfer negotiations, inbox history, and game settings are stored locally inside your browser (IndexedDB and localStorage) rather than on a central cloud account.',
              'Clearing browser cookies/site data, using private/incognito browsing, switching devices, or hitting device storage limits may permanently remove local saves. You are solely responsible for exporting JSON backups regularly via the Save Slots screen.',
            ],
          },
          {
            heading: '4. Acceptable Use & Platform Integrity',
            body: [
              'You agree not to use automated scrapers, denial-of-service traffic, scripted exploits, or malformed/malicious JSON payloads when importing save files or interacting with server endpoints.',
              'Attempting to probe, bypass, or disrupt hosting infrastructure, security headers, or domain verification routes is strictly prohibited.',
            ],
          },
          {
            heading: '5. Updates, Balance Adjustments & Availability',
            body: [
              'Match engine calculations, club squads, ratings, competitions, and UI features may be updated, balanced, or modified at any time to improve gameplay quality and stability.',
              'The application is provided on an "as is" and "as available" basis without guarantees of uninterrupted uptime, error-free operation on every hardware configuration, or permanent backward compatibility of older save schemas.',
            ],
          },
          {
            heading: '6. Limitation of Liability',
            body: [
              'To the maximum extent permitted by applicable law, the developers and operators of Zephyr Manager 27 shall not be liable for any direct, indirect, incidental, or consequential damages—including lost career progress, browser crashes, or device performance issues—arising from use or inability to use the service.',
            ],
          },
          {
            heading: '7. Revisions to These Terms',
            body: [
              'These Terms of Use may be revised periodically to reflect new gameplay systems or legal requirements. The latest revision date is displayed at the top of this center, and continued use after updates signifies acceptance of the revised terms.',
            ],
          },
        ],
      },
      privacy: {
        tab: 'privacy',
        title: 'Privacy Policy',
        subtitle: 'Detailed explanation of what information is processed on your device and on our hosting infrastructure.',
        lastUpdated: 'December 2026',
        sections: [
          {
            heading: '1. Local-First Privacy Architecture',
            body: [
              'Zephyr Manager 27 is engineered on a local-first privacy principle. Unlike cloud-tracked games, your careers, tactical boards, transfer histories, and match records are processed and retained locally on your own browser/device.',
              'We do not require account registration, email addresses, phone numbers, or payment details to play.',
            ],
          },
          {
            heading: '2. Categories of Data Processed',
            body: [
              'Gameplay & Profile Inputs: Manager first/last name, nationality, avatar customization, optional portrait photo uploaded from your device (stored locally as a browser data URL), and career decisions remain strictly inside local storage.',
              'Preferences & Consent Records: Language selection, 3D graphics/performance mode, audio volumes, and your privacy consent decision (zm27_consent / zm27_legal_consent_v1) are saved to remember how you want the app to behave.',
              'Essential Technical Hosting Logs: When your browser loads web assets, fonts, or server endpoints, our hosting infrastructure may temporarily process standard technical HTTP metadata (IP address, request path, timestamp, User-Agent) strictly for secure delivery, DDoS protection, and uptime diagnostics.',
            ],
          },
          {
            heading: '3. No Sale of Data & No Third-Party Ad Trackers',
            body: [
              'Zephyr Manager 27 does not sell, rent, or trade user data to data brokers, advertising networks, or third-party marketing platforms. No cross-site behavioral profiling scripts are loaded.',
            ],
          },
          {
            heading: '4. Legal Basis & Purpose of Processing',
            body: [
              'Essential local storage and transient HTTP delivery logs are processed on the basis of providing the service you explicitly requested and ensuring platform security.',
              'Optional preference and local diagnostic storage categories rely solely on your explicit consent via the entry banner or Settings > Legal & Privacy Center.',
            ],
          },
          {
            heading: '5. Retention Period & Storage Security',
            body: [
              'Local save slots remain on your device until you overwrite them, delete them inside the game, or clear your browser site data. Your consent record cookie (zm27_consent) expires automatically after 180 days unless updated sooner.',
              'Imported/exported save backups are validated locally to reduce injection risks; you are advised to only import save files you created or trust.',
            ],
          },
          {
            heading: '6. Your Rights & How to Exercise Them',
            body: [
              'Right to Access & Portability: Inspect all your career data directly in the interface or export a complete portable JSON copy anytime from Save Slots.',
              'Right to Erasure & Restriction: Delete individual careers inside Save Slots, reject optional storage via "Reject Optional", or clear all IndexedDB/localStorage/cookie records from your browser settings.',
              'Right to Withdraw Consent: Reopen the Privacy & Cookie Center at any time via Settings or footer links to toggle optional categories off.',
            ],
          },
        ],
      },
      cookies: {
        tab: 'cookies',
        title: 'Cookie & Local Storage Policy',
        subtitle: 'Transparent breakdown of cookies, IndexedDB, and localStorage technologies and full control switches.',
        lastUpdated: 'December 2026',
        sections: [
          {
            heading: '1. What Storage Technologies Do We Use?',
            body: [
              'Modern browser games rely primarily on client-side storage APIs alongside lightweight HTTP cookies. Zephyr Manager 27 uses IndexedDB for large multi-league career saves, localStorage for quick startup flags, Service Worker cache for asset loading, and one lightweight consent cookie (zm27_consent).',
            ],
          },
          {
            heading: '2. Detailed Storage Categories',
            body: [
              'Strictly Necessary Storage (Always Active): Stores your career save slots, ensures core navigation and offline resilience work properly, and records your privacy consent status so we do not repeatedly ask on every page load.',
              'Preference & Experience Storage (Optional): Saves quality-of-life preferences including default 3D camera angle, audio/music mix levels, 3D nameplate display, and whether you have dismissed version update highlights.',
              'Performance & Local Diagnostics (Optional): Remembers your device-specific graphics quality and 60 FPS Performance Mode preferences to optimize rendering smoothness locally without transmitting analytics to ad networks.',
            ],
          },
          {
            heading: '3. Key Storage & Cookie Inventory',
            body: [
              'zm27_consent (HTTP Cookie, SameSite=Lax, 180 days): Stores a compact summary of your consent choice (accepted_all / rejected_optional / custom).',
              'zm27_legal_consent_v1 (IndexedDB / localStorage, Persistent): Stores structured consent flags and last-updated timestamp.',
              'Career Slots & App Settings Keys (IndexedDB / localStorage, Persistent): Stores active club, 13-league tables, player stats, tactics, and audio/camera configuration on your device.',
            ],
          },
          {
            heading: '4. Third-Party Cookies',
            body: [
              'Zephyr Manager 27 does not embed third-party ad-tech cookies, social media retargeting pixels, or cross-domain tracking cookies.',
            ],
          },
          {
            heading: '5. Managing or Withdrawing Consent',
            body: [
              'You can click "Reject Optional" to restrict storage strictly to essential functionality, click "Accept All" to enable convenience and performance memory, or customize each optional toggle right above and press "Save Preferences".',
              'You may revisit this panel anytime from Settings > Privacy, Cookies & Terms of Use or via the menu footer links.',
            ],
          },
          {
            heading: '6. Controlling Cookies via Browser Settings',
            body: [
              'Most browsers (Chrome, Safari, Firefox, Edge) allow you to inspect, block, or delete cookies and site storage in Settings > Privacy and Security. Note that blocking all essential local storage will prevent saving career progress across sessions.',
            ],
          },
        ],
      },
    };
  }

  return {
    terms: {
      tab: 'terms',
      title: 'Kullanım Şartları',
      subtitle: 'Zephyr Manager 27 platformuna erişim, lisans modları, yerel kayıtlar ve kullanıcı sorumluluklarına ilişkin ayrıntılı şartlar.',
      lastUpdated: 'Aralık 2026',
      sections: [
        {
          heading: '1. Hizmetin Kapsamı ve Şartların Kabulü',
          body: [
            'Zephyr Manager 27, kişisel ve ticari olmayan eğlence amacıyla sunulan etkileşimli bir 3D futbol menajerlik ve futbolcu kariyeri simülasyonudur.',
            'Siteye erişerek, yeni bir menajer veya futbolcu kariyeri oluşturarak ya da tercihlerinizi tarayıcınızda saklayarak işbu Kullanım Şartları’nı okumuş ve kabul etmiş sayılırsınız. Şartları kabul etmiyorsanız uygulamayı kullanmayı sonlandırmanız gerekir.',
          ],
        },
        {
          heading: '2. Simülasyon Modları, Lisans Paketleri ve Fikri Mülkiyet',
          body: [
            'Uygulama varsayılan olarak "No Data" kurgusal modunda çalışır; bu modda kulüpler, oyuncular ve stadyumlar kurgusal isimlerle ve kodla çizilmiş özgün vektör armalarla sunulur. Kullanıcı isterse Lisans ekranından "Full Lisans" (ZEPHYR-FULL) görünüm/isim modunu etkinleştirebilir.',
            'Zephyr Manager 27; FIFA, UEFA, TFF, Premier League, La Liga, Serie A, Bundesliga, Ligue 1 veya herhangi bir gerçek kulüp, federasyon ya da futbolcu birliği ile resmi ortaklık, sponsorluk veya yetkilendirme iddiası taşımaz.',
            'Oyunun kaynak kodları, 3D maç motoru, arayüz tasarımları, özgün grafikler ve ses efektleri fikri mülkiyet koruması altındadır; izinsiz kopyalanamaz, dağıtılamaz veya ticari amaçla satılamaz.',
          ],
        },
        {
          heading: '3. Yerel Kayıt Dosyaları, Yedekleme ve Veri Kaybı Sorumluluğu',
          body: [
            'Oluşturduğunuz kariyerler, 18 ligdeki puan durumları, transfer pazarlıkları, taktik şablonları, gelen kutusu geçmişi ve ayarlar merkezi bir sunucu yerine doğrudan kendi tarayıcınızın yerel belleğinde (IndexedDB ve localStorage) saklanır.',
            'Tarayıcı önbelleğini/site verilerini silmeniz, gizli sekme (Incognito) kullanmanız, cihaz değiştirmeniz veya cihaz depolama kotasının dolması durumunda yerel kayıtlarınız kalıcı olarak silinebilir. Uzun vadeli kariyerlerinizi korumak için Kayıt Yuvaları ekranındaki JSON dışa aktarma (yedekleme) özelliğini düzenli kullanmanız sizin sorumluluğunuzdadır.',
          ],
        },
        {
          heading: '4. Kabul Edilebilir Kullanım ve Sistem Güvenliği',
          body: [
            'Uygulama altyapısına aşırı yük bindirecek otomatik bot/tarayıcı istekleri göndermemeyi, DDoS girişiminde bulunmamayı, içe aktarılan kayıt dosyalarına zararlı kod veya bozuk veri (XSS/Injection) enjekte etmemeyi kabul edersiniz.',
            'Sunucu uç noktalarını, güvenlik başlıklarını veya alan adı doğrulama rotalarını istismar etmeye yönelik her türlü yetkisiz müdahale yasaktır.',
          ],
        },
        {
          heading: '5. Oyun Güncellemeleri ve Hizmet Sürekliliği',
          body: [
            'Maç simülasyon dengesi, 2026–2027 sezonu kadro ve piyasa değeri verileri, turnuva kuralları ve arayüz bileşenleri oyun deneyimini geliştirmek amacıyla önceden bildirim yapılmaksızın güncellenebilir veya yeniden düzenlenebilir.',
            'Hizmet "olduğu gibi" ve "mevcut olduğu şekliyle" sunulur; kesintisiz erişim, her donanım/tarayıcı kombinasyonunda sıfır hata veya eski sürüm kayıtlarıyla süresiz geriye dönük uyumluluk garanti edilmez.',
          ],
        },
        {
          heading: '6. Sorumluluğun Sınırlandırılması',
          body: [
            'Yürürlükteki mevzuatın izin verdiği azami ölçüde; Zephyr Manager 27 geliştiricileri ve işletmecileri, uygulamanın kullanımından veya kullanılamamasından kaynaklanan veri/kayıt kaybı, tarayıcı çökmesi veya donanım performans sorunları dahil doğrudan ya da dolaylı zararlardan sorumlu tutulamaz.',
          ],
        },
        {
          heading: '7. Şartların Güncellenmesi ve Yürürlük',
          body: [
            'İşbu Kullanım Şartları yeni özellikler veya yasal düzenlemeler doğrultusunda zaman zaman güncellenebilir. Güncel sürüm tarihi bu panelin üst kısmında belirtilir; güncelleme sonrasında uygulamayı kullanmaya devam etmeniz yeni şartları kabul ettiğiniz anlamına gelir.',
          ],
        },
      ],
    },
    privacy: {
      tab: 'privacy',
      title: 'Gizlilik Politikası (KVKK Aydınlatma Metni)',
      subtitle: 'Hangi verilerin cihazınızda, hangilerinin teknik bağlantı düzeyinde işlendiğini ve haklarınızı şeffaf biçimde açıklar.',
      lastUpdated: 'Aralık 2026',
      sections: [
        {
          heading: '1. Cihaz İçi (Local-First) Gizlilik İlkesi',
          body: [
            'Zephyr Manager 27, gizlilik odaklı "önce cihaz içi" (local-first) mimari ile geliştirilmiştir. Oyunu oynamak için üyelik açmanız, e-posta adresi, telefon numarası veya kimlik bilgisi paylaşmanız gerekmez.',
            'Menajer profiliniz, seçtiğiniz kulüpler, maç geçmişiniz ve kulüp bütçe verileriniz harici kullanıcı veritabanlarına aktarılmadan kendi cihazınızda işlenir.',
          ],
        },
        {
          heading: '2. İşlenen Veri Kategorileri ve Kaynakları',
          body: [
            'Oyun İçi Profil ve Kariyer Verileri: Girdiğiniz menajer adı/soyadı, uyruk, 3D/2D görünüm tercihleri, isteğe bağlı olarak kendi cihazınızdan seçtiğiniz profil fotoğrafı (yalnızca tarayıcı içinde data URL olarak saklanır), taktikler ve kariyer ilerlemeleri.',
            'Arayüz ve Rıza Tercihleri: Seçtiğiniz dil, grafik kalitesi, ses seviyeleri ve çerez/gizlilik onay kararınız (zm27_consent ve zm27_legal_consent_v1).',
            'Zorunlu Sunucu Bağlantı Kayıtları: Uygulama dosyalarının tarayıcınıza güvenli biçimde iletilebilmesi için web barındırma altyapısı tarafından IP adresi, erişilen URL yolu, tarayıcı türü (User-Agent) ve tarih/saat bilgisi teknik gereklilik ve siber güvenlik amacıyla geçici olarak işlenebilir.',
          ],
        },
        {
          heading: '3. Verilerin İşlenme Amaçları ve Hukuki Sebebi',
          body: [
            'Zorunlu yerel depolama kayıtları, talep ettiğiniz oyun ve kayıt işlevlerinin çalışabilmesi için teknik zorunluluk kapsamında işlenir.',
            'İsteğe bağlı tercih ve yerel performans/tanılama kayıtları ise yalnızca giriş ekranında veya bu gizlilik merkezinde verdiğiniz açık rızaya dayanarak etkinleştirilir.',
          ],
        },
        {
          heading: '4. Üçüncü Taraflarla Paylaşım ve Reklam Politikası',
          body: [
            'Zephyr Manager 27 kişisel verilerinizi üçüncü taraf reklam ağlarına, veri simsarlarına veya pazarlama şirketlerine satmaz, kiralamaz ve aktarmaz.',
            'Uygulama içerisinde kullanıcı davranışını siteler arası izleyen üçüncü taraf reklam piksel veya profilleme kodları bulunmamaktadır.',
          ],
        },
        {
          heading: '5. Saklama Süresi ve Güvenlik Önlemleri',
          body: [
            'Kariyer kayıtlarınız ve oyun içi ayarlarınız siz silene veya tarayıcı site verilerini temizleyene kadar cihazınızda kalır. Çerez tercih kararınızı hatırlayan zm27_consent çerezi en fazla 180 gün süreyle saklanır ve bu süre sonunda veya tercihinizi değiştirdiğinizde yenilenir.',
            'Dışarıdan içe aktarılan JSON yedek dosyaları tarayıcı tarafında şema doğrulamasından geçirilir; güvenliğiniz için yalnızca kendi oluşturduğunuz veya güvendiğiniz kayıt dosyalarını yüklemeniz önerilir.',
          ],
        },
        {
          heading: '6. KVKK Kapsamındaki Haklarınız ve Başvuru Yolları',
          body: [
            'Verilerinize Erişim ve Taşıma Hakkı: Tüm kariyer verilerinizi oyun içinden görüntüleyebilir ve Kayıt Yuvaları bölümünden dilediğiniz an JSON formatında indirip taşıyabilirsiniz.',
            'Silme ve İtiraz Hakkı: İstediğiniz kariyer yuvasını tek tıkla silebilir, "Reddet (Sadece Zorunlu)" seçeneğiyle isteğe bağlı tüm depolamayı durdurabilir veya tarayıcı ayarlarından tüm yerel site verilerini (IndexedDB, localStorage ve çerezler) kalıcı olarak silebilirsiniz.',
            'Rızayı Geri Çekme: Daha önce verdiğiniz onayı Ayarlar > Gizlilik, Çerezler ve Kullanım Şartları veya ana menü alt bağlantılarından her zaman değiştirebilirsiniz.',
          ],
        },
      ],
    },
    cookies: {
      tab: 'cookies',
      title: 'Çerez ve Yerel Depolama Politikası',
      subtitle: 'Kullanılan çerez ve tarayıcı depolama türlerini, saklama sürelerini ve yönetim seçeneklerini detaylandırır.',
      lastUpdated: 'Aralık 2026',
      sections: [
        {
          heading: '1. Çerez ve Yerel Depolama Teknolojileri Nedir?',
          body: [
            'Çerezler, web sitelerinin tercihlerinizi hatırlamak için tarayıcınıza kaydettiği küçük metin dosyalarıdır. Modern web oyunlarında buna ek olarak yüksek boyutlu kayıtları hızlı ve güvenli saklamak için IndexedDB, localStorage ve çevrimdışı önbellek teknolojileri kullanılır.',
            'Zephyr Manager 27, kullanıcıları reklam amacıyla takip eden çerezler kullanmaz; yalnızca oyunun çalışması, kayıtlarınızın korunması ve gizlilik kararınızın hatırlanması için bu teknolojilerden yararlanır.',
          ],
        },
        {
          heading: '2. Depolama Kategorileri ve Kullanım Amaçları',
          body: [
            'Zorunlu Yerel Depolama ve Oturum (Her Zaman Açık): Kariyer kayıtlarınızı korumak, oyun ekranlarının ve çevrimdışı önbelleğin düzgün çalışmasını sağlamak ve verdiğiniz Kabul / Red kararını hatırlamak için teknik olarak zorunludur. Bu kategori kapatılamaz.',
            'Tercih ve Deneyim Çerezleri (İsteğe Bağlı): Varsayılan 3D maç kamerası açısı, menü müziği ve stadyum ses seviyeleri, arayüz dili ve sürüm yenilik bilgilendirmesi durumu gibi kişisel konfor ayarlarınızı hatırlar.',
            'Performans ve Yerel Tanılama (İsteğe Bağlı): Düşük güçlü cihazlarda 60 FPS Performans Modu, grafik kalitesi ve 3D taraftar yoğunluğu uyumluluk ayarlarını cihaz içinde tutarak daha akıcı deneyim sunar; dış sunuculara kişisel takip verisi göndermez.',
          ],
        },
        {
          heading: '3. Kullanılan Başlıca Çerez ve Depolama Anahtarları',
          body: [
            'zm27_consent (HTTP Çerezi · SameSite=Lax · 180 Gün): Verdiğiniz çerez onay durumunun kısa özetini (tümü kabul, sadece zorunlu veya özel) saklar.',
            'zm27_legal_consent_v1 (IndexedDB / localStorage · Kalıcı): Onay sürümünü, kategori bazlı izinleri ve son güncelleme tarihini tutar.',
            'Kariyer ve Ayar Anahtarları (IndexedDB / localStorage · Kalıcı): Aktif kulübünüz, 13 lig fikstürleri, kadro/taktik düzeniniz ve oyun içi tercihlerinizi cihazınızda saklar.',
          ],
        },
        {
          heading: '4. Üçüncü Taraf Çerezleri Hakkında',
          body: [
            'Uygulamamızda Google Ads, Meta Pixel veya benzeri üçüncü taraf reklam, yeniden hedefleme ya da çapraz site izleme çerezleri yerleştirilmez.',
          ],
        },
        {
          heading: '5. Onayınızı Verme, Reddetme ve Güncelleme',
          body: [
            'Siteye ilk girişte çıkan bildirim çubuğundan "Tümünü Kabul Et" diyerek tüm kategorilere izin verebilir, "Reddet (Sadece Zorunlu)" butonuna basarak yalnızca zorunlu depolama ile devam edebilir ya da "Tercihleri Yönet" üzerinden yukarıdaki anahtarları tek tek ayarlayabilirsiniz.',
            'Kararınızı dilediğiniz zaman Ana Menü alt bağlantılarından veya Ayarlar ekranındaki Yasal Merkez bölümünden yeniden açıp değiştirebilirsiniz.',
          ],
        },
        {
          heading: '6. Tarayıcı Ayarlarından Çerezlerin Kontrolü',
          body: [
            'Kullandığınız tarayıcının (Chrome, Safari, Firefox, Edge) Gizlilik ve Güvenlik ayarlarından tüm çerezleri ve site depolama verilerini dilediğiniz zaman görüntüleyebilir, engelleyebilir veya temizleyebilirsiniz. Tüm yerel depolamanın engellenmesi durumunda kariyer kayıtlarınızın tarayıcıda saklanamayacağını hatırlatırız.',
          ],
        },
      ],
    },
  };
}
