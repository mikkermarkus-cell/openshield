import type {
  EmailCoverage,
  EvidenceSource,
  FindingSeverity,
  InputError,
  Locale,
  Outcome,
  ScanKind,
} from '@openshield/shared';
import type { ClassificationReason, DetectedInput, SmartMode } from '@openshield/core';

export type Route = 'home' | ScanKind | 'guide' | 'privacy' | 'about' | 'docs' | 'missing';
type Article = { title: string; intro: string; sections: readonly (readonly [string, string])[] };
type ToolCopy = {
  name: string;
  description: string;
  intro: string;
  label: string;
  placeholder: string;
  sample: string;
};
type Copy = {
  nav: Record<Route, string>;
  skip: string;
  menu: string;
  light: string;
  dark: string;
  switchLanguage: string;
  tools: Record<ScanKind, ToolCopy>;
  hero: {
    label: string;
    first: string;
    accent: string;
    lead: string;
    start: string;
    guide: string;
    private: string;
    open: string;
    account: string;
  };
  toolsHeading: string;
  toolsIntro: string;
  useTool: string;
  safetyTitle: string;
  safetyText: string;
  source: string;
  footer: string;
  privacy: string;
  sample: string;
  clear: string;
  paste: string;
  pasteUnavailable: string;
  scan: Record<ScanKind, string>;
  smart: {
    name: string;
    intro: string;
    label: string;
    placeholder: string;
    sample: string;
    submit: string;
    modeLabel: string;
    modes: Record<SmartMode, string>;
    detectedLabel: string;
    detected: Record<DetectedInput, string>;
    reasons: Record<ClassificationReason, string>;
  };
  result: {
    details: string;
    context: string;
    limits: string;
    embeddedLimits: string;
    ambiguousLimits: string;
    copy: string;
    copied: string;
    copyUnavailable: string;
  };
  errors: Record<InputError, string>;
  outcome: Record<Outcome, string>;
  outcomeText: Record<Outcome, string>;
  limitsOfScan: Record<ScanKind, string>;
  evidence: Record<EvidenceSource, string>;
  severity: Record<FindingSeverity, string>;
  evidenceLabel: string;
  emailCoverageLabel: string;
  emailCoverage: Record<EmailCoverage, string>;
  emailCoverageMissing: string;
  findings: string;
  actions: string;
  hostname: string;
  inferred: string;
  urlCount: string;
  urlLimit: string;
  home: string;
  articles: Record<'guide' | 'privacy' | 'about' | 'docs' | 'missing', Article>;
};

