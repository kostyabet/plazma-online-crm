import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
}

const tones: Record<BadgeTone, { wrap: string; dot: string }> = {
  neutral: { wrap: 'bg-surface-2 text-muted', dot: 'bg-muted' },
  accent: { wrap: 'bg-accent/15 text-fg', dot: 'bg-accent' },
  success: { wrap: 'bg-success/15 text-success', dot: 'bg-success' },
  warning: { wrap: 'bg-warning/15 text-warning', dot: 'bg-warning' },
  danger: { wrap: 'bg-danger/15 text-danger', dot: 'bg-danger' },
  info: { wrap: 'bg-info/15 text-info', dot: 'bg-info' },
};

export function Badge({
  className,
  tone = 'neutral',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
        t.wrap,
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', t.dot)} aria-hidden />}
      {children}
    </span>
  );
}
