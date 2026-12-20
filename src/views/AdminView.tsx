import { AlarmClock, Banknote, ClipboardCheck, Columns3, HardHat, Inbox, LayoutDashboard, PauseCircle, Plus, RotateCcw, Siren, TrendingUp, Users, Wallet, Wrench } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { AssignControl } from '../components/board/AssignControl';
import { Board } from '../components/board/Board';
import { NewOrderModal } from '../components/board/NewOrderModal';
import { ReviewQueue } from '../components/board/ReviewQueue';
import { TaskModal } from '../components/board/TaskModal';
import { TeamView } from '../components/profile/TeamView';
import { ActiveWorkers } from '../components/shift/ActiveWorkers';
import { ShiftRequests } from '../components/shift/ShiftRequests';
import { Button, Card, CardHeader, EmptyState, Plate, cx } from '../components/ui';
import { attentionList, dayLabel, margin, money, taskTotal, type Attention } from '../lib/format';
import { useStore } from '../store/useStore';

type Tab = 'dash' | 'board' | 'team';

export function AdminView() {
  const [tab, setTab] = useState<Tab>('dash');
  const tasks = useStore((s) => s.tasks);
  const shifts = useStore((s) => s.shifts);
  const review = tasks.filter((t) => t.stage === 'review').length;
  const pending = Object.values(shifts).filter((s) => s.status === 'pending').length;

  const tabs: { id: Tab; label: string; icon: ReactNode; badge?: number }[] = [
    { id: 'dash', label: 'Pulpit', icon: <LayoutDashboard size={17} />, badge: review + pending },
    { id: 'board', label: 'Konwejer', icon: <Columns3 size={17} /> },
    { id: 'team', label: 'Zespół i wypłaty', icon: <Users size={17} /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6">
      <nav className="mb-5 flex gap-1 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 p-1">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cx('relative flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition-all sm:flex-none',
              tab === t.id ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100')}>
            {t.icon}{t.label}
            {!!t.badge && <span key={t.badge} className="animate-pop rounded-full bg-red-500 px-1.5 text-[11px] text-white">{t.badge}</span>}
          </button>
        ))}
      </nav>

      <div key={tab} className="animate-fade-up">
        {tab === 'dash' && <Dashboard onBoard={() => setTab('board')} />}
        {tab === 'board' && <Board admin />}
        {tab === 'team' && <TeamView />}
      </div>
    </div>
  );
}

