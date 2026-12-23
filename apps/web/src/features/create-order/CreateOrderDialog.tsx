import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useCreateOrder, type CreateOrderPayload } from '@/entities/order';
import { Button, Dialog, PlusIcon, TrashIcon } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';

interface ItemDraft {
  clientName: string;
  quantity: string;
  unit: string;
}

const emptyItem = (): ItemDraft => ({ clientName: '', quantity: '1', unit: 'шт.' });

export function CreateOrderDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateOrder();

  const [payerName, setPayerName] = useState('');
  const [inn, setInn] = useState('');
  const [email, setEmail] = useState('');
  const [items, setItems] = useState<ItemDraft[]>([emptyItem()]);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setPayerName('');
    setInn('');
    setEmail('');
    setItems([emptyItem()]);
    setError(null);
  };

  const close = () => {
    if (!create.isPending) {
      reset();
      onClose();
    }
  };

  const submit = () => {
    setError(null);
    if (!payerName.trim()) {
      setError(t('create.payerRequired'));
      return;
    }
    const payload: CreateOrderPayload = {
      payer: {
        name: payerName.trim(),
        ...(inn.trim() ? { inn: inn.trim() } : {}),
        ...(email.trim() ? { email: email.trim() } : {}),
      },
      items: items
        .filter((i) => i.clientName.trim())
        .map((i) => ({
          clientName: i.clientName.trim(),
          quantity: Math.max(1, Number(i.quantity) || 1),
          unit: i.unit.trim() || 'шт.',
        })),
    };
    create.mutate(payload, {
      onSuccess: (order) => {
        reset();
        onClose();
        navigate(`/orders/${order.number}`);
      },
      onError: (e) => setError(e instanceof Error ? e.message : String(e)),
    });
  };

  const setItem = (idx: number, patch: Partial<ItemDraft>) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t('create.title')}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={close} disabled={create.isPending}>
            {t('common.cancel')}
          </Button>
          <Button size="sm" onClick={submit} disabled={create.isPending}>
            {create.isPending ? t('create.submitting') : t('create.submit')}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={t('create.payerName')} required>
          <input
            value={payerName}
            onChange={(e) => setPayerName(e.target.value)}
            placeholder="ООО «Ромашка»"
            className={inputCls}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('payer.inn')}>
            <input value={inn} onChange={(e) => setInn(e.target.value)} className={inputCls} />
          </Field>
          <Field label={t('payer.email')}>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className={inputCls}
            />
          </Field>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-muted">{t('create.items')}</p>
            <button
              type="button"
              onClick={() => setItems((p) => [...p, emptyItem()])}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-accent-fg transition-colors hover:bg-surface-2 dark:text-accent"
            >
              <PlusIcon width={14} height={14} />
              {t('create.addItem')}
            </button>
          </div>
          <div className="space-y-2.5">
            {items.map((it, idx) => (
              <div key={idx} className="rounded-2xl border border-border bg-surface p-2.5">
                <input
                  value={it.clientName}
                  onChange={(e) => setItem(idx, { clientName: e.target.value })}
                  placeholder={t('create.itemName')}
                  className={inputCls}
                />
                <div className="mt-2 flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-xs text-muted">
                    {t('items.qty')}
                    <input
                      value={it.quantity}
                      onChange={(e) => setItem(idx, { quantity: e.target.value })}
                      inputMode="numeric"
                      className={cn(inputCls, 'w-16 text-center')}
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-xs text-muted">
                    {t('create.unit')}
                    <input
                      value={it.unit}
                      onChange={(e) => setItem(idx, { unit: e.target.value })}
                      className={cn(inputCls, 'w-16 text-center')}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                    disabled={items.length === 1}
                    aria-label={t('common.delete')}
                    className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-danger disabled:opacity-30"
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{t('create.itemsHint')}</p>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}

const inputCls =
  'h-10 w-full rounded-xl border border-border bg-surface-2 px-3 text-sm text-fg outline-none transition-colors placeholder:text-muted focus-visible:border-accent';

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
    </label>
  );
}
