import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { ShiftStatus, TaskStage, User } from '../../types';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/* ── Przyciski ─────────────────────────────────────────────── */
type Variant = 'primary' | 'success' | 'info' | 'danger' | 'ghost' | 'outline' | 'violet';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-amber-400 text-zinc-950 hover:bg-amber-300 shadow-[0_0_0_1px_rgba(0,0,0,.2)]',
  success: 'bg-emerald-500 text-white hover:bg-emerald-400',
  info: 'bg-blue-600 text-white hover:bg-blue-500',
  violet: 'bg-violet-600 text-white hover:bg-violet-500',
  danger: 'bg-red-600 text-white hover:bg-red-500',
  ghost: 'bg-transparent text-zinc-300 hover:bg-zinc-800',
  outline: 'border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800',
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: ReactNode;
}
export function Button({ variant = 'outline', size = 'md', icon, className, children, ...rest }: BtnProps) {
  const sizes = { sm: 'h-8 px-3 text-xs', md: 'h-10 px-4 text-sm', lg: 'h-12 px-5 text-base', xl: 'h-16 px-6 text-lg' };
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 active:scale-[.97]',
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100',
        sizes[size],
        VARIANTS[variant],
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

/* ── Karta ─────────────────────────────────────────────────── */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('rounded-2xl border border-zinc-800 bg-zinc-900/80 shadow-lg shadow-black/20', className)}>{children}</div>;
}

export function CardHeader({ icon, title, right, sub }: { icon?: ReactNode; title: string; right?: ReactNode; sub?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && <span className="text-amber-400">{icon}</span>}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold uppercase tracking-wide text-zinc-100">{title}</h3>
          {sub && <p className="truncate text-xs text-zinc-500">{sub}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

/* ── Awatar ────────────────────────────────────────────────── */
export function Avatar({ user, size = 36, ring }: { user?: User; size?: number; ring?: string }) {
  if (!user) return null;
  return (
    <span
      title={user.name}
      className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white', ring)}
      style={{ width: size, height: size, background: user.color, fontSize: size * 0.36 }}
    >
      {user.avatar}
    </span>
  );
}

/* ── Statusy ───────────────────────────────────────────────── */
export const SHIFT_META: Record<ShiftStatus, { label: string; dot: string; badge: string }> = {
  offline: { label: 'Poza zmianą', dot: 'bg-zinc-500', badge: 'bg-zinc-800 text-zinc-300 ring-zinc-700' },
  pending: { label: 'Czeka na zatwierdzenie', dot: 'bg-amber-400 animate-pulse', badge: 'bg-amber-400/15 text-amber-300 ring-amber-400/40' },
  active: { label: 'Na zmianie', dot: 'bg-emerald-400', badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40' },
};

export const STAGE_META: Record<TaskStage, { label: string; badge: string; bar: string; col: string }> = {
  queue: { label: 'W kolejce', badge: 'bg-zinc-700/60 text-zinc-200 ring-zinc-600', bar: 'bg-zinc-500', col: 'border-t-zinc-500' },
  assigned: { label: 'Przydzielone', badge: 'bg-sky-500/15 text-sky-300 ring-sky-500/40', bar: 'bg-sky-400', col: 'border-t-sky-400' },
  in_progress: { label: 'W pracy', badge: 'bg-blue-600/20 text-blue-300 ring-blue-500/50', bar: 'bg-blue-500', col: 'border-t-blue-500' },
  review: { label: 'Do sprawdzenia', badge: 'bg-violet-600/20 text-violet-300 ring-violet-500/50', bar: 'bg-violet-500', col: 'border-t-violet-500' },
  completed: { label: 'Gotowe', badge: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40', bar: 'bg-emerald-500', col: 'border-t-emerald-500' },
};

export function ShiftBadge({ status }: { status: ShiftStatus }) {
  const m = SHIFT_META[status];
  return (
    <span key={status} className={cx('inline-flex animate-pop items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1', m.badge)}>
      <span className={cx('h-2 w-2 rounded-full', m.dot)} />
      {m.label}
    </span>
  );
}

export function StageBadge({ stage }: { stage: TaskStage }) {
  const m = STAGE_META[stage];
  return <span key={stage} className={cx('inline-flex animate-pop items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1', m.badge)}>{m.label}</span>;
}

export function Plate({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-stretch overflow-hidden whitespace-nowrap rounded-md border border-zinc-400 bg-zinc-100 font-mono text-xs font-bold text-zinc-900">
      <span className="flex items-center bg-blue-700 px-1 text-[8px] leading-none text-yellow-300">PL</span>
      <span className="px-1.5 py-0.5 tracking-wider">{children}</span>
    </span>
  );
}

export function Progress({ value, total, color = 'bg-amber-400' }: { value: number; total: number; color?: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
      <div className={cx('h-full rounded-full transition-all duration-500', color)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex animate-fade-up flex-col items-center gap-3 px-6 py-10 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-400">{icon}</div>
      <p className="text-base font-semibold text-zinc-200">{title}</p>
      {text && <p className="max-w-sm text-sm text-zinc-400">{text}</p>}
      {action}
    </div>
  );
}

/* ── Modal ─────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('relative flex max-h-[92vh] w-full animate-sheet flex-col rounded-t-3xl border border-zinc-700 bg-zinc-900 shadow-2xl sm:rounded-3xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h2 className="text-lg font-bold text-zinc-50">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100" aria-label="Zamknij">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-zinc-800 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/** Okno potwierdzenia — ochrona przed przypadkowym kliknięciem */
export function ConfirmDialog({ open, title, message, confirmLabel, variant = 'success', icon, onConfirm, onCancel, children }: {
  open: boolean; title: string; message?: ReactNode; confirmLabel: string; variant?: Variant; icon?: ReactNode;
  onConfirm: () => void; onCancel: () => void; children?: ReactNode;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}
      footer={<>
        <Button variant="ghost" size="lg" onClick={onCancel}>Anuluj</Button>
        <Button variant={variant} size="lg" icon={icon} onClick={() => { onConfirm(); onCancel(); }}>{confirmLabel}</Button>
      </>}>
      {message && <div className="text-sm leading-relaxed text-zinc-300">{message}</div>}
      {children}
    </Modal>
  );
}
