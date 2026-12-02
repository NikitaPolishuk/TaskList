import { test, expect } from '@playwright/test';

test('полный путь управления задачами на широком и узком экране', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Подготовить отчёт');
  await page.getByRole('button', { name: 'Добавить', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Статус задачи Подготовить отчёт' })).toHaveValue('backlog');
  await expect(page.getByRole('combobox', { name: 'Приоритет задачи Подготовить отчёт' })).toHaveValue('normal');
  await page.getByRole('region', { name: 'Бэклог' }).getByRole('button', { name: 'Создать задачу' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Название').fill('Срочный отчёт');
  await dialog.getByLabel('Приоритет').selectOption('urgent');
  await dialog.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('region', { name: 'Бэклог' }).getByRole('listitem').locator('.task-title')).toHaveText(['Срочный отчёт', 'Подготовить отчёт']);
  await page.getByRole('combobox', { name: 'Статус задачи Срочный отчёт' }).selectOption('review');
  await page.getByRole('searchbox', { name: 'Поиск задач' }).fill('ОТЧЁТ');
  await page.getByRole('button', { name: 'На проверке', exact: true }).click();
  await expect(page.getByText('Срочный отчёт', { exact: true })).toBeVisible();
  await expect(page.getByText('Подготовить отчёт', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Переименовать задачу Срочный отчёт' }).click();
  await page.getByRole('textbox', { name: 'Название задачи' }).fill('Готовый отчёт');
  await page.getByRole('textbox', { name: 'Название задачи' }).press('Enter');
  await page.getByRole('button', { name: 'Удалить задачу' }).click();
  await page.getByRole('button', { name: 'Отменить' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'На проверке' }).getByText('Готовый отчёт')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Приоритет задачи Готовый отчёт' })).toHaveValue('urgent');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole('combobox', { name: 'Фильтр статуса' }).selectOption('review');
  await expect(page.getByText('Готовый отчёт', { exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Фильтр статуса' }).selectOption('all');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Оченьдлинноеназваниезадачикотороедолжнопереноситьсянаузкомэкране');
  await page.getByRole('button', { name: 'Добавить', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

