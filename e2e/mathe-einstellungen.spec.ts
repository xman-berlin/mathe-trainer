import { test, expect } from '@playwright/test';
import { bypassLogin } from './helpers';

test.describe('Mathe overview settings', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
    await page.goto('/mathe');
  });

  test('should not show a Zahlenraum control (Übung uses the difficulty level)', async ({
    page,
  }) => {
    await expect(page.getByRole('heading', { name: 'Heutige Statistik' })).toBeVisible();
    await expect(page.locator('.range-label')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Zahlenraum ändern' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Zahlenraum festlegen' })).toHaveCount(0);
  });
});
