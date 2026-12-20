import { Columns3, Lock, Wrench } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Button, EmptyState } from '../ui';
import { TaskExecution } from './TaskExecution';

const ORDER = { in_progress: 0, assigned: 1, review: 2 } as Record<string, number>;

/** „Moje bieżące zadania” — dostępne tylko na aktywnej zmianie */
export function MyTasks({ workerId, onOpenBoard }: { workerId: string; onOpenBoard: () => void }) {
  const tasks = useStore((s) => s.tasks);
  const shift = useStore((s) => s.shifts[workerId]);
  const mine = tasks
    .filter((t) => t.assignedTo === workerId && ['assigned', 'in_progress', 'review'].includes(t.stage))
    .sort((a, b) => ORDER[a.stage] - ORDER[b.stage]);

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 px-1 text-sm font-bold uppercase tracking-widest text-zinc-400">
        <Wrench size={16} className="text-amber-400" /> Moje bieżące zadania
        {shift?.status === 'active' && mine.length > 0 && <span className="rounded-full bg-zinc-800 px-2 text-xs text-zinc-300">{mine.length}</span>}
      </h2>

      {shift?.status !== 'active' ? (
        <div className="rounded-2xl border border-dashed border-zinc-800">
          <EmptyState icon={<Lock size={28} />} title="Zadania są zablokowane"
            text={shift?.status === 'pending' ? 'Zadania otworzą się, gdy szef zatwierdzi Twoją zmianę.' : 'Rozpocznij zmianę, aby zobaczyć przydzielone zadania.'} />
        </div>
      ) : mine.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800">
          <EmptyState icon={<Wrench size={28} />} title="Nie masz aktywnych zadań"
            text="Przejdź na konwejer lub poczekaj, aż szef przydzieli Ci zadanie."
            action={<Button variant="outline" icon={<Columns3 size={16} />} onClick={onOpenBoard}>Otwórz konwejer</Button>} />
        </div>
      ) : (
        <div className="space-y-4">{mine.map((t) => <TaskExecution key={t.id} task={t} workerId={workerId} />)}</div>
      )}
    </section>
  );
}
