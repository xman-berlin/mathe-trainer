import { Injectable } from '@angular/core';

export type WechselgeldPropertyKind = 'street' | 'station' | 'utility';

export interface WechselgeldProperty {
  name: string;
  icon: string;
  price: number;
  kind: WechselgeldPropertyKind;
}

export interface WechselgeldProblem {
  propertyName: string;
  icon: string;
  kind: WechselgeldPropertyKind;
  price: number;
  payment: number;
  change: number;
  storyText: string;
  /** Player difficulty tier when generated (for pending restore) */
  playerLevel: number;
}

/** Monopoly-style prices (German board feel), capped for 3-digit keypad answers. */
const PROPERTIES: readonly WechselgeldProperty[] = [
  { name: 'Rosenstraße', icon: '🏠', price: 60, kind: 'street' },
  { name: 'Tulpenweg', icon: '🏠', price: 60, kind: 'street' },
  { name: 'Parkstraße', icon: '🏘️', price: 80, kind: 'street' },
  { name: 'Gartenweg', icon: '🏘️', price: 100, kind: 'street' },
  { name: 'Seestraße', icon: '🌊', price: 100, kind: 'street' },
  { name: 'Poststraße', icon: '📮', price: 120, kind: 'street' },
  { name: 'Theaterstraße', icon: '🎭', price: 140, kind: 'street' },
  { name: 'Museumsstraße', icon: '🏛️', price: 140, kind: 'street' },
  { name: 'Bahnhof Nord', icon: '🚂', price: 200, kind: 'station' },
  { name: 'Bahnhof Süd', icon: '🚂', price: 200, kind: 'station' },
  { name: 'Bahnhof Ost', icon: '🚂', price: 200, kind: 'station' },
  { name: 'Bahnhof West', icon: '🚂', price: 200, kind: 'station' },
  { name: 'Opernplatz', icon: '🎶', price: 220, kind: 'street' },
  { name: 'Rathausplatz', icon: '🏢', price: 220, kind: 'street' },
  { name: 'Schlossallee', icon: '🏰', price: 240, kind: 'street' },
  { name: 'Parkallee', icon: '🌳', price: 260, kind: 'street' },
  { name: 'Elektrowerk', icon: '⚡', price: 150, kind: 'utility' },
  { name: 'Wasserwerk', icon: '💧', price: 150, kind: 'utility' },
  { name: 'Hauptstraße', icon: '🌆', price: 280, kind: 'street' },
  { name: 'Kaiserstraße', icon: '👑', price: 300, kind: 'street' },
  { name: 'Boulevard', icon: '✨', price: 320, kind: 'street' },
  { name: 'Sternstraße', icon: '⭐', price: 350, kind: 'street' },
  { name: 'Goldene Meile', icon: '🏆', price: 400, kind: 'street' },
  // Small starter prices for Maus
  { name: 'Spielplatz', icon: '🛝', price: 40, kind: 'street' },
  { name: 'Kiosk', icon: '🏪', price: 50, kind: 'street' },
  { name: 'Eisdiele', icon: '🍦', price: 30, kind: 'street' },
];

const BILLS = [50, 100, 200, 500] as const;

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

    // Deterministic fallback
    return this.buildProblem(
      { name: 'Opernplatz', icon: '🎶', price: 220, kind: 'street' },
      500,
      playerLevel
    );
  }

  private tryGenerate(effectiveLevel: number, playerLevel: number): WechselgeldProblem | null {
    const pool = this.propertiesForLevel(effectiveLevel);
    if (pool.length === 0) return null;
    const property = pool[Math.floor(Math.random() * pool.length)];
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
    const storyText = `${kindLabel} „${property.name}“ kostet ${property.price}€. Du gibst ${payment}€. Wie viel Wechselgeld bekommst du?`;
    return {
      propertyName: property.name,
      icon: property.icon,
      kind: property.kind,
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

  /** Price band per difficulty tier. */
  private propertiesForLevel(level: number): WechselgeldProperty[] {
    const [min, max] = this.priceRange(level);
    return PROPERTIES.filter((p) => p.price >= min && p.price <= max);
  }

  private priceRange(level: number): [number, number] {
    switch (level) {
      case 1:
        return [30, 80];
      case 2:
        return [60, 140];
      case 3:
        return [140, 260];
      case 4:
        return [200, 320];
      default:
        return [220, 400];
    }
  }

  /**
   * Prefer classic board-game bills strictly larger than the price.
   * Change must stay in 1..999 for the numeric keypad.
   */
  private paymentsFor(price: number, level: number): number[] {
    const preferredBills = this.billsForLevel(level);
    const candidates = preferredBills.filter((bill) => {
      const change = bill - price;
      return change >= 1 && change <= 999;
    });
    // Prefer the smallest fitting bill (Monopoly-like), with a light chance of a larger one
    if (candidates.length > 0) {
      candidates.sort((a, b) => a - b);
      if (candidates.length === 1 || Math.random() < 0.7) return [candidates[0]];
      return [candidates[Math.floor(Math.random() * candidates.length)]];
    }

    // Fallback: next bill above price from full set
    return BILLS.filter((bill) => bill - price >= 1 && bill - price <= 999);
  }

  private billsForLevel(level: number): number[] {
    switch (level) {
      case 1:
        return [50, 100];
      case 2:
        return [100, 200];
      case 3:
        return [200, 500];
      case 4:
        return [500];
      default:
        return [500];
    }
  }
}
