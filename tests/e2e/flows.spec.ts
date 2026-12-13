import { test, expect } from '@playwright/test';

test.describe('Phokus Core User Flows', () => {
  test('guest mode: start, pause, finish a focus session and verify it appears in history', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');

    // 1. Set Focus duration to 1 minute in Preferences so we can complete a full session deterministically
    await page.getByRole('button', { name: 'Open preferences and timer settings' }).click();
    const dialog = page.getByRole('dialog', { name: 'Preferences' });
    await expect(dialog).toBeVisible();

    const focusInput = dialog.locator('input[inputmode="numeric"]').first();
    await focusInput.fill('1');
    await dialog.getByRole('button', { name: 'Save Preferences' }).click();
    await expect(dialog).toBeHidden();

    const timerHeading = page.locator('h1');
    await expect(timerHeading).toHaveText('01:00');

    // 2. Start the timer and advance 10 seconds
    await page.getByRole('button', { name: 'Start timer' }).click();
    await page.clock.runFor(10_000);
    await expect(timerHeading).toHaveText('00:50');

    // 3. Pause the timer and verify time stays at 00:50
    await page.getByRole('button', { name: 'Pause timer' }).click();
    await page.clock.runFor(5_000);
    await expect(timerHeading).toHaveText('00:50');

    // 4. Resume and finish the remaining 50 seconds
    await page.getByRole('button', { name: 'Start timer' }).click();
    await page.clock.runFor(50_500);

    // After finishing Focus, Phokus transitions to Short Break (10:00)
    await expect(page.getByRole('tab', { name: 'SHORT BREAK' })).toHaveAttribute('aria-selected', 'true');

    // 5. Open Stats modal in guest mode and verify session appears in Recent Activity
    await page.locator('[data-tour="stats-toggle"]').click();
    const statsDialog = page.getByRole('dialog', { name: 'Focus Statistics' });
    await expect(statsDialog).toBeVisible();
    await expect(statsDialog.getByText('Local Guest Session')).toBeVisible();
    await expect(statsDialog.getByText('Deep work session 1')).toBeVisible();
  });

  test('login flow: sign in, view account stats, and sign out back to guest mode', async ({ page }) => {
    await page.goto('/');

    // Open Account / Sign In modal
    await page.locator('[data-tour="auth-toggle"]').click();
    const authDialog = page.getByRole('dialog');
    await expect(authDialog).toBeVisible();

    // If running in Local Auth Mode, test creating an account with email & password
    const isLocalMode = await authDialog.getByText('Local Auth Mode').isVisible();
    if (isLocalMode) {
      await authDialog.getByRole('button', { name: "Don't have an account? Sign up" }).click();
      await authDialog.getByPlaceholder('Bunny Learner').fill('Study Tester');
      await authDialog.getByPlaceholder('focus@phokus.study').fill('tester@phokus.study');
      await authDialog.getByPlaceholder('••••••••').fill('password123');
      await authDialog.getByRole('button', { name: 'Create Free Account' }).click();

      await expect(authDialog).toBeHidden();
      await expect(page.locator('[data-tour="auth-toggle"]')).toContainText('Study Tester');

      // Verify Stats shows signed-in account name
      await page.locator('[data-tour="stats-toggle"]').click();
      await expect(page.getByText('Account: Study Tester')).toBeVisible();
      await page.getByRole('button', { name: 'Close statistics modal' }).click();

      // Sign out
      await page.locator('[data-tour="auth-toggle"]').click();
      await page.getByRole('button', { name: 'Sign Out' }).click();
      await expect(page.locator('[data-tour="auth-toggle"]')).toContainText('Sign In');
    } else {
      // Fallback when Firebase is configured: use Demo Stats & Profile login
      await authDialog.getByRole('button', { name: 'Load Demo Stats & Profile' }).click();
      await expect(authDialog).toBeHidden();
      await expect(page.locator('[data-tour="auth-toggle"]')).toContainText('Bunny Learner');

      await page.locator('[data-tour="stats-toggle"]').click();
      await expect(page.getByText('Account: Bunny Learner')).toBeVisible();
      await page.getByRole('button', { name: 'Close statistics modal' }).click();

      await page.locator('[data-tour="auth-toggle"]').click();
      await page.getByRole('button', { name: 'Sign Out' }).click();
      await expect(page.locator('[data-tour="auth-toggle"]')).toContainText('Sign In');
    }
  });
});
