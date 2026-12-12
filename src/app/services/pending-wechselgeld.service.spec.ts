import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { PendingWechselgeldService } from './pending-wechselgeld.service';
import type { WechselgeldProblem } from './wechselgeld-generator.service';

describe('PendingWechselgeldService', () => {
  let service: PendingWechselgeldService;

  const sample: WechselgeldProblem = {
    propertyName: 'Neuer Platz',
    icon: '⛲',
    kind: 'street',
    colorGroup: 'red',
    city: 'Klagenfurt',
    price: 220,
    payment: 500,
    change: 280,
    storyText:
      'Die Straße „Neuer Platz“ (Klagenfurt) kostet 220€. Du gibst 500€. Wie viel Wechselgeld bekommst du?',
    playerLevel: 3,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), PendingWechselgeldService],
    });
    service = TestBed.inject(PendingWechselgeldService);
    localStorage.removeItem('schlaufuchs-pending-wechselgeld');
  });

  it('should save and load a valid problem', () => {
    service.save(sample);
    expect(service.load()).toEqual(sample);
  });

  it('should clear pending problem', () => {
    service.save(sample);
    service.clear();
    expect(service.load()).toBeNull();
  });

  it('should reject mismatched change', () => {
    service.save({ ...sample, change: 100 });
    expect(service.load()).toBeNull();
  });

  it('should reject legacy payloads without colorGroup', () => {
    const { colorGroup: _color, city: _city, ...legacy } = sample;
    localStorage.setItem('schlaufuchs-pending-wechselgeld', JSON.stringify(legacy));
    expect(service.load()).toBeNull();
  });
});
