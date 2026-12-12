import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { PendingWechselgeldService } from './pending-wechselgeld.service';
import type { WechselgeldProblem } from './wechselgeld-generator.service';

describe('PendingWechselgeldService', () => {
  let service: PendingWechselgeldService;

  const sample: WechselgeldProblem = {
    propertyName: 'Opernplatz',
    icon: '🎶',
    kind: 'street',
    price: 220,
    payment: 500,
    change: 280,
    storyText: 'Die Straße „Opernplatz“ kostet 220€. Du gibst 500€. Wie viel Wechselgeld bekommst du?',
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

  it('should reject incomplete payloads', () => {
    localStorage.setItem(
      'schlaufuchs-pending-wechselgeld',
      JSON.stringify({ propertyName: 'X', price: 10 })
    );
    expect(service.load()).toBeNull();
  });
});
