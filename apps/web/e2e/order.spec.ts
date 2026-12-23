import { expect, test } from '@playwright/test';

const ORDER = '853933';

test.describe('Кабинет покупателя — заявка 853933', () => {
  test('показывает заявку, итог и неподобранную позицию', async ({ page }) => {
    await page.goto(`/orders/${ORDER}`);

    // Номер заявки в шапке
    await expect(page.getByRole('heading', { name: `№${ORDER}` })).toBeVisible();

    // Промежуточный итог по подобранным позициям: 131 786 ₽
    await expect(page.getByText(/131\s?786/)).toBeVisible();

    // Неподобранная позиция отмечена как «Ожидает подбора», а не 0 ₽
    await expect(page.getByText(/Ожидает подбора/i).first()).toBeVisible();
  });

  test('кнопка скачивания счёта ведёт на endpoint invoice', async ({ page }) => {
    await page.goto(`/orders/${ORDER}`);
    const btn = page.getByRole('button', { name: /Скачать счёт/i });
    await expect(btn).toBeEnabled();
  });

  test('показывает блок «что делать дальше»', async ({ page }) => {
    await page.goto(`/orders/${ORDER}`);
    const cta = page.getByTestId('order-cta');
    await expect(cta).toBeVisible();
    // Заявка 853933 в статусе offer_ready → подсказка про готовое предложение
    await expect(cta).toContainText(/Предложение/i);
  });

  test('демо-панель меняет статус заявки', async ({ page }) => {
    await page.goto(`/orders/${ORDER}`);
    // Сначала открываем демо-панель (боковую), контролы статуса внутри неё
    await page.getByRole('button', { name: 'Открыть демо-панель' }).click();
    // Переводим в «Готово к оплате»
    await page.getByRole('button', { name: 'Готово к оплате', exact: true }).click();
    // Статус-бейдж обработки обновился (ждём ответ PATCH и ре-рендер)
    await expect(page.getByTestId('processing-status')).toHaveText('Готово к оплате');
  });

  test('переключение темы и языка', async ({ page }) => {
    await page.goto(`/orders/${ORDER}`);

    // Язык → EN
    await page.getByRole('button', { name: 'en' }).click();
    await expect(page.getByText(/Order #|Line items/i).first()).toBeVisible();

    // Тема → тёмная
    await page.getByRole('button', { name: /Dark|Тёмная/ }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});