const en: Copy = {
  nav: {
    home: 'Home',
    url: 'URL Scanner',
    message: 'Message Scanner',
    email: 'Email Analyzer',
    guide: 'Safety Guide',
    privacy: 'Privacy',
    about: 'About',
    docs: 'Documentation',
    missing: 'Page unavailable',
  },
  skip: 'Skip to content',
  menu: 'Navigation menu',
  light: 'Switch to light theme',
  dark: 'Switch to dark theme',
  switchLanguage: 'Switch to Estonian',
  tools: {
    url: {
      name: 'URL Scanner',
      description:
        'Inspect a link for unusual domains, misleading addresses, and other phishing indicators.',
      intro: 'Paste a link to check its address and look for common phishing indicators.',
      label: 'URL to inspect',
      placeholder: 'https://example.test',
      sample: 'http://example.test@account-check.invalid/verify-account',
    },
    message: {
      name: 'Message Scanner',
      description:
        'Check an SMS, direct message, or chat for pressure tactics and suspicious requests.',
      intro: 'Paste a text message or chat to look for common scam tactics and suspicious links.',
      label: 'Message to inspect',
      placeholder: 'Paste the message here…',
      sample:
        'Final warning: Your account will be suspended. Act now and send your verification code to keep access.',
    },
    email: {
      name: 'Email Analyzer',
      description:
        'Review email text, sender details, and links for signs of impersonation or fraud.',
      intro: 'Paste a plain-text email. Include From, Reply-To, and Subject lines when available.',
      label: 'Email to inspect',
      placeholder: 'From: …\nReply-To: …\nSubject: …\n\nPaste the email body here…',
      sample:
        'From: Example Billing <billing@example.test>\nReply-To: Payments <accounts@example.invalid>\nSubject: Updated bank details\n\nPlease pay immediately using the new bank account.',
    },
  },
  hero: {
    label: 'Privacy-first security toolkit',
    first: 'Pause. Check.',
    accent: 'Stay safer online.',
    lead: 'Spot warning signs in suspicious links, messages, and emails. OpenShield checks them privately, right in your browser.',
    start: 'Check a link',
    guide: 'Read the safety guide',
    private: 'Runs in your browser',
    open: 'Open source',
    account: 'No account needed',
  },
  toolsHeading: 'Choose a scanner',
  toolsIntro: 'Open a dedicated tool if you already know what you want to check.',
  useTool: 'Open tool',
  safetyTitle: 'Recognize common scam tactics',
  safetyText:
    'Learn what to look for and what to do if you’ve already clicked or shared information.',
  source: 'Source code',
  footer: 'Free and open source under Apache 2.0.',
  privacy: 'Your input stays in this tab. The scanner never opens links.',
  sample: 'Load an example',
  clear: 'Clear',
  paste: 'Paste',
  pasteUnavailable: 'Clipboard access is unavailable. Paste directly into the input field.',
  scan: { url: 'Check URL', message: 'Check message', email: 'Analyze email' },
  smart: {
    name: 'Smart Scanner',
    intro: 'Automatically identifies links, messages, and emails.',
    label: 'Link, message, or email',
    placeholder: 'Paste what you received…',
    sample:
      'Final warning: Your account will be suspended. Verify now at https://account-check.invalid/verify-account',
    submit: 'Check input',
    modeLabel: 'Scan mode',
    modes: { auto: 'Auto', url: 'Link', message: 'Message', email: 'Email' },
    detectedLabel: 'Detected input',
    detected: {
      url: 'Link',
      message: 'Message',
      email: 'Email',
      mixed: 'Text with links',
      ambiguous: 'Unclear',
    },
    reasons: {
      'standalone-url': 'The input looks like a standalone web address.',
      'email-headers': 'The text includes recognizable email headers.',
      'embedded-links': 'The text includes one or more web addresses.',
      'plain-text': 'The input looks like a plain-text message.',
      'insufficient-shape':
        'There is too little recognizable information to identify the format. Add context or choose a scan mode.',
      'input-limit': 'The input exceeded the length limit before its format could be checked.',
    },
  },
  result: {
    details: 'Technical details',
    context: 'Context for this scan',
    limits: 'What OpenShield can’t verify',
    embeddedLimits:
      'For embedded links, site ownership, reputation, and the final destination remain unverified.',
    ambiguousLimits:
      'The available text cannot establish the source or intent. Verify through a channel you already trust.',
    copy: 'Copy summary',
    copied: 'Summary copied.',
    copyUnavailable: 'Clipboard access is unavailable. Select the summary below to copy it.',
  },
  errors: {
    empty: 'Enter something to inspect.',
    'too-long': 'This input exceeds the character limit shown below.',
    'invalid-url': 'Enter a complete HTTP or HTTPS address or a hostname such as example.test.',
    'unsupported-scheme': 'Only HTTP and HTTPS addresses can be inspected.',
  },
  outcome: {
    'no-indicators': 'No warning indicators detected',
    indicators: 'Suspicious indicators detected',
    'multiple-indicators': 'Multiple warning indicators',
    insufficient: 'Insufficient information',
  },
  outcomeText: {
    'no-indicators':
      'The rules found no covered warning signs in the material provided. Verify the source before acting.',
    indicators: 'Review the evidence below and verify the source independently.',
    'multiple-indicators':
      'The combination of warning signs warrants extra caution. Pause and verify the source independently.',
    insufficient:
      'There was too little usable content for a complete assessment. Try adding the original text or more context.',
  },
  limitsOfScan: {
    url: 'OpenShield reads the address locally. Site ownership, reputation, and the final destination remain unverified.',
    message:
      'OpenShield checks the text you pasted. The sender’s identity and the truth of their claims remain unverified.',
    email:
      'OpenShield checks pasted text and simple headers. Sender authenticity and attachments remain outside this assessment.',
  },
  evidence: {
    url: 'URL',
    message: 'Message',
    subject: 'Subject',
    body: 'Email body',
    headers: 'Email headers',
    'embedded-link': 'Embedded link',
  },
  severity: {
    contextual: 'Contextual indicator',
    moderate: 'Moderate indicator',
    strong: 'Strong indicator',
  },
  evidenceLabel: 'Found in',
  emailCoverageLabel: 'Email fields assessed',
  emailCoverage: {
    headers: 'Header block',
    sender: 'From',
    'reply-to': 'Reply-To',
    subject: 'Subject',
    body: 'Body',
  },
  emailCoverageMissing: 'No usable fields',
  findings: 'What the scanner found',
  actions: 'What you can do',
  hostname: 'Parsed hostname',
  inferred: 'HTTPS was assumed because the input had no scheme.',
  urlCount: 'Embedded links inspected',
  urlLimit: 'The scan reached the embedded-link limit. Additional links were skipped.',
  home: 'Back to home',
  articles: {
    guide: {
      title: 'Online Safety Guide',
      intro: 'A few independent checks can help you decide what to do with a suspicious request.',
      sections: [
        [
          'Pause before acting',
          'Take your time when a message threatens to close your account, asks for secrecy, or sets a short deadline. Open the organization’s official app or use a saved bookmark to check for a real alert.',
        ],
        [
          'Check the sender and destination',
          'Display names and link text can be misleading. Review the sender address and its domain. Call a number you already trust to confirm requests involving money or personal information.',
        ],
        [
          'Protect passwords and payments',
          'Keep passwords, recovery codes, and one-time codes private. Confirm changes to invoice or bank details by calling the recipient at a previously known number.',
        ],
        [
          'If you clicked or shared something',
          'Close the page. If you shared a password, change it through the official service, sign out other sessions, and enable multi-factor authentication. If money or payment details are involved, contact your bank promptly. Report the message through your provider.',
        ],
      ],
    },
    privacy: {
      title: 'Privacy',
      intro: 'OpenShield analyzes the text you enter in your browser.',
      sections: [
        [
          'What stays in the tab',
          'Your input and results live in page memory. OpenShield does not send them to a server, include them in the address bar, or save them to browser storage. Clear the scanner or leave the scanner page to remove them from app state.',
        ],
        [
          'What the app stores',
          'The app stores only theme and language preferences in local storage. It uses no analytics, accounts, cookies, or tracking pixels.',
        ],
        [
          'Hosting and browser settings',
          'A hosting provider can log ordinary requests for the site and its assets. Browser extensions, clipboard history, keyboard tools, and browser sync operate outside OpenShield’s control.',
        ],
      ],
    },
    about: {
      title: 'About OpenShield',
      intro:
        'OpenShield is a free, open-source toolkit for recognizing common signs of phishing and online scams.',
      sections: [
        [
          'Transparent rules',
          'The scanner applies the same rules to the same input. Each match explains what it found and suggests a protective action.',
        ],
        [
          'Designed for independent judgment',
          'Legitimate links and messages can trigger warnings, and scams can avoid them. Confirm sensitive requests through a channel you already trust.',
        ],
        [
          'Open to contributions',
          'OpenShield is licensed under Apache 2.0. The source repository contains the engine, translation strings, tests, and contribution guidelines.',
        ],
      ],
    },
    docs: {
      title: 'Documentation',
      intro:
        'Learn how the scanner works and inspect the source documentation for setup, integration, and hosting.',
      sections: [
        [
          'How checks work',
          'The URL scanner parses the address locally. Message and email scans also check common phrases and up to 12 distinct embedded links. Email analysis can compare simple From and Reply-To fields.',
        ],
        [
          'How risk is calculated',
          'Each distinct rule contributes points once. Findings are grouped into warning levels. A scan can also report too little usable text. The weights represent heuristics and have no statistical calibration.',
        ],
        [
          'What the scanner can see',
          'OpenShield examines the text you paste. It cannot verify the sender, resolve redirects, inspect attachments, or confirm the destination’s current reputation. English and Estonian phrase coverage is limited.',
        ],
      ],
    },
    missing: {
      title: 'Page unavailable',
      intro: 'Use the navigation to find a scanner or guide.',
      sections: [],
    },
  },
};

