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
export const SACHKUNDE_DEFAULT_ROUND_SIZE = 10;
export const SACHKUNDE_ROUND_SIZE_CHOICES = [5, 10, 15, 20] as const;
