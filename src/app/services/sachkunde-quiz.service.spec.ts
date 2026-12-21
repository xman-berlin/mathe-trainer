import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AUSTRIAN_STATES, VIENNA_DISTRICTS } from '../models/sachkunde.data';
import {
  SachkundeQuizService,
  buildChoiceOptions,
  shuffleArray,
} from './sachkunde-quiz.service';

describe('SachkundeQuizService', () => {
  let service: SachkundeQuizService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), SachkundeQuizService],
    });
    service = TestBed.inject(SachkundeQuizService);
  });

  it('should list all 23 Vienna districts with official names', () => {
    const districts = service.getDistricts();
    expect(districts.length).toBe(23);
    expect(districts.map((d) => d.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
    ]);
    expect(districts[0]).toEqual({ number: 1, name: 'Innere Stadt' });
    expect(districts[14]).toEqual({ number: 15, name: 'Rudolfsheim-Fünfhaus' });
    expect(districts[22]).toEqual({ number: 23, name: 'Liesing' });
    expect(new Set(districts.map((d) => d.name)).size).toBe(23);
  });

  it('should list all 9 Austrian states and capitals', () => {
    const states = service.getStates();
    expect(states.length).toBe(9);
    expect(states).toEqual([
      { state: 'Burgenland', capital: 'Eisenstadt' },
      { state: 'Kärnten', capital: 'Klagenfurt' },
      { state: 'Niederösterreich', capital: 'St. Pölten' },
      { state: 'Oberösterreich', capital: 'Linz' },
      { state: 'Salzburg', capital: 'Salzburg' },
      { state: 'Steiermark', capital: 'Graz' },
      { state: 'Tirol', capital: 'Innsbruck' },
      { state: 'Vorarlberg', capital: 'Bregenz' },
      { state: 'Wien', capital: 'Wien' },
    ]);
  });

  it('should build 5 unique shuffled options including the correct answer', () => {
    const pool = VIENNA_DISTRICTS.map((d) => d.name);
    for (let i = 0; i < 40; i++) {
      const { options, correctIndex } = buildChoiceOptions('Favoriten', pool);
      expect(options.length).toBe(5);
      expect(new Set(options).size).toBe(5);
      expect(options[correctIndex]).toBe('Favoriten');
      expect(options).toContain('Favoriten');
    }
  });

  it('should generate number-to-name district questions', () => {
    for (let i = 0; i < 30; i++) {
      const q = service.generateDistrictQuestion('number-to-name');
      expect(q.options.length).toBe(5);
      expect(new Set(q.options).size).toBe(5);
      expect(q.options[q.correctIndex]).toBe(q.correctAnswer);
      expect(VIENNA_DISTRICTS.some((d) => d.name === q.correctAnswer)).toBeTrue();
      expect(q.prompt).toContain('Wiener Gemeindebezirk');
      expect(q.options.every((name) => VIENNA_DISTRICTS.some((d) => d.name === name))).toBeTrue();
    }
  });

  it('should generate name-to-number district questions', () => {
    for (let i = 0; i < 30; i++) {
      const q = service.generateDistrictQuestion('name-to-number');
      expect(q.options.length).toBe(5);
      expect(new Set(q.options).size).toBe(5);
      expect(q.options[q.correctIndex]).toBe(q.correctAnswer);
      const number = Number(q.correctAnswer);
      expect(number).toBeGreaterThanOrEqual(1);
      expect(number).toBeLessThanOrEqual(23);
      expect(q.prompt).toContain('Welche Nummer hat der Bezirk');
    }
  });

  it('should generate both state quiz directions', () => {
    const capitals = new Set(AUSTRIAN_STATES.map((s) => s.capital));
    const states = new Set(AUSTRIAN_STATES.map((s) => s.state));

    for (let i = 0; i < 20; i++) {
      const toCapital = service.generateStateQuestion('state-to-capital');
      expect(toCapital.options.length).toBe(5);
      expect(new Set(toCapital.options).size).toBe(5);
      expect(capitals.has(toCapital.correctAnswer)).toBeTrue();
      expect(toCapital.prompt).toContain('Landeshauptstadt');

      const toState = service.generateStateQuestion('capital-to-state');
      expect(toState.options.length).toBe(5);
      expect(new Set(toState.options).size).toBe(5);
      expect(states.has(toState.correctAnswer)).toBeTrue();
      expect(toState.prompt).toContain('Bundesland');
    }
  });

  it('shuffleArray should keep the same items', () => {
    const input = [1, 2, 3, 4, 5];
    const shuffled = shuffleArray(input, () => 0.3);
    expect(shuffled.slice().sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
