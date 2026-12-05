import type { ActionId, Finding, FindingId, Locale } from '@openshield/shared';

type Bilingual = Record<Locale, string>;
type FindingDefinition = Omit<Finding, 'id'> & {
  title: Bilingual;
  explanation: Bilingual;
};

function rule(
  points: number,
  actions: readonly ActionId[],
  en: [string, string],
  et: [string, string],
): FindingDefinition {
  return {
    points,
    actions,
    title: { en: en[0], et: et[0] },
    explanation: { en: en[1], et: et[1] },
  };
}

export const findings: Record<FindingId, FindingDefinition> = {
  'credentials-in-url': rule(
    4,
    ['avoid-link'],
    [
      'User information before the hostname',
      'Text before the @ sign can look like the destination. The actual hostname comes after it.',
    ],
    [
      'Kasutajainfo hostinime ees',
      'Märgi @ ees olev tekst võib näida sihtkohana. Tegelik hostinimi on selle märgi järel.',
    ],
  ),
  'plain-http': rule(
    1,
    ['avoid-link'],
    [
      'Unencrypted HTTP',
      'HTTP does not encrypt the connection. Avoid entering sensitive information over it.',
    ],
    ['Krüptimata HTTP', 'HTTP ei krüpti ühendust. Väldi tundlike andmete sisestamist.'],
  ),
  'ip-host': rule(
    2,
    ['avoid-link'],
    [
      'IP address instead of a domain',
      'An IP address makes it harder to recognize who operates the destination.',
    ],
    [
      'Domeeni asemel IP-aadress',
      'IP-aadressi järgi on keerulisem tuvastada, kes sihtkohta haldab.',
    ],
  ),
  'obscured-ip': rule(
    4,
    ['avoid-link'],
    [
      'Unusual IP address notation',
      'Browsers can interpret shortened or non-decimal numbers as an IP address.',
    ],
    [
      'IP-aadressi ebatavaline kuju',
      'Brauser võib tõlgendada lühendatud või mittekümnendsüsteemis arvu IP-aadressina.',
    ],
  ),
  idn: rule(
    1,
    ['verify-independently'],
    [
      'Internationalized domain name',
      'Internationalized domains are common. Some characters resemble letters from other alphabets, so confirm the spelling.',
    ],
    [
      'Rahvusvaheline domeeninimi',
      'Rahvusvahelised domeenid on levinud. Mõned märgid sarnanevad teiste tähestike tähtedega, seega kontrolli kirjapilti.',
    ],
  ),
  'mixed-script': rule(
    3,
    ['verify-independently'],
    [
      'Mixed alphabets in a domain label',
      'This hostname mixes Latin, Cyrillic, or Greek letters within a label. Some letters can be difficult to tell apart.',
    ],
    [
      'Domeeninime osas on eri tähestikud',
      'Hostinime ühes osas kasutatakse ladina, kirillitsa või kreeka tähti läbisegi. Mõnda tähte on raske eristada.',
    ],
  ),
  'hidden-characters': rule(
    3,
    ['verify-independently'],
    [
      'Invisible or direction-changing characters',
      'Unicode formatting characters can hide text or change how it appears on screen.',
    ],
    [
      'Nähtamatud või suunda muutvad märgid',
      'Unicode’i vormindusmärgid võivad peita teksti või muuta selle kuvamise suunda.',
    ],
  ),
  'deep-subdomains': rule(
    1,
    ['verify-independently'],
    [
      'Many hostname labels',
      'A long chain of labels can make the destination harder to recognize. The extra labels may also be legitimate.',
    ],
    [
      'Hostinimes on palju osi',
      'Pikk hostinimi võib varjata tegelikku sihtkohta. Ka õiguspärased nimed võivad olla pikad.',
    ],
  ),
  shortener: rule(
    2,
    ['avoid-link'],
    [
      'Link shortener hostname',
      'A shortening service can hide the final destination. OpenShield does not resolve it.',
    ],
    ['Lühilinkide teenus', 'Lühilink võib peita lõpliku sihtkoha. OpenShield ei ava seda.'],
  ),
  'redirect-parameter': rule(
    2,
    ['avoid-link'],
    [
      'Possible redirect in the query',
      'A destination-like parameter contains another URL. The server could use it to redirect you.',
    ],
    [
      'Võimalik ümbersuunamine päringus',
      'Sihtkohta tähistavas parameetris on teine URL. Server võib sind sinna suunata.',
    ],
  ),
  'download-extension': rule(
    3,
    ['avoid-link'],
    [
      'Potentially executable download',
      'The path ends in a file extension commonly used for executable files or scripts.',
    ],
    [
      'Võimalik käivitatav allalaadimine',
      'Aadressi tee lõpeb faililaiendiga, mida sageli kasutatakse käivitatavate failide või skriptide puhul.',
    ],
  ),
  'account-language': rule(
    1,
    ['verify-independently'],
    [
      'Account or sign-in wording',
      'Account-related words in an address can appear in both legitimate links and impersonation attempts.',
    ],
    [
      'Konto või sisselogimisega seotud sõnad',
      'Kontoga seotud sõnad aadressis võivad viidata nii õiguspärasele lehele kui ka kellegi teisena esinemisele.',
    ],
  ),
  urgency: rule(
    1,
    ['verify-independently'],
    [
      'Pressure to act quickly',
      'A tight deadline can discourage you from checking who sent the request.',
    ],
    ['Surve kiiresti tegutseda', 'Lühike tähtaeg võib heidutada sind saatjat kontrollimast.'],
  ),
  'credentials-request': rule(
    4,
    ['protect-credentials'],
    [
      'Request for sensitive information',
      'The message appears to request a password, payment-card number, PIN, or one-time code.',
    ],
    [
      'Tundlike andmete küsimine',
      'Sõnum näib küsivat parooli, kaardinumbrit, PIN-koodi või ühekordset koodi.',
    ],
  ),
  'unusual-payment': rule(
    3,
    ['confirm-payment'],
    [
      'Unusual payment request',
      'The message pairs a payment instruction with gift cards, cryptocurrency, or a request to pay for a delivery.',
    ],
    [
      'Ebatavaline maksenõue',
      'Sõnum seostab maksejuhise kinkekaartide, krüptoraha või paki kohaletoimetamise eest tasumisega.',
    ],
  ),
  prize: rule(
    2,
    ['verify-independently'],
    [
      'Prize or guaranteed returns',
      'Unexpected prizes and promises of guaranteed returns can be used to prompt payments or requests for details.',
    ],
    [
      'Auhind või garanteeritud tootlus',
      'Ootamatute auhindade ja garanteeritud tootlusega võidakse meelitada raha või andmeid jagama.',
    ],
  ),
  secrecy: rule(
    2,
    ['verify-independently'],
    [
      'Request for secrecy',
      'Discouraging you from speaking to someone you trust can make a fraudulent request harder to identify.',
    ],
    [
      'Palve hoida saladust',
      'Kui sind heidutatakse usaldusväärse inimesega rääkimast, võib pettust olla raskem märgata.',
    ],
  ),
  'account-threat': rule(
    2,
    ['verify-independently'],
    [
      'Threat of account suspension',
      'Threatening to close or suspend an account can pressure you to follow an unsafe instruction.',
    ],
    [
      'Ähvardus konto sulgeda',
      'Konto sulgemise või peatamise ähvardusega võidakse survestada sind järgima ohtlikku juhist.',
    ],
  ),
  'payment-change': rule(
    3,
    ['confirm-payment'],
    [
      'Changed payment details',
      'Fraudulent invoices sometimes redirect a real payment to a different account.',
    ],
    ['Makseandmete muutus', 'Võltsitud arve võib suunata tegeliku makse teisele kontole.'],
  ),
  'reply-to-mismatch': rule(
    2,
    ['verify-independently'],
    [
      'From and Reply-To domains differ',
      'Replies may reach a different domain from the one visible in From. Legitimate mailing services can also use this setup.',
    ],
    [
      'From- ja Reply-To-väljal on eri domeenid',
      'Vastus võib minna muule domeenile kui saatja väljal kuvatud domeen. Seda võivad kasutada ka õiguspärased meiliteenused.',
    ],
  ),
  'html-email': rule(
    1,
    ['avoid-link'],
    [
      'HTML markup in the pasted text',
      'HTML email can display different link text from the underlying address. OpenShield handles the markup as plain text.',
    ],
    [
      'Kleebitud tekstis on HTML-märgistus',
      'HTML-kirjas võib lingi silt erineda sihtaadressist. OpenShield käsitleb märgistust lihttekstina.',
    ],
  ),
};

