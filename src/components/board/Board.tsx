import { Eye, Plus } from 'lucide-react';
import { useState } from 'react';
import { useStore } from '../../store/useStore';
import type { TaskStage } from '../../types';
import { AssignControl } from './AssignControl';
import { NewOrderModal } from './NewOrderModal';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';
import { Button, STAGE_META, cx } from '../ui';

const COLUMNS: TaskStage[] = ['queue', 'assigned', 'in_progress', 'review', 'completed'];

/** Moduł 2 — konwejer warsztatu (Kanban). Szef zarządza, blacharz tylko podgląda. */
export function Board({ admin, workerId }: { admin: boolean; workerId?: string }) {
  const tasks = useStore((s) => s.tasks);
  const [open, setOpen] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const byStage = (st: TaskStage) => {
    const list = tasks.filter((t) => t.stage === st);
    if (st === 'completed') return list.sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)).slice(0, 8);
    // kolejka: najpierw pilne, potem wg terminu
    return list.sort((a, b) => Number(b.urgent) - Number(a.urgent) || a.deadline.localeCompare(b.deadline) || a.createdAt - b.createdAt);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Konwejer warsztatu</h2>
          <p className="text-sm text-zinc-400">
            {admin ? 'Przydzielaj zlecenia z kolejki mistrzom na zmianie.' : 'Podgląd obciążenia warsztatu i Twojej kolejki.'}
          </p>
        </div>
        {admin ? (
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreating(true)}>Nowe zlecenie</Button>
        ) : (
          <span className="flex items-center gap-1.5 rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400"><Eye size={14} /> Tylko podgląd</span>
        )}
      </div>

      <div className="scroll-thin -mx-3 flex snap-x gap-3 overflow-x-auto px-3 pb-3 sm:-mx-6 sm:px-6 xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0">
        {COLUMNS.map((st) => {
          const list = byStage(st);
          const m = STAGE_META[st];
          return (
            <section key={st} className={cx('flex w-[82vw] max-w-[300px] shrink-0 snap-start flex-col rounded-2xl border border-t-4 border-zinc-800 bg-zinc-900/50 xl:w-auto xl:max-w-none', m.col)}>
              <header className="flex items-center justify-between px-3 py-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wide text-zinc-200">{m.label}</h3>
                <span className={cx('rounded-full px-2 py-0.5 text-xs font-bold ring-1', m.badge)}>{tasks.filter((t) => t.stage === st).length}</span>
              </header>
              <div className="flex min-h-40 flex-1 flex-col gap-2.5 px-2.5 pb-3">
                {list.length === 0 && <p className="mt-6 text-center text-xs text-zinc-600">Pusto</p>}
                {list.map((t, i) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    onClick={admin ? () => setOpen(t.id) : undefined}
                    highlight={!admin && t.assignedTo === workerId}
                    position={!admin && st === 'queue' ? i + 1 : undefined}
                    footer={
                      admin && st === 'queue' ? <AssignControl taskId={t.id} stacked /> :
                      admin && st === 'review' ? <Button size="sm" variant="violet" className="w-full" onClick={(e) => { e.stopPropagation(); setOpen(t.id); }}>Sprawdź pracę</Button> :
                      undefined
                    }
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <TaskModal taskId={open} onClose={() => setOpen(null)} admin={admin} />
      {admin && <NewOrderModal open={creating} onClose={() => setCreating(false)} />}
    </div>
  );
}
