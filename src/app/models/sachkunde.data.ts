/** Canonical Sachkunde quiz data for elementary-school spelling. */

export interface ViennaDistrict {
  number: number;
  name: string;
}

export interface AustrianState {
  state: string;
  capital: string;
}

/** All 23 Viennese municipal districts, official spellings. */
export const VIENNA_DISTRICTS: readonly ViennaDistrict[] = [
  { number: 1, name: 'Innere Stadt' },
  { number: 2, name: 'Leopoldstadt' },
  { number: 3, name: 'Landstraße' },
  { number: 4, name: 'Wieden' },
  { number: 5, name: 'Margareten' },
  { number: 6, name: 'Mariahilf' },
  { number: 7, name: 'Neubau' },
  { number: 8, name: 'Josefstadt' },
  { number: 9, name: 'Alsergrund' },
  { number: 10, name: 'Favoriten' },
  { number: 11, name: 'Simmering' },
  { number: 12, name: 'Meidling' },
  { number: 13, name: 'Hietzing' },
  { number: 14, name: 'Penzing' },
  { number: 15, name: 'Rudolfsheim-Fünfhaus' },
  { number: 16, name: 'Ottakring' },
  { number: 17, name: 'Hernals' },
  { number: 18, name: 'Währing' },
  { number: 19, name: 'Döbling' },
  { number: 20, name: 'Brigittenau' },
  { number: 21, name: 'Floridsdorf' },
  { number: 22, name: 'Donaustadt' },
  { number: 23, name: 'Liesing' },
];

/**
 * Nine Austrian states and capitals.
 * Capitals use the short school spelling already used elsewhere in the app
 * (Wechselgeld: „Klagenfurt“, not „Klagenfurt am Wörthersee“).
 */
export const AUSTRIAN_STATES: readonly AustrianState[] = [
  { state: 'Burgenland', capital: 'Eisenstadt' },
  { state: 'Kärnten', capital: 'Klagenfurt' },
  { state: 'Niederösterreich', capital: 'St. Pölten' },
  { state: 'Oberösterreich', capital: 'Linz' },
  { state: 'Salzburg', capital: 'Salzburg' },
  { state: 'Steiermark', capital: 'Graz' },
  { state: 'Tirol', capital: 'Innsbruck' },
  { state: 'Vorarlberg', capital: 'Bregenz' },
  { state: 'Wien', capital: 'Wien' },
];

export const SACHKUNDE_OPTION_COUNT = 5;

/** Grade-3 Bitcoin facts: short questions, fixed answers, no prices or trading. */
export interface BitcoinQuestionDef {
  id: string;
  prompt: string;
  correct: string;
  distractors: readonly [string, string, string, string];
  hint?: string;
}

const SATOSHI_HINT =
  'Satoshi ist die kleinste Bitcoin-Einheit. Satoshi Nakamoto ist der Name des Erfinders.';

export const BITCOIN_QUESTIONS: readonly BitcoinQuestionDef[] = [
  {
    id: 'max-supply',
    prompt: 'Wie viele Bitcoins gibt es höchstens?',
    correct: '21 Millionen',
    distractors: ['21 Tausend', '100 Millionen', '1 Million', '50 Millionen'],
  },
  {
    id: 'smallest-unit',
    prompt: 'Wie heißt die kleinste Einheit von Bitcoin?',
    correct: 'Satoshi',
    distractors: ['Cent', 'Euro', 'Groschen', 'Bitcoin'],
    hint: SATOSHI_HINT,
  },
  {
    id: 'satoshis-per-bitcoin',
    prompt: 'Wie viele Satoshis sind ein Bitcoin?',
    correct: '100 Millionen',
    distractors: ['100', '1000', '1 Million', '21 Millionen'],
    hint: SATOSHI_HINT,
  },
  {
    id: 'satoshi-smaller',
    prompt: 'Ist ein Satoshi größer oder kleiner als ein Bitcoin?',
    correct: 'kleiner',
    distractors: ['größer', 'gleich groß', 'doppelt so groß', 'halb so groß'],
  },
  {
    id: 'divisible',
    prompt: 'Kann man einen Bitcoin in kleinere Stücke teilen?',
    correct: 'Ja',
    distractors: ['Nein', 'Nur in zwei Hälften', 'Nur ganze Bitcoins', 'Nur in Cent'],
  },
  {
    id: 'what-is-bitcoin',
    prompt: 'Was ist Bitcoin?',
    correct: 'digitales Geld',
    distractors: ['Papiergeld', 'eine Münze zum Anfassen', 'eine Briefmarke', 'ein Spielzeug'],
  },
  {
    id: 'not-physical',
    prompt: 'Kann man Bitcoin wie eine Münze in der Hand halten?',
    correct: 'Nein',
    distractors: ['Ja', 'Nur am Wochenende', 'Nur in Österreich', 'Nur als Schein'],
  },
  {
    id: 'inventor',
    prompt: 'Wie heißt der Erfinder von Bitcoin?',
    correct: 'Satoshi Nakamoto',
    distractors: ['Albert Einstein', 'ein König', 'eine Bank', 'niemand hat einen Namen'],
    hint: SATOSHI_HINT,
  },
  {
    id: 'start-year',
    prompt: 'In welchem Jahr startete Bitcoin?',
    correct: '2009',
    distractors: ['1990', '2000', '2015', '2020'],
  },
  {
    id: 'blockchain',
    prompt: 'Wie heißt die Liste, in der die Bitcoin-Überweisungen stehen?',
    correct: 'Blockchain',
    distractors: ['Tagebuch', 'Stundenplan', 'Telefonbuch', 'Einkaufszettel'],
  },
  {
    id: 'wallet',
    prompt: 'Wie heißt die digitale Geldbörse für Bitcoin?',
    correct: 'Wallet',
    distractors: ['Sparschwein', 'Schultasche', 'Briefkasten', 'Federmappe'],
  },
  {
    id: 'no-owner',
    prompt: 'Gehört Bitcoin einem Land oder einer Bank?',
    correct: 'Nein',
    distractors: ['Ja, nur Österreich', 'Ja, nur einer Bank', 'Ja, nur der Schule', 'Ja, allen Ländern'],
  },
  {
    id: 'secret-password',
    prompt: 'Darf man sein geheimes Bitcoin-Passwort weitergeben?',
    correct: 'Nein',
    distractors: ['Ja, an Freunde', 'Ja, an die Klasse', 'Ja, im Internet', 'Ja, an Fremde'],
  },
  {
    id: 'bitcoin-vs-satoshi',
    prompt: 'Was ist mehr: 1 Bitcoin oder 1 Satoshi?',
    correct: '1 Bitcoin',
    distractors: ['1 Satoshi', 'beide gleich', '1 Cent', '1 Euro'],
  },
];
