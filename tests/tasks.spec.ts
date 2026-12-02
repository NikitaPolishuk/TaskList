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

test('удаление можно отменить, а после истечения уведомления оно сохраняется', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Подготовить отчёт');
  await page.getByRole('button', { name: 'Добавить' }).click();
  const task = page.getByRole('listitem').filter({ hasText: 'Подготовить отчёт' });
  await task.getByRole('button', { name: 'Удалить задачу' }).click();
  await expect(task).toHaveCount(0);
  await page.getByRole('button', { name: 'Отменить' }).click();
  await expect(task).toBeVisible();
  await expect(task.getByText('Обычный')).toBeVisible();
  await task.getByRole('button', { name: 'Удалить задачу' }).click();
  await expect(page.getByRole('button', { name: 'Отменить' })).toBeHidden({ timeout: 7000 });
  await page.reload();
  await expect(task).toHaveCount(0);
});