function Dashboard({ onBoard }: { onBoard: () => void }) {
  const tasks = useStore((s) => s.tasks);
  const shifts = useStore((s) => s.shifts);
  const payments = useStore((s) => s.payments);
  const [creating, setCreating] = useState(false);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const queue = tasks.filter((t) => t.stage === 'queue').sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.deadline.localeCompare(b.deadline));
  const doneMonth = tasks.filter((t) => t.stage === 'completed' && (t.completedAt ?? 0) >= monthStart);
  const revenue = doneMonth.reduce((s, t) => s + t.orderValue, 0);
  const profit = doneMonth.reduce((s, t) => s + margin(t), 0);
  const due = payments.filter((p) => !p.settled).reduce((s, p) => s + p.amount, 0);
  const pipeline = tasks.filter((t) => t.stage !== 'completed').reduce((s, t) => s + t.orderValue, 0);

  const kpis = [
    { label: 'Na zmianie', value: Object.values(shifts).filter((s) => s.status === 'active').length, icon: <HardHat size={18} />, cls: 'text-emerald-400' },
    { label: 'W kolejce', value: queue.length, icon: <Inbox size={18} />, cls: 'text-zinc-300' },
    { label: 'W pracy', value: tasks.filter((t) => t.stage === 'in_progress' || t.stage === 'assigned').length, icon: <Wrench size={18} />, cls: 'text-blue-400' },
    { label: 'Do sprawdzenia', value: tasks.filter((t) => t.stage === 'review').length, icon: <ClipboardCheck size={18} />, cls: 'text-violet-400' },
    { label: 'Wstrzymane', value: tasks.filter((t) => t.hold && t.stage !== 'completed').length, icon: <PauseCircle size={18} />, cls: 'text-orange-400' },
  ];
  const money4 = [
    { label: 'Przychód (miesiąc)', value: money(revenue), sub: `${doneMonth.length} aut wydanych`, icon: <Banknote size={18} />, cls: 'text-amber-400' },
    { label: 'Marża (miesiąc)', value: money(profit), sub: revenue ? `${Math.round((profit / revenue) * 100)}% przychodu` : '—', icon: <TrendingUp size={18} />, cls: 'text-emerald-400' },
    { label: 'Akord do wypłaty', value: money(due), sub: 'nierozliczone z mistrzami', icon: <Wallet size={18} />, cls: 'text-sky-400' },
    { label: 'Auta w warsztacie', value: money(pipeline), sub: 'wartość zleceń w toku', icon: <Columns3 size={18} />, cls: 'text-zinc-300' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight">Dzień dobry, szefie 👋</h1>
          <p className="text-sm text-zinc-400">{now.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })} · stan warsztatu na żywo</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreating(true)}>Przyjmij auto</Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4">
            <p className={cx('flex items-center gap-2 text-xs font-bold uppercase tracking-wider', k.cls)}>{k.icon}{k.label}</p>
            <p key={String(k.value)} className="mt-2 animate-pop text-3xl font-black tabular-nums text-zinc-50">{k.value}</p>
          </Card>
        ))}
      </div>

      <AttentionCard />

      <div className="grid gap-4 lg:grid-cols-3">
        <ShiftRequests />
        <ActiveWorkers />
        <ReviewQueue />
      </div>

      <Card>
        <CardHeader icon={<Inbox size={18} />} title="Nieprzydzielone zlecenia" sub="Przydziel jednym kliknięciem"
          right={<button onClick={onBoard} className="text-xs font-semibold text-amber-400 hover:underline">Cały konwejer →</button>} />
        {queue.length === 0 ? (
          <EmptyState icon={<Inbox size={28} />} title="Kolejka jest pusta" text="Wszystkie zlecenia są przydzielone." />
        ) : (
          <div className="divide-y divide-zinc-800">
            {queue.map((t) => (
              <div key={t.id} className="grid animate-fade-up items-center gap-3 px-4 py-3 md:grid-cols-[1fr_auto_minmax(280px,360px)]">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-zinc-100">
                    {t.carModel} <Plate>{t.plate}</Plate>
                    {t.urgent && <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[11px] font-bold text-red-300">PILNE</span>}
                    {t.hold && <span className="rounded bg-orange-500/15 px-1.5 py-0.5 text-[11px] font-bold text-orange-300">WSTRZYMANE</span>}
                  </p>
                  <p className="text-xs text-zinc-400">{t.clientName} · {t.checkpoints.length} etapów · odbiór {dayLabel(t.deadline)}</p>
                </div>
                <span className="font-mono text-sm font-bold text-emerald-300" title="Akord">{money(taskTotal(t))}</span>
                <AssignControl taskId={t.id} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {money4.map((k) => (
          <Card key={k.label} className="p-4">
            <p className={cx('flex items-center gap-2 text-xs font-bold uppercase tracking-wider', k.cls)}>{k.icon}{k.label}</p>
            <p className="mt-2 text-2xl font-black tabular-nums text-zinc-50">{k.value}</p>
            <p className="text-xs text-zinc-500">{k.sub}</p>
          </Card>
        ))}
      </div>

      <NewOrderModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}

const KIND: Record<Attention['kind'], { icon: ReactNode; cls: string; label: string }> = {
  overdue: { icon: <Siren size={16} />, cls: 'text-red-300 bg-red-500/15', label: 'Po terminie' },
  hold: { icon: <PauseCircle size={16} />, cls: 'text-orange-300 bg-orange-500/15', label: 'Stoi' },
  due: { icon: <AlarmClock size={16} />, cls: 'text-amber-300 bg-amber-400/15', label: 'Termin' },
  return: { icon: <RotateCcw size={16} />, cls: 'text-sky-300 bg-sky-500/15', label: 'Poprawka' },
};

/** Poranny przegląd szefa: co się pali */
function AttentionCard() {
  const tasks = useStore((s) => s.tasks);
  const users = useStore((s) => s.users);
  const [open, setOpen] = useState<string | null>(null);
  const list = attentionList(tasks);

  return (
    <Card className={list.some((a) => a.kind === 'overdue') ? 'border-red-500/40' : ''}>
      <CardHeader icon={<Siren size={18} />} title="Wymaga uwagi" sub="Terminy, auta stojące i poprawki"
        right={list.length > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-black text-white">{list.length}</span>} />
      {list.length === 0 ? (
        <EmptyState icon={<Siren size={28} />} title="Wszystko idzie zgodnie z planem" />
      ) : (
        <div className="grid divide-y divide-zinc-800 md:grid-cols-2 md:divide-y-0">
          {list.map((a, i) => {
            const k = KIND[a.kind];
            const w = users.find((u) => u.id === a.task.assignedTo);
            return (
              <button key={a.task.id + a.kind} onClick={() => setOpen(a.task.id)}
                className={cx('flex animate-fade-up items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-800/50 md:border-b md:border-zinc-800', i % 2 === 0 && 'md:border-r')}>
                <span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', k.cls)}>{k.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-semibold text-zinc-100"><span className="truncate">{a.task.carModel}</span> <Plate>{a.task.plate}</Plate></span>
                  <span className="block truncate text-xs text-zinc-400">{a.text}</span>
                </span>
                <span className="hidden shrink-0 text-right text-[11px] text-zinc-500 sm:block">{k.label}<br />{w?.name ?? 'nieprzydzielone'}</span>
              </button>
            );
          })}
        </div>
      )}
      <TaskModal taskId={open} onClose={() => setOpen(null)} admin />
    </Card>
  );
}
