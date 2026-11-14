import { expect, test } from '@playwright/test';
import { openStory } from './helpers';

const C = 'simpletable-customization--';

test.describe('Customization', () => {
  test('classes заменяют классы слота, rowClass добавляется', async ({ page }) => {
    await openStory(page, C + 'custom-classes');
    await expect(page.getByTestId('st-th-name')).toHaveClass(/bg-indigo-600/);
    await expect(page.locator('tr.custom-closed').first()).toBeVisible();
    await page.getByTestId('st-row').first().click();
    await expect(page.locator('.st-row-active').first()).toHaveClass(/ring-2/);
  });

  test('CSS-переменные меняют внешний вид', async ({ page }) => {
    await openStory(page, C + 'css-variables');
    await page.getByTestId('st-row').first().click();
    await expect(page.locator('.st-row-active > td').first()).toHaveCSS('background-color', 'rgb(253, 230, 138)');
  });

  test('свои labels', async ({ page }) => {
    await openStory(page, C + 'labels-and-icons');
    await expect(page.getByTestId('st-refresh')).toContainText('Reload');
    await expect(page.getByTestId('st-empty')).toHaveText('Nothing here');
  });
});
