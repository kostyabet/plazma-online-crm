import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/shared/lib/cn';
import { IconButton } from './IconButton';
import { CloseIcon } from './icons';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: 'left' | 'right';
  children: ReactNode;
  className?: string;
}

/**
 * Боковая панель. Всегда смонтирована и уезжает за край по трансформу — поэтому
 * открытие И закрытие плавные, без прыжков контента.
 */
export function Drawer({ open, onClose, title, side = 'left', children, className }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return createPortal(
    <div
      className={cn('fixed inset-0 z-50', open ? '' : 'pointer-events-none')}
      aria-hidden={!open}
    >
      <div
        className={cn(
          'absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        className={cn(
          'absolute top-0 flex h-full w-[min(92vw,22rem)] flex-col border-border bg-surface shadow-card dark:shadow-card-dark',
          'transition-transform duration-300 ease-out will-change-transform',
          side === 'left'
            ? cn('left-0 border-r', open ? 'translate-x-0' : '-translate-x-full')
            : cn('right-0 border-l', open ? 'translate-x-0' : 'translate-x-full'),
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          <IconButton label="Close" onClick={onClose}>
            <CloseIcon width={18} height={18} />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}
