import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { WechselgeldGeneratorService } from './wechselgeld-generator.service';

describe('WechselgeldGeneratorService', () => {
  let service: WechselgeldGeneratorService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), WechselgeldGeneratorService],
    });
    service = TestBed.inject(WechselgeldGeneratorService);
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  it('should generate Austrian Monopoly problems where change = payment - price', () => {
    for (let level = 1; level <= 5; level++) {
      for (let i = 0; i < 20; i++) {
        const problem = service.generate(level);
        expect(problem.change).toBe(problem.payment - problem.price);
        expect(problem.change).toBeGreaterThanOrEqual(1);
        expect(problem.change).toBeLessThanOrEqual(999);
        expect(problem.payment).toBeGreaterThan(problem.price);
        expect(problem.city.length).toBeGreaterThan(0);
        expect(problem.colorGroup).toBeTruthy();
        expect(problem.storyText).toContain(problem.propertyName);
        expect(problem.playerLevel).toBe(level);
      }
    }
  });

  it('should clamp invalid levels into 1..5', () => {
    expect(service.generate(0).playerLevel).toBe(1);
    expect(service.generate(99).playerLevel).toBe(5);
  });

  it('should use real Austrian street names', () => {
    const names = new Set<string>();
    for (let i = 0; i < 80; i++) {
      names.add(service.generate(5).propertyName);
    }
    // Dark-blue / green Wien streets should appear at high levels
    const austrian = ['Graben', 'Kärntner Straße', 'Kaiserstraße', 'Getreidegasse', 'Neuer Platz'];
    expect(austrian.some((name) => names.has(name))).toBeTrue();
  });
});