const et: Copy = {
  nav: {
    home: 'Avaleht',
    url: 'URL-i kontroll',
    message: 'Sõnumi kontroll',
    email: 'E-kirja analüüs',
    guide: 'Ohutusjuhend',
    privacy: 'Privaatsus',
    about: 'OpenShieldist',
    docs: 'Dokumentatsioon',
    missing: 'Leht pole saadaval',
  },
  skip: 'Liigu sisu juurde',
  menu: 'Navigeerimismenüü',
  light: 'Lülitu heledale teemale',
  dark: 'Lülitu tumedale teemale',
  switchLanguage: 'Lülitu inglise keelele',
  tools: {
    url: {
      name: 'URL-i kontroll',
      description:
        'Kontrolli, kas lingis on ebatavalisi domeene, eksitavaid aadresse või muid andmepüügi tunnuseid.',
      intro: 'Kleebi link, et kontrollida selle aadressi ja leida levinud andmepüügi tunnuseid.',
      label: 'Kontrollitav URL',
      placeholder: 'https://example.test',
      sample: 'http://example.test@kontroll.invalid/kinnita-konto',
    },
    message: {
      name: 'Sõnumi kontroll',
      description: 'Otsi SMS-ist või vestlusest survet avaldavaid võtteid ja kahtlasi palveid.',
      intro: 'Kleebi sõnum või vestlus, et otsida levinud pettusevõtteid ja kahtlasi linke.',
      label: 'Kontrollitav sõnum',
      placeholder: 'Kleebi sõnum siia…',
      sample: 'Viimane hoiatus: sinu konto suletakse. Tegutse kohe ja saada oma kinnituskood.',
    },
    email: {
      name: 'E-kirja analüüs',
      description: 'Otsi e-kirja tekstist, saatja andmetest ja linkidest kelmuse tunnuseid.',
      intro: 'Kleebi lihttekstis e-kiri. Kui võimalik, lisa väljad From, Reply-To ja Subject.',
      label: 'Kontrollitav e-kiri',
      placeholder: 'From: …\nReply-To: …\nSubject: …\n\nKleebi kirja sisu siia…',
      sample:
        'From: Näidisarved <arved@example.test>\nReply-To: Maksed <maksed@example.invalid>\nSubject: Uued makseandmed\n\nMaksa kohe uuele arvelduskontole.',
    },
  },
  hero: {
    label: 'Privaatsust hoidev turvatööriist',
    first: 'Peatu. Kontrolli.',
    accent: 'Tegutse veebis turvalisemalt.',
    lead: 'Märka ohumärke kahtlastes linkides, sõnumites ja kirjades. OpenShield kontrollib neid privaatselt sinu brauseris.',
    start: 'Kontrolli linki',
    guide: 'Loe ohutusjuhendit',
    private: 'Töötab brauseris',
    open: 'Avatud lähtekood',
    account: 'Kontot pole vaja',
  },
  toolsHeading: 'Vali tööriist',
  toolsIntro: 'Kui tead, mida soovid kontrollida, ava vastav tööriist.',
  useTool: 'Ava tööriist',
  safetyTitle: 'Tunne ära levinud pettusevõtted',
  safetyText:
    'Vaata, millele tähelepanu pöörata ja mida teha, kui oled juba linki avanud või andmeid jaganud.',
  source: 'Lähtekood',
  footer: 'Tasuta ja avatud lähtekoodiga, Apache 2.0 litsentsiga.',
  privacy: 'Sinu sisend jääb sellele vahekaardile. Tööriist ei ava linke.',
  sample: 'Lisa näidis',
  clear: 'Tühjenda',
  paste: 'Kleebi',
  pasteUnavailable: 'Lõikepuhvrile puudub juurdepääs. Kleebi tekst otse sisestusväljale.',
  scan: { url: 'Kontrolli URL-i', message: 'Kontrolli sõnumit', email: 'Analüüsi e-kirja' },
  smart: {
    name: 'Nutikas skanner',
    intro: 'Tuvastab automaatselt lingid, sõnumid ja e-kirjad.',
    label: 'Link, sõnum või e-kiri',
    placeholder: 'Kleebi siia saadud link või tekst…',
    sample:
      'Viimane hoiatus: sinu konto suletakse. Kinnita konto kohe aadressil https://kontroll.invalid/kinnita-konto',
    submit: 'Kontrolli sisendit',
    modeLabel: 'Kontrollirežiim',
    modes: { auto: 'Automaatne', url: 'Link', message: 'Sõnum', email: 'E-kiri' },
    detectedLabel: 'Tuvastatud sisend',
    detected: {
      url: 'Link',
      message: 'Sõnum',
      email: 'E-kiri',
      mixed: 'Linkidega tekst',
      ambiguous: 'Ebaselge',
    },
    reasons: {
      'standalone-url': 'Sisend näib olevat eraldiseisev veebiaadress.',
      'email-headers': 'Tekst sisaldab äratuntavaid e-kirja päiseid.',
      'embedded-links': 'Tekst sisaldab üht või mitut veebiaadressi.',
      'plain-text': 'Sisend näib olevat lihttekstis sõnum.',
      'insufficient-shape':
        'Sisendi liigi tuvastamiseks on liiga vähe äratuntavat teavet. Lisa konteksti või vali kontrollirežiim.',
      'input-limit': 'Sisend ületas pikkusepiirangu enne, kui selle liiki sai kontrollida.',
    },
  },
  result: {
    details: 'Tehnilised üksikasjad',
    context: 'Kontrolli taustateave',
    limits: 'Mida OpenShield ei saa kontrollida',
    embeddedLimits:
      'Tekstis olevate linkide puhul jäävad veebilehe omanik, maine ja lõplik sihtkoht kontrollimata.',
    ambiguousLimits:
      'Olemasolev tekst ei võimalda tuvastada allikat ega eesmärki. Kontrolli neid kanali kaudu, mida juba usaldad.',
    copy: 'Kopeeri kokkuvõte',
    copied: 'Kokkuvõte kopeeritud.',
    copyUnavailable: 'Lõikepuhvrile puudub juurdepääs. Kopeerimiseks vali allolev kokkuvõte.',
  },
  errors: {
    empty: 'Sisesta kontrollitav tekst.',
    'too-long': 'Sisend ületab allpool toodud tähemärgipiirangut.',
    'invalid-url': 'Sisesta täielik HTTP- või HTTPS-aadress või hostinimi, näiteks example.test.',
    'unsupported-scheme': 'Kontrollida saab ainult HTTP- ja HTTPS-aadresse.',
  },
  outcome: {
    'no-indicators': 'Ohumärke ei leitud',
    indicators: 'Leiti kahtlasi ohumärke',
    'multiple-indicators': 'Mitu ohumärki',
    insufficient: 'Teavet ei ole piisavalt',
  },
  outcomeText: {
    'no-indicators':
      'Reeglites kirjeldatud ohumärke sisendis ei leitud. Kontrolli allikat enne tegutsemist.',
    indicators: 'Vaata allpool leitud tunnuseid ja kontrolli allikat sõltumatu kanali kaudu.',
    'multiple-indicators':
      'Ohumärkide koosmõju nõuab erilist ettevaatust. Peatu ja kontrolli allikat sõltumatu kanali kaudu.',
    insufficient:
      'Täielikuks hinnanguks oli liiga vähe kasutatavat teavet. Lisa algne tekst või rohkem taustateavet.',
  },
  limitsOfScan: {
    url: 'OpenShield loeb aadressi kohapeal. Veebilehe omanik, maine ja lõplik sihtkoht jäävad kontrollimata.',
    message:
      'OpenShield kontrollib kleebitud teksti. Saatja isik ja tema väidete tõesus jäävad kontrollimata.',
    email:
      'OpenShield kontrollib kleebitud teksti ja lihtsaid päiseid. Hinnang ei hõlma saatja ehtsuse kontrolli ega manuseid.',
  },
  evidence: {
    url: 'URL',
    message: 'Sõnum',
    subject: 'Teema',
    body: 'Kirja sisu',
    headers: 'Kirja päised',
    'embedded-link': 'Tekstis olev link',
  },
  severity: {
    contextual: 'Taustast sõltuv ohumärk',
    moderate: 'Mõõdukas ohumärk',
    strong: 'Tugev ohumärk',
  },
  evidenceLabel: 'Tuvastamise koht',
  emailCoverageLabel: 'Kontrollitud väljad',
  emailCoverage: {
    headers: 'Päiseplokk',
    sender: 'Saatja',
    'reply-to': 'Vastuse aadress',
    subject: 'Teema',
    body: 'Sisu',
  },
  emailCoverageMissing: 'Kasutatavaid välju ei leitud',
  findings: 'Leitud ohumärgid',
  actions: 'Mida saad teha',
  hostname: 'Tuvastatud hostinimi',
  inferred: 'Kuna aadress ei sisaldanud skeemi, eeldati HTTPS-i.',
  urlCount: 'Kontrollitud lingid',
  urlLimit: 'Lingikontrolli piir sai täis. Ülejäänud lingid jäeti vahele.',
  home: 'Tagasi avalehele',
  articles: {
    guide: {
      title: 'Veebiohutuse juhend',
      intro: 'Sõltumatu kontroll aitab otsustada, mida kahtlase palve korral teha.',
      sections: [
        [
          'Peatu enne tegutsemist',
          'Võta aega, kui sõnum ähvardab konto sulgeda, nõuab saladuses hoidmist või seab lühikese tähtaja. Kontrolli, kas teade on olemas ametlikus rakenduses või lehel, mille avad järjehoidjast.',
        ],
        [
          'Kontrolli saatjat ja sihtkohta',
          'Kuvatavad nimed ja lingitekstid võivad eksitada. Vaata saatja aadressi ja domeeni. Raha või isikuandmeid puudutava palve kinnitamiseks helista varem teada olnud numbril.',
        ],
        [
          'Kaitse paroole ja makseandmeid',
          'Hoia paroolid, taastekoodid ja ühekordsed koodid enda teada. Helista arve või pangarekvisiitide muutuse kinnitamiseks saajale varem teada olnud numbril.',
        ],
        [
          'Kui klõpsasid lingil või jagasid andmeid',
          'Sulge leht. Kui jagasid parooli, muuda seda ametlikus teenuses, lõpeta muud seansid ja lülita sisse mitmeastmeline autentimine. Kui jagasid makseandmeid või saatsid raha, võta kohe pangaga ühendust. Teata sõnumist teenusepakkujale.',
        ],
      ],
    },
    privacy: {
      title: 'Privaatsus',
      intro: 'OpenShield analüüsib sinu sisestatud teksti brauseris.',
      sections: [
        [
          'Mis jääb vahekaardile',
          'Sisend ja tulemus on lehe mälus. OpenShield ei saada neid serverisse, lisa aadressiribale ega salvesta brauseri püsimällu. Rakenduse mälust eemaldamiseks tühjenda sisend või lahku tööriista lehelt.',
        ],
        [
          'Mida rakendus salvestab',
          'Brauseri kohalikku salvestusruumi lähevad ainult keele- ja teemaeelistused. Rakendus ei kasuta analüütikat, kontosid, küpsiseid ega jälgimispiksleid.',
        ],
        [
          'Majutus ja brauseri seaded',
          'Majutusteenuse pakkuja võib salvestada tavalisi lehe ja selle failide päringuid. Brauserilaiendid, lõikepuhvri ajalugu, klaviatuuritööriistad ja brauseri sünkroonimine jäävad OpenShieldi kontrolli alt välja.',
        ],
      ],
    },
    about: {
      title: 'OpenShieldist',
      intro:
        'OpenShield on tasuta avatud lähtekoodiga tööriist andmepüügi ja veebipettuste levinud tunnuste märkamiseks.',
      sections: [
        [
          'Läbipaistvad reeglid',
          'Sama sisendi korral rakendatakse samu reegleid. Iga vaste selgitab leitud tunnust ja soovitab, kuidas end kaitsta.',
        ],
        [
          'Tee oma otsus',
          'Ka ehtsad lingid ja sõnumid võivad anda hoiatuse ning pettused võivad märkamata jääda. Kinnita tundlikud palved varem teada olnud kanali kaudu.',
        ],
        [
          'Ootame kaastööd',
          'OpenShield kasutab Apache 2.0 litsentsi. Lähtekoodi hoidlast leiad analüüsimehhanismi, tõlked, testid ja kaastööjuhised.',
        ],
      ],
    },
    docs: {
      title: 'Dokumentatsioon',
      intro:
        'Tutvu tööriista tööpõhimõtetega ning loe lähtekoodi juures olevaid seadistus-, liidestus- ja majutusjuhiseid.',
      sections: [
        [
          'Kontrolli tööpõhimõte',
          'URL-i kontroll loeb aadressi kohapeal. Sõnumi- ja e-kirjakontroll otsivad ka levinud väljendeid ning vaatavad läbi kuni 12 erinevat linki. E-kirja analüüs võib võrrelda lihtsaid From- ja Reply-To-välju.',
        ],
        [
          'Riskitaseme arvutus',
          'Iga reegel lisab punkte üks kord. Tulemused rühmitatakse ohumärkide järgi. Tööriist annab ka teada, kui tekstis on hinnanguks liiga vähe teavet. Punktidel puudub statistiline kalibreering.',
        ],
        [
          'Mida tööriist näeb',
          'OpenShield uurib kleebitud teksti. See ei saa kinnitada saatja isikut, avada ümbersuunamisi, uurida manuseid ega kontrollida veebilehe praegust mainet. Inglise ja eesti keele väljendite valik on piiratud.',
        ],
      ],
    },
    missing: {
      title: 'Leht pole saadaval',
      intro: 'Leia menüüst sobiv tööriist või juhend.',
      sections: [],
    },
  },
};

export const copy: Record<Locale, Copy> = { en, et };
export const repository = 'https://github.com/mikkermarkus-cell/openshield';
