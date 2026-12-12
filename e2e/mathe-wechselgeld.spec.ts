import { test, expect, type Page } from '@playwright/test';
import { bypassLogin } from './helpers';

async function enterAnswerViaKeypad(page: Page, answer: number): Promise<void> {
  for (const digit of String(answer)) {
    await page.locator('.keypad button', { hasText: digit, exact: true }).click();
  }
  await page.locator('.btn-ok').click();
}

const SEEDED_PROBLEM = {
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

test.describe('Mathe Wechselgeld', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
  });

  test('should show wechselgeld exercise with deed cards and keypad', async ({ page }) => {
    await page.goto('/mathe/wechselgeld');

    await expect(page.getByRole('heading', { name: 'Wechselgeld berechnen' })).toBeVisible();
    await expect(page.locator('.task-card')).toBeVisible();
    await expect(page.locator('.deed-card')).toBeVisible();
    await expect(page.locator('.bill-card')).toBeVisible();
    await expect(page.locator('.story-text')).toContainText('Wechselgeld');
    await expect(page.locator('app-exercise-status-card')).toBeVisible();
    await expect(page.locator('.keypad')).toBeVisible();
  });

  test('should resume a seeded Austrian street and grade the change', async ({ page }) => {
    await page.goto('/mathe');
    await page.evaluate((problem) => {
      localStorage.setItem('schlaufuchs-pending-wechselgeld', JSON.stringify(problem));
    }, SEEDED_PROBLEM);

    await page.goto('/mathe/wechselgeld');

    await expect(page.locator('.deed-name')).toContainText('Neuer Platz');
    await expect(page.locator('.deed-city')).toContainText('Klagenfurt');
    await expect(page.locator('.bill-amount')).toContainText('500€');
    await enterAnswerViaKeypad(page, 280);

    await expect(page.locator('.feedback-correct')).toBeVisible({ timeout: 2000 });
  });
});
