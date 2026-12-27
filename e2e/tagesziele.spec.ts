import { test, expect } from '@playwright/test';
import { bypassLogin, handleMigrationDialog } from './helpers';

test.describe('Tagesziele pro Übung', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
    await page.goto('/');
    await handleMigrationDialog(page);
  });

  test('home shows roll-up goals with catalog defaults', async ({ page }) => {
    // Mathe 15+5+5+5=30, Uhrzeit 10+5+5=20, Deutsch 10, Sachkunde 10+10+5+5+5+5=40, Englisch 20
    // Use card classes — /Deutsch/ also matches Englisch copy ("deutsche …").
    await expect(page.locator('a.category-card.mathe-card')).toContainText(/Ziel:\s*0\/30/);
    await expect(page.locator('a.category-card.uhrzeit-card')).toContainText(/Ziel:\s*0\/20/);
    await expect(page.locator('a.category-card.vokabeln-card')).toContainText(/Ziel:\s*0\/10/);
    await expect(page.locator('a.category-card.sachkunde-card')).toContainText(/Ziel:\s*0\/40/);
    await expect(page.locator('a.category-card.englisch-card')).toContainText(/Ziel:\s*0\/20/);
  });

  test('mathe overview lists per-tile goals and saves from modal', async ({ page }) => {
    await page.locator('a.category-card.mathe-card').click();
    await expect(page.getByText('Ziel: 0 / 15')).toBeVisible();
    // Sachaufgaben + Zahlenreihen + Wechselgeld all default to 5
    await expect(page.getByText('Ziel: 0 / 5')).toHaveCount(3);

    await page.getByRole('button', { name: 'Ziele bearbeiten' }).click();
    await expect(page.getByRole('heading', { name: 'Tagesziele festlegen' })).toBeVisible();

    const inputs = page.locator('.goal-tile-row input');
    await inputs.nth(0).fill('12');
    await inputs.nth(1).fill('3');
    await inputs.nth(2).fill('4');
    await inputs.nth(3).fill('6');
    await page.getByRole('button', { name: 'Speichern' }).click();

    await expect(page.getByText('Ziel: 0 / 12')).toBeVisible();
    await expect(page.getByText('Ziel: 0 / 3')).toBeVisible();
    await expect(page.getByText('Ziel: 0 / 4')).toBeVisible();
    await expect(page.locator('a.wechselgeld-card .tile-goal')).toContainText('Ziel: 0 / 6');

    await page.getByRole('link', { name: '← Zurück' }).click();
    await expect(page.locator('a.category-card.mathe-card')).toContainText(/Ziel:\s*0\/25/);
  });
});
