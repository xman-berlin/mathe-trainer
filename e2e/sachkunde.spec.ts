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

  test('overview shows stats, daily goals and six tiles', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Heutige Statistik' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ziele bearbeiten' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Wiener Bezirke' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Bundesländer' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Wochentage' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Monate' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Alphabet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Bitcoin' })).toBeVisible();
  });

  test('tiles sort by daily goal and skipped tiles stay at the bottom', async ({ page }) => {
    const tileTitles = () => page.locator('.action-card h3');
    await expect(tileTitles()).toHaveText([
      'Wiener Bezirke',
      'Bundesländer',
      'Wochentage',
      'Monate',
      'Alphabet',
      'Bitcoin',
    ]);

    await page.getByRole('button', { name: 'Ziele bearbeiten' }).click();
    const inputs = page.locator('.goal-tile-row input');
    await inputs.nth(0).fill('0');
    await inputs.nth(1).fill('4');
    await inputs.nth(2).fill('12');
    await inputs.nth(3).fill('4');
    await inputs.nth(4).fill('0');
    await inputs.nth(5).fill('8');
    await page.getByRole('button', { name: 'Speichern' }).click();

    await expect(tileTitles()).toHaveText([
      'Wochentage',
      'Bitcoin',
      'Bundesländer',
      'Monate',
      'Wiener Bezirke',
      'Alphabet',
    ]);
  });

  test('district quiz offers five options without direction or round controls', async ({ page }) => {
    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    await expect(page.locator('.option-btn')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Nummer → Name' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Name → Nummer' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Aufgaben pro Runde' })).toHaveCount(0);
    await expect(page.getByText(/Wie heißt der \d+\. Wiener Gemeindebezirk\?|Welche Nummer hat der Bezirk/)).toBeVisible();

    await page.locator('.option-btn').first().click();
    await expect(page.locator('.feedback-message')).toBeVisible();
  });

  test('state quiz mixes directions without a direction toggle', async ({ page }) => {
    await page.getByRole('link', { name: 'Bundesländer' }).click();
    await expect(page.locator('.option-btn')).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Land → Hauptstadt' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Hauptstadt → Land' })).toHaveCount(0);
    await expect(
      page.getByText(/Was ist die Landeshauptstadt von|Zu welchem Bundesland gehört/)
    ).toBeVisible();
  });

  test('unsolved district and state questions stay after leaving', async ({ page }) => {
    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    const districtPrompt = await page.locator('.question-text').innerText();
    await page.getByRole('link', { name: '← Zurück' }).click();
    await page.getByRole('link', { name: 'Wiener Bezirke' }).click();
    await expect(page.locator('.question-text')).toHaveText(districtPrompt);

    await page.getByRole('link', { name: '← Zurück' }).click();
    await page.getByRole('link', { name: 'Bundesländer' }).click();
    const statePrompt = await page.locator('.question-text').innerText();
    await page.getByRole('link', { name: '← Zurück' }).click();
    await page.getByRole('link', { name: 'Bundesländer' }).click();
    await expect(page.locator('.question-text')).toHaveText(statePrompt);
  });

  test('bitcoin quiz offers five options and keeps the open question', async ({ page }) => {
    await page.getByRole('link', { name: 'Bitcoin' }).click();
    await expect(page).toHaveURL(/\/sachkunde\/bitcoin$/);
    await expect(page.locator('.option-btn')).toHaveCount(5);
    await expect(page.locator('.question-text')).toBeVisible();
    const prompt = await page.locator('.question-text').innerText();
    await page.getByRole('link', { name: '← Zurück' }).click();
    await page.getByRole('link', { name: 'Bitcoin' }).click();
    await expect(page.locator('.question-text')).toHaveText(prompt);

    await page.locator('.option-btn').first().click();
    await expect(page.locator('.feedback-message')).toBeVisible();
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
