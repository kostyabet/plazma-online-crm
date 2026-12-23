import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '@/entities/order';
import { ChevronDownIcon } from '@/shared/ui';

interface Props {
  currentNumber: string;
}

/** Выпадающий выбор между демо-заявками (переход на /orders/:number). */
export function DemoOrderSelect({ currentNumber }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: orders } = useOrders();

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{t('demo.selectOrder')}</span>
      <div className="relative">
        <select
          value={currentNumber}
          onChange={(e) => navigate(`/orders/${e.target.value}`)}
          className="h-10 w-full appearance-none rounded-full border border-border bg-surface px-4 pr-9 text-sm text-fg focus-visible:outline-none"
        >
          {(orders ?? [{ number: currentNumber }]).map((o) => (
            <option key={o.number} value={o.number}>
              №{o.number}
              {'processingStatus' in o ? ` — ${t(`processing.${o.processingStatus}`)}` : ''}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          width={16}
          height={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
    </label>
  );
}
