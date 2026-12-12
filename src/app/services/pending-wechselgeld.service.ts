import { Injectable } from '@angular/core';
import {
  isWechselgeldColorGroup,
  type WechselgeldProblem,
} from './wechselgeld-generator.service';

const STORAGE_KEY = 'schlaufuchs-pending-wechselgeld';

/**
 * Persists the current unsolved Wechselgeld task so leave/re-enter resumes it.
 */
@Injectable({ providedIn: 'root' })
export class PendingWechselgeldService {
  load(): WechselgeldProblem | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw) as Partial<WechselgeldProblem>;
      if (!this.isValid(data)) {
        this.clear();
        return null;
      }
      return data;
    } catch {
      this.clear();
      return null;
    }
  }

  save(problem: WechselgeldProblem): void {
    if (!this.isValid(problem)) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(problem));
    } catch {
      // ignore quota / private mode
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  private isValid(
    data: Partial<WechselgeldProblem> | null | undefined
  ): data is WechselgeldProblem {
    if (!data || typeof data !== 'object') return false;
    if (typeof data.propertyName !== 'string' || data.propertyName.length === 0) return false;
    if (typeof data.icon !== 'string' || data.icon.length === 0) return false;
    if (data.kind !== 'street' && data.kind !== 'station' && data.kind !== 'utility') return false;
    if (!isWechselgeldColorGroup(data.colorGroup)) return false;
    if (typeof data.city !== 'string' || data.city.length === 0) return false;
    if (!Number.isInteger(data.price) || (data.price as number) < 1) return false;
    if (!Number.isInteger(data.payment) || (data.payment as number) < 1) return false;
    if (!Number.isInteger(data.change) || (data.change as number) < 0) return false;
    if ((data.payment as number) - (data.price as number) !== data.change) return false;
    if (typeof data.storyText !== 'string' || data.storyText.length === 0) return false;
    if (!Number.isInteger(data.playerLevel) || (data.playerLevel as number) < 1) return false;
    return true;
  }
}
