import { Bell, HardHat, RotateCcw, ShieldCheck } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useSession } from '../../store/useSession';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { ConfirmDialog, cx } from '../ui';

export function Header() {
  const { role, setRole, workerId } = useSession();
  const users = useStore((s) => s.users);
  const tasks = useStore((s) => s.tasks);
  const shifts = useStore((s) => s.shifts);
  const resetDemo = useStore((s) => s.resetDemo);
  const [confirmReset, setConfirmReset] = useState(false);

  const worker = users.find((u) => u.id === workerId);
  const reviewCount = tasks.filter((t) => t.stage === 'review').length;
  const pendingCount = Object.values(shifts).filter((s) => s.status === 'pending').length;
  const alerts = reviewCount + pendingCount;

  const tab = (r: 'admin' | 'worker', icon: ReactNode, label: string, short: string) => (
    <button
      onClick={() => setRole(r)}
      className={cx(
        'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 sm:text-sm',
        role === r ? 'bg-amber-400 text-zinc-950 shadow' : 'text-zinc-400 hover:text-zinc-100',
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden">{short}</span>
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/85 backdrop-blur-md">
      <div className="hazard h-1 w-full opacity-80" />
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 13l2-5a2 2 0 0 1 2-1.3h10A2 2 0 0 1 19 8l2 5v4h-2" /><path d="M3 13v4h2" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /><path d="M9.5 17h5" />
            </svg>
          </div>
          <div className="leading-tight">
            <p className="text-base font-black tracking-tight">Car<span className="text-amber-400">Flow</span></p>
            <p className="hidden text-[10px] uppercase tracking-widest text-zinc-500 sm:block">Blacharnia · Lakiernia</p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900 p-1" title="Przełącznik ról (tryb demo)">
          {tab('admin', <ShieldCheck size={16} />, 'Szef', 'Szef')}
          {tab('worker', <HardHat size={16} />, `Mistrz (${worker?.name ?? ''})`, 'Mistrz')}
        </div>

        <div className="flex items-center gap-1">
          {role === 'admin' && (
            <span className="relative flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400" title={`${pendingCount} prośby o zmianę · ${reviewCount} do sprawdzenia`}>
              <Bell size={18} />
              {alerts > 0 && (
                <span key={alerts} className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                  {alerts}
                </span>
              )}
            </span>
          )}
          <button onClick={() => setConfirmReset(true)} className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200" title="Przywróć dane demo">
            <RotateCcw size={17} />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Przywrócić dane demo?"
        message="Wszystkie zmiany, zadania i wypłaty wrócą do stanu początkowego."
        confirmLabel="Przywróć"
        variant="danger"
        icon={<RotateCcw size={18} />}
        onConfirm={() => { resetDemo(); toast('Dane demo przywrócone', 'info'); }}
        onCancel={() => setConfirmReset(false)}
      />
    </header>
  );
}
