import { Banknote, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { useToasts, type ToastTone } from '../../store/useToasts';
import { cx } from '../ui';

const TONES: Record<ToastTone, { cls: string; icon: ReactNode }> = {
  success: { cls: 'border-emerald-500/50 bg-emerald-950/90 text-emerald-100', icon: <CheckCircle2 size={18} className="text-emerald-400" /> },
  info: { cls: 'border-sky-500/50 bg-sky-950/90 text-sky-100', icon: <Info size={18} className="text-sky-400" /> },
  warning: { cls: 'border-amber-500/50 bg-amber-950/90 text-amber-100', icon: <TriangleAlert size={18} className="text-amber-400" /> },
  money: { cls: 'border-emerald-400/60 bg-emerald-900/95 text-white', icon: <Banknote size={18} className="text-emerald-300" /> },
};

export function Toasts() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex flex-col items-center gap-2 px-3">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cx('pointer-events-auto flex w-full max-w-sm animate-toast items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-medium shadow-2xl backdrop-blur', TONES[t.tone].cls)}
        >
          {TONES[t.tone].icon}
          {t.text}
        </button>
      ))}
    </div>
  );
}
