import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { plural } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { Button } from '../ui';

/** Moduł 2 — przydzielenie zlecenia aktywnemu mistrzowi jednym kliknięciem */
export function AssignControl({ taskId, stacked, exclude, label = 'Przydziel' }: { taskId: string; stacked?: boolean; exclude?: string | null; label?: string }) {
  const users = useStore((s) => s.users);
  const shifts = useStore((s) => s.shifts);
  const tasks = useStore((s) => s.tasks);
  const assign = useStore((s) => s.assignTask);
  const [sel, setSel] = useState('');

  const active = users.filter((u) => u.role === 'worker' && shifts[u.id]?.status === 'active' && u.id !== exclude);
  const load = (id: string) => tasks.filter((t) => t.assignedTo === id && ['assigned', 'in_progress', 'review'].includes(t.stage)).length;
  const chosen = sel && active.some((u) => u.id === sel) ? sel : '';

  if (active.length === 0) {
    return <p className="rounded-lg border border-dashed border-zinc-700 px-3 py-2 text-center text-xs text-zinc-500">{exclude ? 'Brak innych mistrzów na zmianie' : 'Brak mistrzów na zmianie — zatwierdź zmianę, aby przydzielić'}</p>;
  }

  return (
    <div className={stacked ? 'flex flex-col gap-2' : 'flex gap-2'} onClick={(e) => e.stopPropagation()}>
      <select
        value={chosen}
        onChange={(e) => setSel(e.target.value)}
        className="h-9 w-full min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2 text-sm text-zinc-100 outline-none focus:border-amber-400"
      >
        <option value="">{label === 'Przydziel' ? 'Przydziel mistrzowi…' : 'Wybierz mistrza…'}</option>
        {active.map((u) => {
          const n = load(u.id);
          return <option key={u.id} value={u.id}>{u.name} · {n ? `${n} ${plural(n, 'zadanie', 'zadania', 'zadań')}` : 'wolny'}</option>;
        })}
      </select>
      <Button size="sm" variant="primary" className="h-9 shrink-0" disabled={!chosen} icon={<UserPlus size={15} />}
        onClick={() => {
          const u = users.find((x) => x.id === chosen);
          assign(taskId, chosen);
          setSel('');
          toast(label === 'Przydziel' ? `Zadanie przydzielone: ${u?.name}` : `Auto przekazane: ${u?.name}`);
        }}>
        {label}
      </Button>
    </div>
  );
}
