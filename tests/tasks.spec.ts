import { test, expect } from '@playwright/test';

test('быстрое добавление сохраняет задачу с дефолтами после перезагрузки', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Подготовить отчёт');
  await page.getByRole('button', { name: 'Добавить' }).click();
  const backlog = page.getByRole('region', { name: 'Бэклог' });
  await expect(backlog.getByText('Подготовить отчёт')).toBeVisible();
  await expect(backlog.getByRole('combobox', { name: 'Приоритет задачи Подготовить отчёт' })).toHaveValue('normal');
  await page.reload();
  await expect(backlog.getByText('Подготовить отчёт')).toBeVisible();
  await expect(backlog.getByRole('combobox', { name: 'Приоритет задачи Подготовить отчёт' })).toHaveValue('normal');
});

test('статусы группируют задачи, фильтруют их и сохраняются', async ({ page }) => {
  await page.goto('/');
  for (const status of ['Бэклог', 'В разработке', 'На проверке', 'Выполнено']) {
    await expect(page.getByRole('region', { name: status })).toBeVisible();
  }
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Отчёт');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await page.getByRole('combobox', { name: 'Статус задачи Отчёт' }).selectOption({ label: 'На проверке' });
  await expect(page.getByRole('region', { name: 'На проверке' }).getByText('Отчёт')).toBeVisible();
  await page.getByRole('button', { name: 'Выполнено', exact: true }).click();
  await expect(page.getByText('Отчёт')).toHaveCount(0);
  await page.getByRole('button', { name: 'Все', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'На проверке' }).getByText('Отчёт')).toBeVisible();
});

