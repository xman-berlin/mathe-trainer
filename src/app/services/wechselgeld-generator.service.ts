import { Injectable } from '@angular/core';

export type WechselgeldPropertyKind = 'street' | 'station' | 'utility';

/** Classic Monopoly title-deed color groups (Austrian board). */
export type WechselgeldColorGroup =
  | 'brown'
  | 'lightblue'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'darkblue'
  | 'station'
  | 'utility';

export interface WechselgeldProperty {
  name: string;
  icon: string;
  price: number;
  kind: WechselgeldPropertyKind;
  colorGroup: WechselgeldColorGroup;
  /** City / region label shown on the deed card */
  city: string;
}

export interface WechselgeldProblem {
  propertyName: string;
  icon: string;
  kind: WechselgeldPropertyKind;
  colorGroup: WechselgeldColorGroup;
  city: string;
  price: number;
  payment: number;
  change: number;
  storyText: string;
  /** Player difficulty tier when generated (for pending restore) */
  playerLevel: number;
}

/**
 * Austrian standard Monopoly board (Wikipedia „Monopoly, österreichische Grundversion“).
 * Prices match classic title deeds; keypad answers stay ≤ 999.
 */
const PROPERTIES: readonly WechselgeldProperty[] = [
  // Braun — Eisenstadt
  { name: 'Esterhazy-Straße', icon: '🏠', price: 60, kind: 'street', colorGroup: 'brown', city: 'Eisenstadt' },
  { name: 'Kremser Gasse', icon: '🏠', price: 60, kind: 'street', colorGroup: 'brown', city: 'Krems' },
  // Hellblau — Graz
  { name: 'Grieskai', icon: '🌊', price: 100, kind: 'street', colorGroup: 'lightblue', city: 'Graz' },
  { name: 'Herrengasse', icon: '🏛️', price: 100, kind: 'street', colorGroup: 'lightblue', city: 'Graz' },
  { name: 'Annenstraße', icon: '🚏', price: 120, kind: 'street', colorGroup: 'lightblue', city: 'Graz' },
  // Rosa — Linz
  { name: 'Untere Donaulände', icon: '⛵', price: 140, kind: 'street', colorGroup: 'pink', city: 'Linz' },
  { name: 'Taubenmarkt', icon: '🕊️', price: 140, kind: 'street', colorGroup: 'pink', city: 'Linz' },
  { name: 'Landstraße', icon: '🛍️', price: 160, kind: 'street', colorGroup: 'pink', city: 'Linz' },
  // Orange — Innsbruck
  { name: 'Maria-Theresien-Straße', icon: '👑', price: 180, kind: 'street', colorGroup: 'orange', city: 'Innsbruck' },
  { name: 'Herzog-Friedrich-Straße', icon: '🏰', price: 180, kind: 'street', colorGroup: 'orange', city: 'Innsbruck' },
  { name: 'Andreas-Hofer-Straße', icon: '⛰️', price: 200, kind: 'street', colorGroup: 'orange', city: 'Innsbruck' },
  // Rot — Klagenfurt
  { name: '10. Oktober-Straße', icon: '📅', price: 220, kind: 'street', colorGroup: 'red', city: 'Klagenfurt' },
  { name: 'Neuer Platz', icon: '⛲', price: 220, kind: 'street', colorGroup: 'red', city: 'Klagenfurt' },
  { name: 'Kramergasse', icon: '🏪', price: 240, kind: 'street', colorGroup: 'red', city: 'Klagenfurt' },
  // Gelb — Salzburg
  { name: 'Hellbrunner Straße', icon: '🌳', price: 260, kind: 'street', colorGroup: 'yellow', city: 'Salzburg' },
  { name: 'Domplatz', icon: '⛪', price: 260, kind: 'street', colorGroup: 'yellow', city: 'Salzburg' },
  { name: 'Getreidegasse', icon: '🎵', price: 280, kind: 'street', colorGroup: 'yellow', city: 'Salzburg' },
  // Grün — Wien
  { name: 'Mariahilfer Straße', icon: '🛍️', price: 300, kind: 'street', colorGroup: 'green', city: 'Wien' },
  { name: 'Kärntner Straße', icon: '✨', price: 300, kind: 'street', colorGroup: 'green', city: 'Wien' },
  { name: 'Graben', icon: '💎', price: 320, kind: 'street', colorGroup: 'green', city: 'Wien' },
  // Dunkelblau — Wien
  { name: 'Kornmarktplatz', icon: '🏛️', price: 350, kind: 'street', colorGroup: 'darkblue', city: 'Wien' },
  { name: 'Kaiserstraße', icon: '🏆', price: 400, kind: 'street', colorGroup: 'darkblue', city: 'Wien' },
  // Bahnhöfe
  { name: 'Westbahnhof', icon: '🚂', price: 200, kind: 'station', colorGroup: 'station', city: 'Wien' },
  { name: 'Bahnhof Wien', icon: '🚂', price: 200, kind: 'station', colorGroup: 'station', city: 'Wien' },
  { name: 'Franz-Josefs-Bahnhof', icon: '🚂', price: 200, kind: 'station', colorGroup: 'station', city: 'Wien' },
  { name: 'Zentralbahnhof', icon: '🚂', price: 200, kind: 'station', colorGroup: 'station', city: 'Österreich' },
  // Werke
  { name: 'Elektrizitätswerk', icon: '⚡', price: 150, kind: 'utility', colorGroup: 'utility', city: 'Österreich' },
  { name: 'Wasserwerk', icon: '💧', price: 150, kind: 'utility', colorGroup: 'utility', city: 'Österreich' },
];

