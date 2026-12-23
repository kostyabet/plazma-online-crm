import {
  canTransition,
  isInvoiceAvailable,
  requiresBuyerAction,
  processingStepIndex,
  PROCESSING_FLOW,
} from '@plazma/shared';
import type { ProcessingStatus } from '@plazma/shared';

describe('canTransition', () => {
  it('разрешает допустимые переходы', () => {
    expect(canTransition('received', 'sourcing')).toBe(true);
    expect(canTransition('received', 'awaiting_clarification')).toBe(true);
    expect(canTransition('sourcing', 'offer_ready')).toBe(true);
    expect(canTransition('sourcing', 'ready_to_pay')).toBe(true);
    expect(canTransition('offer_ready', 'ready_to_pay')).toBe(true);
    expect(canTransition('offer_ready', 'sourcing')).toBe(true);
    expect(canTransition('ready_to_pay', 'offer_ready')).toBe(true);
    expect(canTransition('awaiting_clarification', 'sourcing')).toBe(true);
    expect(canTransition('awaiting_clarification', 'ready_to_pay')).toBe(true);
  });

  it('запрещает недопустимые переходы', () => {
    expect(canTransition('offer_ready', 'received')).toBe(false);
    expect(canTransition('received', 'offer_ready')).toBe(false);
    expect(canTransition('received', 'ready_to_pay')).toBe(false);
    expect(canTransition('ready_to_pay', 'sourcing')).toBe(false);
    expect(canTransition('ready_to_pay', 'received')).toBe(false);
    expect(canTransition('sourcing', 'received')).toBe(false);
  });

  it('переход в тот же статус (from === to) всегда разрешён', () => {
    const statuses: ProcessingStatus[] = [
      'received',
      'sourcing',
      'offer_ready',
      'ready_to_pay',
      'awaiting_clarification',
    ];
    for (const s of statuses) {
      expect(canTransition(s, s)).toBe(true);
    }
  });
});

describe('isInvoiceAvailable', () => {
  it('true только для offer_ready и ready_to_pay', () => {
    expect(isInvoiceAvailable('offer_ready')).toBe(true);
    expect(isInvoiceAvailable('ready_to_pay')).toBe(true);
    expect(isInvoiceAvailable('received')).toBe(false);
    expect(isInvoiceAvailable('sourcing')).toBe(false);
    expect(isInvoiceAvailable('awaiting_clarification')).toBe(false);
  });
});

describe('requiresBuyerAction', () => {
  it('awaiting_clarification всегда требует действия (при любой оплате)', () => {
    expect(requiresBuyerAction('awaiting_clarification', 'unpaid')).toBe(true);
    expect(requiresBuyerAction('awaiting_clarification', 'partially_paid')).toBe(true);
    expect(requiresBuyerAction('awaiting_clarification', 'paid')).toBe(true);
  });

  it('ready_to_pay требует действия пока не оплачено', () => {
    expect(requiresBuyerAction('ready_to_pay', 'unpaid')).toBe(true);
    expect(requiresBuyerAction('ready_to_pay', 'partially_paid')).toBe(true);
    expect(requiresBuyerAction('ready_to_pay', 'paid')).toBe(false);
  });

  it('рабочие этапы без ready_to_pay не требуют действия', () => {
    expect(requiresBuyerAction('sourcing', 'unpaid')).toBe(false);
    expect(requiresBuyerAction('received', 'unpaid')).toBe(false);
    expect(requiresBuyerAction('offer_ready', 'unpaid')).toBe(false);
  });
});

describe('processingStepIndex', () => {
  it('совпадает с индексом в PROCESSING_FLOW', () => {
    expect(processingStepIndex('received')).toBe(PROCESSING_FLOW.indexOf('received'));
    expect(processingStepIndex('sourcing')).toBe(PROCESSING_FLOW.indexOf('sourcing'));
    expect(processingStepIndex('offer_ready')).toBe(PROCESSING_FLOW.indexOf('offer_ready'));
    expect(processingStepIndex('ready_to_pay')).toBe(PROCESSING_FLOW.indexOf('ready_to_pay'));
    expect(processingStepIndex('received')).toBe(0);
    expect(processingStepIndex('ready_to_pay')).toBe(3);
  });

  it('-1 для боковой ветки awaiting_clarification', () => {
    expect(processingStepIndex('awaiting_clarification')).toBe(-1);
  });
});
