import { test, expect } from '@playwright/test';

test('быстрое добавление сохраняет задачу с дефолтами после перезагрузки', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Подготовить отчёт');
  await page.getByRole('button', { name: 'Добавить' }).click();
  const backlog = page.getByRole('region', { name: 'Бэклог' });
  await expect(backlog.getByText('Подготовить отчёт')).toBeVisible();
  await expect(backlog.getByText('Обычный')).toBeVisible();
  await page.reload();
  await expect(backlog.getByText('Подготовить отчёт')).toBeVisible();
  await expect(backlog.getByText('Обычный')).toBeVisible();
});
