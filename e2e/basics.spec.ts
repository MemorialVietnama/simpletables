import { expect, test } from '@playwright/test';
import { cells, openStory, rows } from './helpers';

const BASICS = 'simpletable-basics--';

test.describe('Basics', () => {
  test('рендерит заголовки и строки', async ({ page }) => {
    await openStory(page, BASICS + 'default');
    await expect(rows(page)).toHaveCount(20);
    await expect(page.getByTestId('st-th-name')).toContainText('Номер');
    await expect(cells(page, 'name').first()).toHaveText('Договор 001');
  });

  test('форматирует дату как дд.мм.гггг и число по локали', async ({ page }) => {
    await openStory(page, BASICS + 'default');
    await expect(cells(page, 'date').first()).toHaveText('01.01.2025');
    await expect(cells(page, 'amount').first()).not.toHaveText('1000');
  });

  test('boolean-колонка показывает иконки', async ({ page }) => {
    await openStory(page, BASICS + 'default');
    // signed: YES=pi-check, NO=pi-times; nth(2) — договор 003, signed=NO
    await expect(cells(page, 'signed').nth(0).locator('i')).toHaveClass(/pi-check/);
    await expect(cells(page, 'signed').nth(2).locator('i')).toHaveClass(/pi-times/);
  });

  test('размеры', async ({ page }) => {
    await openStory(page, BASICS + 'small');
    await expect(page.getByTestId('st-root')).toHaveClass(/st-size-small/);
    await expect(page.locator('.p-datatable-sm')).toBeVisible();
    await openStory(page, BASICS + 'large');
    await expect(page.getByTestId('st-root')).toHaveClass(/st-size-large/);
    await expect(page.locator('.p-datatable-lg')).toBeVisible();
  });

  test('gridlines и striped', async ({ page }) => {
    await openStory(page, BASICS + 'default');
    await expect(page.locator('.p-datatable-gridlines')).toBeVisible();
    await openStory(page, BASICS + 'no-gridlines');
    await expect(page.locator('.p-datatable-gridlines')).toHaveCount(0);
    await openStory(page, BASICS + 'striped');
    await expect(page.locator('.p-datatable-striped')).toBeVisible();
  });

  test('пустая таблица', async ({ page }) => {
    await openStory(page, BASICS + 'empty');
    await expect(page.getByTestId('st-empty')).toHaveText('Нет данных');
  });

  test('состояние загрузки', async ({ page }) => {
    await openStory(page, BASICS + 'loading');
    await expect(page.getByTestId('st-root')).toHaveAttribute('aria-busy', 'true');
  });
});
