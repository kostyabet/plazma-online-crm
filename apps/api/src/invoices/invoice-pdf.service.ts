import { Injectable } from '@nestjs/common';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import PDFDocument from 'pdfkit';
import { formatKopecks } from '@plazma/shared';
import type { OrderWithRelations } from '../orders/orders.mapper';

/** Пытаемся найти bundled-шрифт с кириллицей в dev (src) и prod (dist) раскладках. */
function resolveFont(name: string): string | null {
  const candidates = [
    join(__dirname, '..', '..', 'assets', 'fonts', name),
    join(process.cwd(), 'assets', 'fonts', name),
    join(process.cwd(), 'apps', 'api', 'assets', 'fonts', name),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

const ACCENT = '#111827';
const MUTED = '#6B7280';
const LIME = '#A3B80C';

@Injectable()
export class InvoicePdfService {
  /**
   * Генерирует PDF-счёт на лету из данных заявки.
   * Возвращает поток PDFDocument, который контроллер пайпит в ответ.
   */
  generate(order: OrderWithRelations): PDFKit.PDFDocument {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });

    const regular = resolveFont('DejaVuSans.ttf');
    const bold = resolveFont('DejaVuSans-Bold.ttf');
    if (regular) doc.registerFont('body', regular);
    if (bold) doc.registerFont('bold', bold);
    const FONT = regular ? 'body' : 'Helvetica';
    const FONT_B = bold ? 'bold' : 'Helvetica-Bold';

    const currency = order.currency;
    const money = (k: number) => formatKopecks(k, { currency });

    const matched = order.items
      .filter((i) => i.status === 'matched' && i.lineTotalKopecks != null)
      .sort((a, b) => a.position - b.position);
    const pending = order.items.filter((i) => i.status === 'pending');
    const pricedTotal = matched.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0);

    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;
    const width = right - left;

    // --- Шапка ---
    doc.font(FONT_B).fontSize(20).fillColor(ACCENT);
    doc.text(`Счёт № ${order.invoice?.number ?? order.number}`, left, 48);
    doc.font(FONT).fontSize(10).fillColor(MUTED);
    doc.text(`по заявке № ${order.number}`, { continued: false });
    doc.moveDown(0.3);
    doc.text(`Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`);

    // Плашка «учебный»
    doc.moveDown(0.8);
    const badgeY = doc.y;
    doc.roundedRect(left, badgeY, width, 22, 6).fill('#FEF3C7');
    doc
      .fillColor('#92400E')
      .font(FONT_B)
      .fontSize(9)
      .text('УЧЕБНЫЙ СЧЁТ — не предназначен для реальной оплаты', left + 10, badgeY + 6);
    doc.y = badgeY + 34;

    // --- Реквизиты плательщика ---
    doc.fillColor(ACCENT).font(FONT_B).fontSize(12).text('Плательщик');
    doc.moveDown(0.3);
    const p = order.payer;
    doc.font(FONT).fontSize(10).fillColor(ACCENT);
    if (p) {
      doc.text(p.name);
      doc.fillColor(MUTED).text(`ИНН ${p.inn}  •  КПП ${p.kpp}`);
      doc.text(p.address);
      doc.text(p.email);
    }
    doc.moveDown(1);

    // --- Таблица позиций ---
    doc.fillColor(ACCENT).font(FONT_B).fontSize(12).text('Подобранные позиции');
    doc.moveDown(0.5);

    const cols = {
      num: left,
      name: left + 26,
      qty: left + width - 180,
      price: left + width - 120,
      sum: left + width - 60,
    };
    const headerY = doc.y;
    doc.font(FONT_B).fontSize(9).fillColor(MUTED);
    doc.text('№', cols.num, headerY);
    doc.text('Наименование (поставщик)', cols.name, headerY, { width: cols.qty - cols.name - 8 });
    doc.text('Кол-во', cols.qty, headerY, { width: 54 });
    doc.text('Цена', cols.price, headerY, { width: 54 });
    doc.text('Сумма', cols.sum, headerY, { width: 60 });
    doc
      .moveTo(left, headerY + 14)
      .lineTo(right, headerY + 14)
      .strokeColor('#E5E7EB')
      .stroke();
    doc.y = headerY + 20;

    doc.font(FONT).fontSize(9).fillColor(ACCENT);
    matched.forEach((item, idx) => {
      const rowY = doc.y;
      const name = item.supplierName ?? item.clientName;
      doc
        .fillColor(MUTED)
        .fontSize(8)
        .text(`${idx + 1}`, cols.num, rowY + 1, { width: 22 });
      doc
        .fillColor(ACCENT)
        .fontSize(9)
        .text(name, cols.name, rowY, {
          width: cols.qty - cols.name - 8,
        });
      const nameBottom = doc.y;
      doc
        .fillColor(MUTED)
        .fontSize(8)
        .text(`Ваша позиция: ${item.clientName}`, cols.name, doc.y + 1, {
          width: cols.qty - cols.name - 8,
        });
      const blockBottom = doc.y;
      doc.fillColor(ACCENT).fontSize(9);
      doc.text(`${item.quantity} ${item.unit}`, cols.qty, rowY, { width: 54 });
      doc.text(money(item.unitPriceKopecks ?? 0), cols.price, rowY, { width: 54 });
      doc.text(money(item.lineTotalKopecks ?? 0), cols.sum, rowY, { width: 60 });
      doc.y = Math.max(nameBottom, blockBottom) + 6;
      doc
        .moveTo(left, doc.y - 2)
        .lineTo(right, doc.y - 2)
        .strokeColor('#F3F4F6')
        .stroke();
    });

    // --- Итог ---
    doc.moveDown(0.6);
    const totalY = doc.y;
    doc.font(FONT_B).fontSize(12).fillColor(ACCENT);
    doc.text('Итого по подобранным позициям:', left, totalY, { width: width - 120 });
    doc
      .fillColor(LIME)
      .text(money(pricedTotal), cols.sum - 60, totalY, { width: 120, align: 'right' });

    // --- Неподобранные позиции ---
    if (pending.length > 0) {
      doc.moveDown(1);
      doc
        .fillColor('#B45309')
        .font(FONT_B)
        .fontSize(10)
        .text('Ожидают подбора (не включены в сумму):');
      doc.font(FONT).fontSize(9).fillColor(MUTED);
      pending.forEach((item) => {
        doc.text(`• ${item.clientName} — ${item.quantity} ${item.unit} (цена уточняется)`);
      });
      doc.moveDown(0.3);
      doc
        .fillColor(MUTED)
        .fontSize(8)
        .text(
          'Итоговая сумма предварительная и может измениться после подбора оставшихся позиций.',
        );
    }

    // --- Футер ---
    doc
      .fillColor(MUTED)
      .font(FONT)
      .fontSize(8)
      .text(
        'Все реквизиты и суммы — учебные. Документ сформирован автоматически в демо-кабинете покупателя.',
        left,
        doc.page.height - 70,
        { width, align: 'center' },
      );

    doc.end();
    return doc;
  }
}
