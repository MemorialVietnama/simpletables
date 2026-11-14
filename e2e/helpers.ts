import { expect, Page } from '@playwright/test';

/** id истории = <title в kebab>--<имя истории в kebab>, напр. simpletable-modules--single-select */
export async function openStory(page: Page, id: string) {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await expect(page.getByTestId('st-root')).toBeVisible();
}

export const rows = (page: Page) => page.getByTestId('st-row');
export const cells = (page: Page, field: string) => page.getByTestId(`st-cell-${field}`);
export const lastAction = (page: Page) => page.evaluate(() => (window as any).__last);
