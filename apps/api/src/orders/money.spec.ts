import { formatKopecks } from '@plazma/shared';

describe('formatKopecks', () => {
  it('форматирует 13 178 600 копеек как рубли с символом ₽ и разрядами', () => {
    const out = formatKopecks(13178600, { currency: 'RUB', locale: 'ru-RU' });

    expect(out).toContain('131');
    expect(out).toContain('786');
    expect(out).toContain('₽');
  });

  it('целые рубли показываются без дробной части', () => {
    const out = formatKopecks(500000, { currency: 'RUB', locale: 'ru-RU' });

    // 5000 ₽ ровно — без копеек
    expect(out).not.toMatch(/[.,]\d/);
  });

  it('копеечная дробь показывается с двумя знаками после запятой', () => {
    // 12345 копеек = 123,45 ₽
    const out = formatKopecks(12345, { currency: 'RUB', locale: 'ru-RU' });

    expect(out).toContain('123');
    expect(out).toMatch(/[.,]45/);
  });
});
