import { test, expect, type Page } from '@playwright/test';
import { bypassLogin, handleMigrationDialog } from './helpers';

async function backBox(page: Page) {
  const back = page.getByRole('link', { name: '← Zurück' });
  await expect(back).toBeVisible();
  await expect
    .poll(async () => back.boundingBox(), { timeout: 5000 })
    .not.toBeNull();
  return (await back.boundingBox())!;
}

test.describe('Back button placement', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
    await page.goto('/');
    await handleMigrationDialog(page);
  });

  test('desktop overview and exercise share the same top-left corner', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.locator('a.category-card.mathe-card').click();
    const overview = await backBox(page);

    await page.getByRole('link', { name: 'Übung' }).click();
    await expect(page).toHaveURL(/\/mathe\/uebung$/);
    const exercise = await backBox(page);

    expect(Math.abs(overview.x - exercise.x)).toBeLessThan(2);
    expect(Math.abs(overview.y - exercise.y)).toBeLessThan(2);
    expect(overview.x).toBeLessThan(24);
    expect(overview.y).toBeLessThan(24);
  });

  test('portrait overview and exercise share the same bottom-left corner', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.locator('a.category-card.sachkunde-card').click();
    const overview = await backBox(page);

    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    await expect(page).toHaveURL(/\/sachkunde\/wiener-bezirke$/);
    const quiz = await backBox(page);

    await page.getByRole('link', { name: '← Zurück' }).click();
    await page.getByRole('link', { name: 'Wochentage' }).click();
    const sequence = await backBox(page);

    expect(Math.abs(overview.y - quiz.y)).toBeLessThan(2);
    expect(Math.abs(overview.y - sequence.y)).toBeLessThan(2);
    expect(overview.y).toBeGreaterThan(780);
  });

  test('portrait Mathe Übung uses the same bottom-left corner as the overview', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.locator('a.category-card.mathe-card').click();
    const overview = await backBox(page);

    await page.getByRole('link', { name: 'Übung' }).click();
    await expect(page).toHaveURL(/\/mathe\/uebung$/);
    const exercise = await backBox(page);

    expect(Math.abs(overview.x - exercise.x)).toBeLessThan(2);
    expect(Math.abs(overview.y - exercise.y)).toBeLessThan(2);
    expect(exercise.y).toBeGreaterThan(780);
  });
});
