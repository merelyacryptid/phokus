import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Phokus Accessibility (axe-core)', () => {
  test('main timer screen has zero axe violations across themes', async ({ page }) => {
    await page.goto('/');

    // Default Strawberry Silk (bunny-pink)
    let results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    // Clean Green
    await page.getByRole('button', { name: /Change theme/i }).click();
    await page.getByRole('button', { name: 'Select Clean Green theme' }).click();
    await page.waitForTimeout(800);
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    // Dark Aura (dark-mesh)
    await page.getByRole('button', { name: /Change theme/i }).click();
    await page.getByRole('button', { name: 'Select Dark Aura theme' }).click();
    await page.waitForTimeout(800);
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);

    // Matte Black
    await page.getByRole('button', { name: /Change theme/i }).click();
    await page.getByRole('button', { name: 'Select Matte Black theme' }).click();
    await page.waitForTimeout(800);
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('Tasks drawer and all main modals have zero axe violations', async ({ page }) => {
    await page.goto('/');

    // 1. Tasks Drawer
    await page.locator('[data-tour="tasks-drawer-toggle"]').click();
    await expect(page.getByRole('dialog', { name: 'Tasks' })).toBeVisible();
    let results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');

    // 2. Settings Modal
    await page.getByRole('button', { name: 'Open preferences and timer settings' }).click();
    await expect(page.getByRole('dialog', { name: 'Preferences' })).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');

    // 3. Stats Modal
    await page.locator('[data-tour="stats-toggle"]').click();
    await expect(page.getByRole('dialog', { name: 'Focus Statistics' })).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');

    // 4. Auth Modal
    await page.locator('[data-tour="auth-toggle"]').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');

    // 5. Focus Audio & Music Modal
    await page.getByRole('button', { name: 'Open focus audio and ambient sounds' }).click();
    await expect(page.getByRole('dialog', { name: 'Focus Audio & Music' })).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');

    // 6. Bored / Brain Break Games Modal
    await page.getByRole('button', { name: /Bored\?/i }).click();
    await expect(page.getByRole('dialog', { name: 'Bored? Brain Break Games' })).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
    await page.keyboard.press('Escape');
  });
});
