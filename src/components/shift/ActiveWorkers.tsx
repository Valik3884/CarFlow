import { HardHat, LogOut, Wrench } from 'lucide-react';
import { useState } from 'react';
import { useNow } from '../../hooks/useNow';
import { duration } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { Avatar, Card, CardHeader, ConfirmDialog, EmptyState, Plate } from '../ui';

/** Moduł 1 — lista mistrzów na zmianie, z możliwością zamknięcia zmiany */
export function ActiveWorkers() {
  const shifts = useStore((s) => s.shifts);
  const users = useStore((s) => s.users);
  const tasks = useStore((s) => s.tasks);
  const endShift = useStore((s) => s.endShift);
  const now = useNow();
  const [closing, setClosing] = useState<string | null>(null);

  const active = Object.values(shifts).filter((s) => s.status === 'active');
  const closingUser = users.find((u) => u.id === closing);

  return (
    <Card>
      <CardHeader icon={<HardHat size={18} />} title="Na zmianie" right={<span className="text-xs font-bold text-emerald-400">{active.length} os.</span>} />
      <div className="divide-y divide-zinc-800">
        {active.length === 0 && <EmptyState icon={<HardHat size={28} />} title="Nikogo nie ma na zmianie" />}
        {active.map((s) => {
          const u = users.find((x) => x.id === s.workerId);
          const current = tasks.find((t) => t.assignedTo === s.workerId && (t.stage === 'in_progress' || t.stage === 'assigned'));
          return (
            <div key={s.workerId} className="flex animate-fade-up items-center gap-3 px-4 py-3">
              <div className="relative">
                <Avatar user={u} size={40} />
                <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-zinc-900 bg-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-zinc-100">{u?.name}</p>
                {current ? (
                  <p className="flex items-center gap-1.5 truncate text-xs text-blue-300"><Wrench size={12} /> {current.carModel} <Plate>{current.plate}</Plate></p>
                ) : (
                  <p className="text-xs text-zinc-500">Wolny — gotowy do pracy</p>
                )}
              </div>
              <span className="font-mono text-sm tabular-nums text-emerald-300">{s.startTime ? duration(now - s.startTime) : ''}</span>
              <button onClick={() => setClosing(s.workerId)} title="Zamknij zmianę" className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-300">
                <LogOut size={17} />
              </button>
            </div>
          );
        })}
      </div>
      <ConfirmDialog
        open={!!closing}
        title="Zamknąć zmianę?"
        message={<>Zmiana pracownika <b className="text-zinc-100">{closingUser?.name}</b> zostanie zakończona przez szefa.</>}
        confirmLabel="Zamknij zmianę"
        variant="danger"
        icon={<LogOut size={18} />}
        onConfirm={() => { if (closing) { endShift(closing); toast(`Zamknięto zmianę: ${closingUser?.name}`, 'info'); } }}
        onCancel={() => setClosing(null)}
      />
    </Card>
  );
}