export const actions: Record<ActionId, Bilingual> = {
  'verify-independently': {
    en: 'Verify the request using an official app, saved bookmark, or a phone number you already trust.',
    et: 'Kontrolli palvet ametliku rakenduse, salvestatud järjehoidja või varem teada olnud telefoninumbri kaudu.',
  },
  'avoid-link': {
    en: 'Leave unfamiliar links and attachments unopened while you verify the source.',
    et: 'Enne allika kontrollimist ära ava tundmatuid linke ega manuseid.',
  },
  'protect-credentials': {
    en: 'Keep passwords, payment details, and one-time codes private.',
    et: 'Hoia paroolid, makseandmed ja ühekordsed koodid enda teada.',
  },
  'confirm-payment': {
    en: 'Confirm payment instructions with the intended recipient using a contact method you already trust.',
    et: 'Kinnita maksejuhised saajaga varem teada olnud kontaktandmete kaudu.',
  },
  'report-message': {
    en: 'If you suspect fraud, use your provider’s report phishing or spam option.',
    et: 'Pettuse kahtluse korral kasuta teenusepakkuja andmepüügist või rämpspostist teatamise võimalust.',
  },
};

export const shortenerHosts: ReadonlySet<string> = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'is.gd',
  'cutt.ly',
  'ow.ly',
  'rebrand.ly',
  'buff.ly',
]);

