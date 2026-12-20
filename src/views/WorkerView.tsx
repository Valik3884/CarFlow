import { Columns3, HardHat, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Board } from '../components/board/Board';
import { WorkerProfile } from '../components/profile/WorkerProfile';
import { WorkerShiftPanel } from '../components/shift/WorkerShiftPanel';
import { MyTasks } from '../components/tasks/MyTasks';
import { cx } from '../components/ui';
import { money } from '../lib/format';
import { useSession } from '../store/useSession';
import { useStore } from '../store/useStore';
import { toast } from '../store/useToasts';

type Tab = 'shift' | 'board' | 'profile';

export function WorkerView() {
  const workerId = useSession((s) => s.workerId);
  const [tab, setTab] = useState<Tab>('shift');
  const shift = useStore((s) => s.shifts[workerId]);
  const tasks = useStore((s) => s.tasks);
  const payments = useStore((s) => s.payments);
  const user = useStore((s) => s.users.find((u) => u.id === workerId));
  useLiveNotifications(workerId);

  const activeCount = tasks.filter((t) => t.assignedTo === workerId && ['assigned', 'in_progress'].includes(t.stage)).length;
  const balance = payments.filter((p) => p.workerId === workerId && !p.settled).reduce((s, p) => s + p.amount, 0);

  const tabs: { id: Tab; label: string; icon: ReactNode; badge?: number }[] = [
    { id: 'shift', label: 'Zmiana', icon: <HardHat size={22} />, badge: shift?.status === 'active' ? activeCount : 0 },
    { id: 'board', label: 'Konwejer', icon: <Columns3 size={22} /> },
    { id: 'profile', label: 'Profil', icon: <UserRound size={22} /> },
  ];

  return (
    <div className="pb-28">
      <div key={tab} className={cx('mx-auto animate-fade-up px-3 py-5 sm:px-6', tab === 'board' ? 'max-w-7xl' : 'max-w-xl')}>
        {tab === 'shift' && (
          <div className="space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <WorkerPicker />
                <h1 className="text-2xl font-black tracking-tight">{user?.name} 🔧</h1>
              </div>
              <button onClick={() => setTab('profile')} className="rounded-xl bg-emerald-500/15 px-3 py-2 text-right ring-1 ring-emerald-500/30">
                <p className="text-[10px] uppercase tracking-wider text-emerald-400">Do wypłaty</p>
                <p key={balance} className="animate-pop font-black text-emerald-200">{money(balance)}</p>
              </button>
            </div>
            <WorkerShiftPanel workerId={workerId} />
            <MyTasks workerId={workerId} onOpenBoard={() => setTab('board')} />
          </div>
        )}
        {tab === 'board' && <Board admin={false} workerId={workerId} />}
        {tab === 'profile' && <WorkerProfile workerId={workerId} />}
      </div>

      {/* dolna nawigacja — duże przyciski pod kciuk */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={cx('relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold transition-colors', tab === t.id ? 'text-amber-400' : 'text-zinc-500 hover:text-zinc-300')}>
              {tab === t.id && <span className="absolute top-0 h-1 w-10 rounded-b-full bg-amber-400" />}
              <span className="relative">
                {t.icon}
                {!!t.badge && <span key={t.badge} className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 animate-pop items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] text-white">{t.badge}</span>}
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

/** Tryb demo: wybór, którym mistrzem jesteś w tej karcie */
function WorkerPicker() {
  const { workerId, setWorker } = useSession();
  const users = useStore((s) => s.users);
  return (
    <label className="flex items-center gap-1.5 text-sm text-zinc-400">
      Cześć,
      <select value={workerId} onChange={(e) => setWorker(e.target.value)} title="Tryb demo: zmień pracownika"
        className="rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-xs text-zinc-400 outline-none focus:border-amber-400">
        {users.filter((u) => u.role === 'worker').map((u) => <option key={u.id} value={u.id}>{u.name} · {u.specialty}</option>)}
      </select>
    </label>
  );
}

/** Powiadomienia o zmianach zrobionych przez szefa (także w innej karcie) */
function useLiveNotifications(workerId: string) {
  const status = useStore((s) => s.shifts[workerId]?.status);
  const rejected = useStore((s) => s.shifts[workerId]?.rejected);
  const tasks = useStore((s) => s.tasks);
  const prev = useRef<{ who: string; status?: string; stages: Record<string, string> } | null>(null);

  useEffect(() => {
    const stages: Record<string, string> = {};
    tasks.filter((t) => t.assignedTo === workerId).forEach((t) => (stages[t.id] = t.stage));
    const p = prev.current;
    if (p && p.who === workerId) {
      if (p.status === 'pending' && status === 'active') toast('Szef zatwierdził Twoją zmianę. Do roboty! 💪');
      if (p.status === 'pending' && status === 'offline' && rejected) toast('Szef odrzucił prośbę o zmianę', 'warning');
      if (p.status === 'active' && status === 'offline') toast('Zmiana została zamknięta', 'info');
      for (const t of tasks) {
        if (t.assignedTo !== workerId) continue;
        const before = p.stages[t.id];
        if (!before && t.stage !== 'completed') toast(t.stage === 'assigned' ? `Nowe zadanie: ${t.carModel} (${t.plate})` : `Przekazano Ci auto: ${t.carModel} (${t.plate})`, 'info');
        if (before === 'review' && t.stage === 'completed') toast(`+${money(t.checkpoints.filter((c) => (c.doneBy ?? t.assignedTo) === workerId).reduce((s, c) => s + c.price, 0))} na Twoim koncie — ${t.carModel}`, 'money');
        if (before === 'review' && t.stage === 'in_progress') toast(`Zwrócone do poprawki: ${t.carModel}`, 'warning');
      }
    }
    prev.current = { who: workerId, status, stages };
  }, [status, rejected, tasks, workerId]);
}
