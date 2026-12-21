import { test, expect } from '@playwright/test';
import { bypassLogin, handleMigrationDialog } from './helpers';

test.describe('Sachkunde exercises', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
    await page.goto('/');
    await handleMigrationDialog(page);
    await page.locator('a.category-card.sachkunde-card').click();
    await expect(page).toHaveURL(/\/sachkunde$/);
  });

  test('overview shows stats, daily goals and five tiles', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Heutige Statistik' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ziele bearbeiten' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Wiener Bezirke' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Bundesländer' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Wochentage' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Monate' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Alphabet' })).toBeVisible();
  });

  test('district quiz offers five options and both directions', async ({ page }) => {
    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    await expect(page.locator('.option-btn')).toHaveCount(5);
    await expect(page.getByText(/Aufgabe 1 \/ 10/)).toBeVisible();

    await page.getByRole('button', { name: 'Name → Nummer' }).click();
    await expect(page.getByText(/Welche Nummer hat der Bezirk/)).toBeVisible();
    await expect(page.locator('.option-btn')).toHaveCount(5);

    await page.locator('.option-btn').first().click();
    await expect(page.locator('.feedback-message')).toBeVisible();
  });

  test('state quiz offers five options and both directions', async ({ page }) => {
    await page.getByRole('link', { name: 'Bundesländer' }).click();
    await expect(page.locator('.option-btn')).toHaveCount(5);
    await page.getByRole('button', { name: 'Hauptstadt → Land' }).click();
    await expect(page.getByText(/Zu welchem Bundesland gehört/)).toBeVisible();
    await expect(page.locator('.option-btn')).toHaveCount(5);
  });

  test('legacy deutsch sequence urls redirect to sachkunde', async ({ page }) => {
    await page.goto('/deutsch/monate');
    await expect(page).toHaveURL(/\/sachkunde\/monate$/);
    await expect(page.getByText('🗓️ Monate')).toBeVisible();
  });

  test('landscape: task on the left, five options on the right', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    await expect(page.locator('.task-card')).toBeVisible();
    await expect(page.locator('.option-btn')).toHaveCount(5);

    const taskBox = await page.locator('.task-card').boundingBox();
    const optionsBox = await page.locator('.options-grid').boundingBox();
    expect(taskBox).toBeTruthy();
    expect(optionsBox).toBeTruthy();
    expect(taskBox!.x + taskBox!.width).toBeLessThanOrEqual(optionsBox!.x + 8);
    expect(Math.abs(taskBox!.y - optionsBox!.y)).toBeLessThan(80);
  });
});
