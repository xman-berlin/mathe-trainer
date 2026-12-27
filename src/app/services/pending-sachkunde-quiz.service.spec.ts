import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PendingSachkundeQuizService } from './pending-sachkunde-quiz.service';
import { BITCOIN_QUESTIONS } from '../models/sachkunde.data';
import type { SachkundeQuestion } from './sachkunde-quiz.service';

const DISTRICT_QUESTION: SachkundeQuestion = {
  prompt: 'Wie heißt der 18. Wiener Gemeindebezirk?',
  options: ['Währing', 'Döbling', 'Hernals', 'Ottakring', 'Penzing'],
  correctIndex: 0,
  correctAnswer: 'Währing',
  itemKey: '18',
  statsType: 'sachkunde-bezirke-name',
};

describe('PendingSachkundeQuizService', () => {
  let service: PendingSachkundeQuizService;

  beforeEach(() => {
    spyOn(localStorage, 'getItem').and.returnValue(null);
    spyOn(localStorage, 'setItem');
    spyOn(localStorage, 'removeItem');

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), PendingSachkundeQuizService],
    });
    service = TestBed.inject(PendingSachkundeQuizService);
  });

  it('saves and loads an unsolved district question', () => {
    service.saveQuestion('districts', DISTRICT_QUESTION);
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'schlaufuchs-pending-sachkunde-districts',
      JSON.stringify({ question: DISTRICT_QUESTION })
    );

    (localStorage.getItem as jasmine.Spy).and.returnValue(
      JSON.stringify({ question: DISTRICT_QUESTION })
    );
    expect(service.load('districts')).toEqual({ question: DISTRICT_QUESTION });
  });

  it('keeps the answered item key so the next task can skip it', () => {
    service.markAnswered('states', 'Tirol');
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'schlaufuchs-pending-sachkunde-states',
      JSON.stringify({ excludeKey: 'Tirol' })
    );

    (localStorage.getItem as jasmine.Spy).and.returnValue(JSON.stringify({ excludeKey: 'Tirol' }));
    expect(service.load('states')).toEqual({ excludeKey: 'Tirol' });
  });

  it('clears invalid payloads', () => {
    (localStorage.getItem as jasmine.Spy).and.returnValue(
      JSON.stringify({ question: { ...DISTRICT_QUESTION, correctAnswer: 'Liesing' } })
    );
    expect(service.load('districts')).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledWith('schlaufuchs-pending-sachkunde-districts');
  });

  it('does not store a question for the wrong quiz', () => {
    service.saveQuestion('states', DISTRICT_QUESTION);
    expect(localStorage.setItem).not.toHaveBeenCalled();
  });

  it('saves and loads an unsolved Bitcoin question', () => {
    const def = BITCOIN_QUESTIONS[0];
    const question: SachkundeQuestion = {
      prompt: def.prompt,
      options: [def.correct, ...def.distractors],
      correctIndex: 0,
      correctAnswer: def.correct,
      itemKey: def.id,
      statsType: 'sachkunde-bitcoin',
    };
    service.saveQuestion('bitcoin', question);
    expect(localStorage.setItem).toHaveBeenCalledWith(
      'schlaufuchs-pending-sachkunde-bitcoin',
      JSON.stringify({ question })
    );

    (localStorage.getItem as jasmine.Spy).and.returnValue(JSON.stringify({ question }));
    expect(service.load('bitcoin')).toEqual({ question });
  });
});
