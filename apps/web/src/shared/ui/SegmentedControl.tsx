import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  content: ReactNode;
}

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  /** Размер ячейки (должен быть одинаковым для всех опций). */
  itemClassName?: string;
}

/**
 * Сегментированный переключатель с индикатором, который ПЛАВНО едет между опциями
 * (translateX + ease-in-out), а не затухает.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  itemClassName,
}: Props<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const n = options.length;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="relative inline-flex rounded-full border border-border bg-surface p-0.5"
    >
      <span
        aria-hidden
        className="absolute bottom-0.5 left-0.5 top-0.5 rounded-full bg-accent transition-transform duration-300 ease-in-out"
        style={{
          width: `calc((100% - 4px) / ${n})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-label={o.label}
            title={o.label}
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              'relative z-10 inline-flex h-9 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200',
              active ? 'text-accent-fg' : 'text-muted hover:text-fg',
              itemClassName,
            )}
          >
            {o.content}
          </button>
        );
      })}
    </div>
  );
}
