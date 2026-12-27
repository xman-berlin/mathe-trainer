import { test, expect, type Page } from '@playwright/test';
import { bypassLogin, handleMigrationDialog } from './helpers';

/**
 * Navigation smoke tests — verify every user-facing route
 * is reachable by clicking through the UI (not via page.goto).
 *
 * When adding new routes, extend the corresponding test case below.
 */
test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await bypassLogin(page);
    await page.goto('/');
    await handleMigrationDialog(page);
  });

  test.describe('Mathe', () => {
    test('should navigate from home to mathe overview', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);
      await expect(page.getByRole('heading', { name: 'Mathe' })).toBeVisible();
    });

    test('should navigate from mathe overview to uebung', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);

      await page.getByRole('link', { name: 'Übung' }).click();
      await expect(page).toHaveURL(/\/mathe\/uebung$/);
      await expect(page.locator('.problem-display')).toBeVisible();
      await expect(page.locator('app-exercise-status-card')).toBeVisible();
    });

    test.skip('should navigate from mathe overview to zeitrennen', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);

      await page.getByRole('link', { name: 'Zeitrennen' }).click();
      await expect(page).toHaveURL(/\/mathe\/zeitrennen$/);
      await expect(page.getByRole('button', { name: 'Starten' })).toBeVisible();
    });

    test('should navigate from mathe overview to sachaufgaben', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);

      await page.getByRole('link', { name: 'Sachaufgaben' }).click();
      await expect(page).toHaveURL(/\/mathe\/sachaufgaben$/);
      await expect(page.locator('.story-text')).toBeVisible();
    });

    test('should navigate from mathe overview to zahlenreihen', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);

      await page.getByRole('link', { name: 'Zahlenreihen' }).click();
      await expect(page).toHaveURL(/\/mathe\/zahlenreihen$/);
      await expect(page.getByRole('heading', { name: 'Zahlenreihen ergänzen' })).toBeVisible();
      await expect(page.locator('.sequence-row')).toBeVisible();
    });

    test('should navigate from mathe overview to wechselgeld', async ({ page }) => {
      await page.getByRole('link', { name: 'Mathe' }).click();
      await expect(page).toHaveURL(/\/mathe$/);

      await page.getByRole('link', { name: 'Wechselgeld' }).click();
      await expect(page).toHaveURL(/\/mathe\/wechselgeld$/);
      await expect(page.getByRole('heading', { name: 'Wechselgeld berechnen' })).toBeVisible();
      await expect(page.locator('.story-text')).toBeVisible();
    });
  });

  test.describe('Uhrzeit', () => {
    test('should navigate from home to uhrzeit overview', async ({ page }) => {
      await page.getByRole('link', { name: 'Uhrzeit lernen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit$/);
      await expect(page.getByRole('heading', { name: 'Uhrzeit' })).toBeVisible();
    });

    test('should navigate from uhrzeit overview to uebung', async ({ page }) => {
      await page.getByRole('link', { name: 'Uhrzeit lernen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit$/);

      await page.getByRole('link', { name: 'Übung' }).click();
      await expect(page).toHaveURL(/\/uhrzeit\/uebung$/);
      await expect(page.locator('.clock-exercise-root')).toBeVisible();
    });

    test.skip('should navigate from uhrzeit overview to zeitrennen', async ({ page }) => {
      await page.getByRole('link', { name: 'Uhrzeit lernen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit$/);

      await page.getByRole('link', { name: 'Zeitrennen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit\/zeitrennen$/);
      await expect(page.getByRole('button', { name: 'Starten' })).toBeVisible();
    });

    test('should navigate from uhrzeit overview to zeiger setzen', async ({ page }) => {
      await page.getByRole('link', { name: 'Uhrzeit lernen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit$/);

      await page.getByRole('link', { name: 'Zeiger setzen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit\/zeiger-setzen$/);
      await expect(page.locator('.set-clock-exercise-root')).toBeVisible();
    });

    test('should navigate from uhrzeit overview to zeitpunkte und zeitspannen', async ({ page }) => {
      await page.getByRole('link', { name: 'Uhrzeit lernen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit$/);

      await page.getByRole('link', { name: 'Zeitpunkte & Zeitspannen' }).click();
      await expect(page).toHaveURL(/\/uhrzeit\/zeitpunkte-zeitspannen$/);
      await expect(page.locator('.time-span-exercise-root')).toBeVisible();
    });
  });

  test.describe('Deutsch', () => {
    // Use card class — accessible name "Deutsch" also matches Englisch ("…Deutsch tippen")
    const deutschHomeCard = (page: Page) => page.locator('a.category-card.vokabeln-card');

    test('should navigate from home to deutsch overview', async ({ page }) => {
      await deutschHomeCard(page).click();
      await expect(page).toHaveURL(/\/deutsch$/);
      await expect(page.getByRole('heading', { name: 'Deutsch' })).toBeVisible();
    });

    test('should navigate from deutsch overview to rechtschreibung', async ({ page }) => {
      await deutschHomeCard(page).click();
      await expect(page).toHaveURL(/\/deutsch$/);

      await page.getByRole('link', { name: 'Rechtschreibung' }).click();
      await expect(page).toHaveURL(/\/deutsch\/rechtschreibung$/);
      await expect(page.locator('.vocab-exercise-page')).toBeVisible();
    });

    test('should navigate from deutsch overview to hangman', async ({ page }) => {
      await deutschHomeCard(page).click();
      await expect(page).toHaveURL(/\/deutsch$/);

      await page.getByRole('link', { name: 'Wörter Raten' }).click();
      await expect(page).toHaveURL(/\/deutsch\/hangman$/);
      await expect(page.locator('.vocab-exercise-page')).toBeVisible();
    });

    test('should navigate from deutsch overview to verwalten', async ({ page }) => {
      await deutschHomeCard(page).click();
      await expect(page).toHaveURL(/\/deutsch$/);

      await page.getByRole('link', { name: 'Wortlisten verwalten' }).click();
      await expect(page).toHaveURL(/\/deutsch\/verwalten$/);
      await expect(page.getByRole('heading', { name: 'Wortlisten' })).toBeVisible();
    });

    test('should not list sequence exercises on deutsch overview', async ({ page }) => {
      await deutschHomeCard(page).click();
      await expect(page).toHaveURL(/\/deutsch$/);
      await expect(page.getByRole('link', { name: 'Wochentage' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Monate' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Alphabet' })).toHaveCount(0);
    });
  });

  test.describe('Sachkunde', () => {
    const sachkundeHomeCard = (page: Page) => page.locator('a.category-card.sachkunde-card');

    test('should navigate from home to sachkunde overview', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await expect(page).toHaveURL(/\/sachkunde$/);
      await expect(page.getByRole('heading', { name: 'Sachkunde' })).toBeVisible();
    });

    test('should navigate from sachkunde overview to wiener bezirke', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/wiener-bezirke"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/wiener-bezirke$/);
      await expect(page.getByRole('heading', { name: 'Wiener Gemeindebezirke' })).toBeVisible();
      await expect(page.locator('.option-btn')).toHaveCount(5);
    });

    test('should navigate from sachkunde overview to bundeslaender', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/bundeslaender"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/bundeslaender$/);
      await expect(page.getByRole('heading', { name: 'Bundesländer' })).toBeVisible();
      await expect(page.locator('.option-btn')).toHaveCount(5);
    });

    test('should navigate from sachkunde overview to wochentage', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/wochentage"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/wochentage$/);
      await expect(page.getByText('📅 Wochentage')).toBeVisible();
    });

    test('should navigate from sachkunde overview to monate', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/monate"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/monate$/);
      await expect(page.getByText('🗓️ Monate')).toBeVisible();
    });

    test('should navigate from sachkunde overview to alphabet', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/alphabet"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/alphabet$/);
      await expect(page.getByText('🔤 Alphabet')).toBeVisible();
    });

    test('should navigate from home through sachkunde overview to bitcoin', async ({ page }) => {
      await sachkundeHomeCard(page).click();
      await page.locator('a.action-card[href="/sachkunde/bitcoin"]').click();
      await expect(page).toHaveURL(/\/sachkunde\/bitcoin$/);
      await expect(page.getByRole('heading', { name: 'Bitcoin' })).toBeVisible();
      await expect(page.locator('.option-btn')).toHaveCount(5);
    });
  });

  test.describe('Englisch', () => {
    const englischHomeCard = (page: Page) => page.locator('a.category-card.englisch-card');

    test('should navigate from home to englisch overview', async ({ page }) => {
      await englischHomeCard(page).click();
      await expect(page).toHaveURL(/\/englisch$/);
      await expect(page.getByRole('heading', { name: 'Englisch' })).toBeVisible();
    });

    test('should navigate from englisch overview to uebung', async ({ page }) => {
      await englischHomeCard(page).click();
      await expect(page).toHaveURL(/\/englisch$/);

      await page.getByRole('link', { name: 'Übersetzung' }).click();
      await expect(page).toHaveURL(/\/englisch\/uebung$/);
      await expect(page.locator('.vocab-exercise-page')).toBeVisible();
    });

    test('should navigate from englisch overview to verwalten', async ({ page }) => {
      await englischHomeCard(page).click();
      await expect(page).toHaveURL(/\/englisch$/);

      await page.getByRole('link', { name: 'Wortlisten verwalten' }).click();
      await expect(page).toHaveURL(/\/englisch\/verwalten$/);
      await expect(page.getByRole('heading', { name: 'Wortlisten' })).toBeVisible();
    });
  });

  test.describe('Erfolge', () => {
    test('should navigate from home streak card to erfolge', async ({ page }) => {
      await page.getByRole('link', { name: 'Streak und Erfolge' }).click();
      await expect(page).toHaveURL(/\/erfolge$/);
      await expect(page.getByRole('heading', { name: 'Erfolge', exact: true })).toBeVisible();
    });

    test('should switch between tabs on erfolge page', async ({ page }) => {
      await page.getByRole('link', { name: 'Streak und Erfolge' }).click();
      await expect(page).toHaveURL(/\/erfolge$/);

      // Mathe tab (default)
      const matheTab = page.getByRole('button', { name: 'Mathe' });
      await expect(matheTab).toHaveClass(/active/);

      // Switch to Uhrzeit
      await page.getByRole('button', { name: 'Uhrzeit' }).click();
      await expect(page.getByRole('button', { name: 'Uhrzeit' })).toHaveClass(/active/);

      // Switch to Badges
      await page.getByRole('button', { name: 'Badges' }).click();
      await expect(page.getByRole('button', { name: 'Badges' })).toHaveClass(/active/);

      // Switch to Spiele
      await page.getByRole('button', { name: 'Spiele' }).click();
      await expect(page.getByRole('button', { name: 'Spiele' })).toHaveClass(/active/);
    });
  });

  test.describe('Spiele', () => {
    async function openGamesTab(page: Page) {
      await page.getByRole('link', { name: 'Streak und Erfolge' }).click();
      await expect(page).toHaveURL(/\/erfolge$/);
      await page.getByRole('button', { name: 'Spiele' }).click();
      await expect(page.getByRole('button', { name: 'Spiele' })).toHaveClass(/active/);
    }

    test('should navigate to flappy-fox', async ({ page }) => {
      await openGamesTab(page);
      await page.getByRole('link', { name: /Flappy Fox/ }).click();
      await expect(page).toHaveURL(/\/spielen\/flappy-fox$/);
      await expect(page.locator('.flappy-fox-container, canvas').first()).toBeVisible();
    });

    test('should navigate to dino-run', async ({ page }) => {
      await openGamesTab(page);
      await page.getByRole('link', { name: /Dino Run/ }).click();
      await expect(page).toHaveURL(/\/spielen\/dino-run$/);
      await expect(page.locator('.dino-run-container, canvas').first()).toBeVisible();
    });

    test('should navigate to breakout', async ({ page }) => {
      await openGamesTab(page);
      await page.getByRole('link', { name: /Breakout/ }).click();
      await expect(page).toHaveURL(/\/spielen\/breakout$/);
      await expect(page.locator('.breakout-container, canvas').first()).toBeVisible();
    });

    test('should navigate to balloon-pop', async ({ page }) => {
      await openGamesTab(page);
      await page.getByRole('link', { name: /Balloon Pop/ }).click();
      await expect(page).toHaveURL(/\/spielen\/balloon-pop$/);
      await expect(page.locator('.balloon-pop-container, canvas').first()).toBeVisible();
    });
  });
});