const BILLS = [50, 100, 200, 500] as const;

const COLOR_GROUPS: readonly WechselgeldColorGroup[] = [
  'brown',
  'lightblue',
  'pink',
  'orange',
  'red',
  'yellow',
  'green',
  'darkblue',
  'station',
  'utility',
];

@Injectable({ providedIn: 'root' })
export class WechselgeldGeneratorService {
  generate(level: number): WechselgeldProblem {
    const playerLevel = Math.min(5, Math.max(1, Math.floor(level)));
    const effective =
      playerLevel > 1 && Math.random() < 0.2 ? playerLevel - 1 : playerLevel;

    for (let attempt = 0; attempt < 40; attempt++) {
      const problem = this.tryGenerate(effective, playerLevel);
      if (problem) return problem;
    }

    return this.buildProblem(
      {
        name: 'Neuer Platz',
        icon: '⛲',
        price: 220,
        kind: 'street',
        colorGroup: 'red',
        city: 'Klagenfurt',
      },
      500,
      playerLevel
    );
  }

  private tryGenerate(effectiveLevel: number, playerLevel: number): WechselgeldProblem | null {
    const pool = this.propertiesForLevel(effectiveLevel);
    if (pool.length === 0) return null;

    // Prefer picking a color group first so consecutive cards feel varied
    const groups = [...new Set(pool.map((p) => p.colorGroup))];
    const group = groups[Math.floor(Math.random() * groups.length)];
    const inGroup = pool.filter((p) => p.colorGroup === group);
    const property = inGroup[Math.floor(Math.random() * inGroup.length)];

    const payments = this.paymentsFor(property.price, effectiveLevel);
    if (payments.length === 0) return null;
    const payment = payments[Math.floor(Math.random() * payments.length)];
    return this.buildProblem(property, payment, playerLevel);
  }

  private buildProblem(
    property: WechselgeldProperty,
    payment: number,
    playerLevel: number
  ): WechselgeldProblem {
    const change = payment - property.price;
    const kindLabel = this.kindLabel(property.kind);
    const storyText = `${kindLabel} „${property.name}“ (${property.city}) kostet ${property.price}€. Du gibst ${payment}€. Wie viel Wechselgeld bekommst du?`;
    return {
      propertyName: property.name,
      icon: property.icon,
      kind: property.kind,
      colorGroup: property.colorGroup,
      city: property.city,
      price: property.price,
      payment,
      change,
      storyText,
      playerLevel,
    };
  }

  private kindLabel(kind: WechselgeldPropertyKind): string {
    switch (kind) {
      case 'station':
        return 'Der Bahnhof';
      case 'utility':
        return 'Das Werk';
      default:
        return 'Die Straße';
    }
  }

  private propertiesForLevel(level: number): WechselgeldProperty[] {
    const [min, max] = this.priceRange(level);
    return PROPERTIES.filter((p) => p.price >= min && p.price <= max);
  }

  private priceRange(level: number): [number, number] {
    switch (level) {
      case 1:
        return [60, 120];
      case 2:
        return [100, 180];
      case 3:
        return [150, 260];
      case 4:
        return [200, 320];
      default:
        return [220, 400];
    }
  }

  private paymentsFor(price: number, level: number): number[] {
    const preferredBills = this.billsForLevel(level);
    const candidates = preferredBills.filter((bill) => {
      const change = bill - price;
      return change >= 1 && change <= 999;
    });
    if (candidates.length > 0) {
      candidates.sort((a, b) => a - b);
      if (candidates.length === 1 || Math.random() < 0.7) return [candidates[0]];
      return [candidates[Math.floor(Math.random() * candidates.length)]];
    }
    return BILLS.filter((bill) => bill - price >= 1 && bill - price <= 999);
  }

  private billsForLevel(level: number): number[] {
    switch (level) {
      case 1:
        return [100, 200];
      case 2:
        return [200, 500];
      case 3:
        return [200, 500];
      case 4:
        return [500];
      default:
        return [500];
    }
  }
}

export function isWechselgeldColorGroup(value: unknown): value is WechselgeldColorGroup {
  return typeof value === 'string' && (COLOR_GROUPS as readonly string[]).includes(value);
}