export const urlPatterns = {
  hiddenCharacters: /[\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u,
  redirectKey:
    /^(?:url|u|next|target|dest(?:ination)?|redirect(?:_?uri|_?url)?|continue|return(?:_?to|_?url)?)$/i,
  executable: /\.(?:exe|msi|scr|bat|cmd|ps1|vbs|js|jar|apk|hta)(?:[;\s]|$)/i,
  accountWords:
    /(?:^|[^a-z])(?:log[-_]?in|sign[-_]?in|verify[-_]?account|password[-_]?reset|kinnita[-_]?konto)(?:$|[^a-z])/i,
};

type MessageFinding = Extract<
  FindingId,
  | 'urgency'
  | 'credentials-request'
  | 'unusual-payment'
  | 'prize'
  | 'secrecy'
  | 'account-threat'
  | 'payment-change'
>;

export const messagePatterns: readonly (readonly [MessageFinding, RegExp])[] = [
  [
    'urgency',
    /\b(?:act now|(?:respond|pay|confirm) immediately|within (?:\d{1,2}|one|two|three) hours?|final (?:warning|notice)|last chance|tegutse kohe|viimane hoiatus|maksa kohe|vasta kohe|kinnita kohe|\d{1,2} tunni jooksul)\b/iu,
  ],
  [
    'credentials-request',
    /\b(?:send|share|provide|enter|submit|reply with|saada|jaga|sisesta|vasta)\s+(?:(?:us|your|the|a|me|oma|meile)\s+){0,3}(?:password|passcode|(?:one[- ]time|verification|2fa|security) code|(?:card|credit card) number|pin|parool(?:i)?|(?:turva|kinnitus|ühekordne\s+)kood(?:i)?|kaardinumber|kaardinumbri)\b/iu,
  ],
  [
    'unusual-payment',
    /\b(?:(?:pay|send|buy|purchase|maksa|saada|osta)\b[^.!?\n]{0,40}\b(?:gift cards?|bitcoin|crypto(?:currency)?|kinkekaar(?:t|did|te)|krüptoraha|redelivery fee)|(?:pay|maksa)\s+(?:(?:a|the|small)\s+){0,3}(?:delivery fee|tollitasu|pakitasu|kohaletoimetamise tasu))\b/iu,
  ],
  [
    'prize',
    /\b(?:you(?:'ve| have) won|claim your prize|guaranteed (?:returns|profit)|oled võitnud|võta auhind välja|garanteeritud tootlus)\b/iu,
  ],
  [
    'secrecy',
    /\b(?:do not tell anyone|don't tell anyone|keep this (?:secret|between us)|ära räägi kellelegi|hoia seda saladuses)\b/iu,
  ],
  [
    'account-threat',
    /\b(?:account (?:will|may) be (?:suspended|closed|locked)|konto (?:suletakse|peatatakse|lukustatakse))\b/iu,
  ],
  [
    'payment-change',
    /\b(?:(?:new|updated|changed) (?:bank (?:account|details)|payment details)|(?:uus|muutunud) (?:pangakonto|arvelduskonto)|uued makseandmed)\b/iu,
  ],
];
