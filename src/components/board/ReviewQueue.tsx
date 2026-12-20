import { ClipboardCheck } from 'lucide-react';
import { useState } from 'react';
import { useNow } from '../../hooks/useNow';
import { ago, money, taskTotal } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { TaskModal } from './TaskModal';
import { Avatar, Button, Card, CardHeader, EmptyState, Plate } from '../ui';

/** Moduł 4 — zadania czekające na sprawdzenie przez szefa */
export function ReviewQueue() {
  const tasks = useStore((s) => s.tasks);
  const users = useStore((s) => s.users);
  const now = useNow(15_000);
  const [open, setOpen] = useState<string | null>(null);
  const list = tasks.filter((t) => t.stage === 'review').sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0));

  return (
    <Card className={list.length ? 'border-violet-500/40' : ''}>
      <CardHeader icon={<ClipboardCheck size={18} />} title="Do sprawdzenia"
        right={list.length > 0 && <span key={list.length} className="animate-pop rounded-full bg-violet-500 px-2 py-0.5 text-xs font-black text-white">{list.length}</span>} />
      <div className="divide-y divide-zinc-800">
        {list.length === 0 && <EmptyState icon={<ClipboardCheck size={28} />} title="Nic do sprawdzenia" text="Gdy mistrz odda etap, zadanie pojawi się tutaj." />}
        {list.map((t) => {
          const u = users.find((x) => x.id === t.assignedTo);
          return (
            <div key={t.id} className="flex animate-fade-up items-center gap-3 px-4 py-3">
              <Avatar user={u} size={36} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-semibold text-zinc-100">{t.carModel} <Plate>{t.plate}</Plate></p>
                <p className="text-xs text-zinc-400">{u?.name} · {t.submittedAt ? ago(t.submittedAt, now) : ''} · <span className="text-emerald-300">{money(taskTotal(t))}</span></p>
              </div>
              <Button size="sm" variant="violet" onClick={() => setOpen(t.id)}>Sprawdź</Button>
            </div>
          );
        })}
      </div>
      <TaskModal taskId={open} onClose={() => setOpen(null)} admin />
    </Card>
  );
}