test('мобильный фильтр и счётчики отражают смену статуса', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Задача');
  await page.getByRole('button', { name: 'Добавить' }).click();
  const status = page.getByRole('combobox', { name: 'Статус задачи Задача' });
  await status.selectOption({ label: 'Выполнено' });
  await expect(page.getByRole('region', { name: 'Выполнено' }).getByText('Задача')).toBeVisible();
  await expect(page.locator('.summary')).toContainText('0Активных задач1Выполнено');
  await page.getByRole('combobox', { name: 'Фильтр статуса' }).selectOption({ label: 'Бэклог' });
  await expect(page.getByRole('region', { name: 'Бэклог' })).toBeVisible();
  await expect(page.getByText('Задача', { exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Фильтр статуса' }).selectOption({ label: 'Выполнено' });
  await page.getByRole('combobox', { name: 'Статус задачи Задача' }).selectOption({ label: 'В разработке' });
  await page.getByRole('combobox', { name: 'Фильтр статуса' }).selectOption({ label: 'В разработке' });
  await expect(page.getByRole('region', { name: 'В разработке' }).getByText('Задача')).toBeVisible();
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
  await expect(task.getByRole('combobox', { name: 'Приоритет задачи Подготовить отчёт' })).toHaveValue('normal');
  await task.getByRole('button', { name: 'Удалить задачу' }).click();
  await expect(page.getByRole('button', { name: 'Отменить' })).toBeHidden({ timeout: 7000 });
  await page.reload();
  await expect(task).toHaveCount(0);
});

test('поиск по названию сочетается с фильтром и не изменяет задачи', async ({ page }) => {
  await page.goto('/');
  for (const title of ['Годовой отчёт', 'Отчёт команды', 'План']) {
    await page.getByRole('textbox', { name: 'Название новой задачи' }).fill(title);
    await page.getByRole('button', { name: 'Добавить' }).click();
  }
  await page.getByRole('combobox', { name: 'Статус задачи Отчёт команды' }).selectOption({ label: 'На проверке' });
  const search = page.getByRole('searchbox', { name: 'Поиск задач' });
  await search.fill('ОТЧЁТ');
  await expect(page.getByText('Годовой отчёт', { exact: true })).toBeVisible();
  await expect(page.getByText('Отчёт команды', { exact: true })).toBeVisible();
  await expect(page.getByText('План', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'На проверке', exact: true }).click();
  await expect(page.getByText('Годовой отчёт', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Отчёт команды', { exact: true })).toBeVisible();
  await search.fill('несуществующее');
  await expect(page.getByText('Задачи не найдены')).toBeVisible();
  await page.reload();
  for (const title of ['Годовой отчёт', 'Отчёт команды', 'План']) {
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  }
});

test('приоритеты сортируют задачи внутри групп и сохраняются после перезагрузки', async ({ page }) => {
  await page.goto('/');
  for (const title of ['Первая', 'Вторая', 'Третья', 'Четвёртая']) {
    await page.getByRole('textbox', { name: 'Название новой задачи' }).fill(title);
    await page.getByRole('button', { name: 'Добавить' }).click();
  }
  await page.getByRole('combobox', { name: 'Приоритет задачи Вторая' }).selectOption({ label: 'Срочный' });
  await page.getByRole('combobox', { name: 'Приоритет задачи Четвёртая' }).selectOption({ label: 'Высокий' });
  await page.getByRole('combobox', { name: 'Приоритет задачи Третья' }).selectOption({ label: 'Низкий' });
  const backlog = page.getByRole('region', { name: 'Бэклог' });
  await expect(backlog.getByRole('listitem').locator('.task-title')).toHaveText(['Вторая', 'Четвёртая', 'Первая', 'Третья']);
  await page.getByRole('combobox', { name: 'Приоритет задачи Первая' }).selectOption({ label: 'Срочный' });
  await expect(backlog.getByRole('listitem').locator('.task-title')).toHaveText(['Первая', 'Вторая', 'Четвёртая', 'Третья']);
  await page.reload();
  await expect(backlog.getByRole('listitem').locator('.task-title')).toHaveText(['Первая', 'Вторая', 'Четвёртая', 'Третья']);
  await expect(page.getByRole('combobox', { name: 'Приоритет задачи Первая' })).toHaveValue('urgent');
});

test('название редактируется в строке с сохранением и отменой', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Название новой задачи' }).fill('Черновик');
  await page.getByRole('button', { name: 'Добавить', exact: true }).click();
  await page.getByRole('button', { name: 'Переименовать задачу Черновик' }).click();
  const editor = page.getByRole('textbox', { name: 'Название задачи' });
  await editor.fill('Отмена');
  await editor.press('Escape');
  await expect(page.getByText('Черновик', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Переименовать задачу Черновик' }).click();
  await editor.fill('Готово');
  await editor.press('Enter');
  await page.reload();
  await expect(page.getByText('Готово', { exact: true })).toBeVisible();
});

test('окно создаёт и редактирует задачу и отменяет изменения', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: 'Бэклог' }).getByRole('button', { name: 'Создать задачу' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Статус')).toHaveValue('backlog');
  await expect(dialog.getByLabel('Приоритет')).toHaveValue('normal');
  await dialog.getByLabel('Название').fill('   ');
  await expect(dialog.getByRole('button', { name: 'Сохранить' })).toBeDisabled();
  await dialog.getByLabel('Название').fill('Задача в окне');
  await dialog.getByLabel('Статус').selectOption('review');
  await dialog.getByLabel('Приоритет').selectOption('high');
  await dialog.getByRole('button', { name: 'Сохранить' }).click();
  const task = page.getByRole('listitem').filter({ hasText: 'Задача в окне' });
  await expect(page.getByRole('region', { name: 'На проверке' }).getByText('Задача в окне')).toBeVisible();
  await task.getByRole('button', { name: 'Настройки задачи' }).click();
  await dialog.getByLabel('Название').fill('Отменённое изменение');
  await dialog.getByRole('button', { name: 'Отмена' }).click();
  await expect(task).toBeVisible();
  await task.getByRole('button', { name: 'Настройки задачи' }).click();
  await dialog.getByLabel('Название').fill('Обновлено');
  await dialog.getByLabel('Статус').selectOption('done');
  await dialog.getByLabel('Приоритет').selectOption('urgent');
  await dialog.getByRole('button', { name: 'Сохранить' }).click();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Выполнено' }).getByText('Обновлено')).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Приоритет задачи Обновлено' })).toHaveValue('urgent');
});
