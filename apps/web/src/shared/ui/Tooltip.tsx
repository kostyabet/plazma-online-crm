import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Простой CSS-тултип (hover/focus), без внешних зависимостей. */
export function Tooltip({ content, children, className }: TooltipProps) {
  return (
    <span className={cn('group relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2',
          'rounded-xl border border-border bg-surface px-3 py-2 text-xs text-fg shadow-card dark:shadow-card-dark',
          'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100',
        )}
      >
        {content}
      </span>
    </span>
  );
}
