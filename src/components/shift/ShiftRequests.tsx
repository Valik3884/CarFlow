import { Check, UserCheck, X } from 'lucide-react';
import { useNow } from '../../hooks/useNow';
import { ago } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { Avatar, Button, Card, CardHeader, EmptyState } from '../ui';

/** Moduł 1 — widżet „Prośby o zmianę” u szefa */
export function ShiftRequests() {
  const shifts = useStore((s) => s.shifts);
  const users = useStore((s) => s.users);
  const approve = useStore((s) => s.approveShift);
  const reject = useStore((s) => s.rejectShift);
  const now = useNow(15_000);

  const pending = Object.values(shifts)
    .filter((s) => s.status === 'pending')
    .sort((a, b) => (a.requestedAt ?? 0) - (b.requestedAt ?? 0));

  return (
    <Card className={pending.length ? 'border-amber-500/40' : ''}>
      <CardHeader
        icon={<UserCheck size={18} />}
        title="Prośby o zmianę"
        right={pending.length > 0 && <span key={pending.length} className="animate-pop rounded-full bg-amber-400 px-2 py-0.5 text-xs font-black text-zinc-950">{pending.length}</span>}
      />
      <div className="divide-y divide-zinc-800">
        {pending.length === 0 && <EmptyState icon={<UserCheck size={28} />} title="Brak nowych próśb" text="Gdy mistrz zgłosi się na zmianę, pojawi się tutaj." />}
        {pending.map((s) => {
          const u = users.find((x) => x.id === s.workerId);
          return (
            <div key={s.workerId} className="animate-fade-up space-y-3 bg-amber-400/[.04] px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar user={u} size={40} ring="ring-2 ring-amber-400 ring-offset-2 ring-offset-zinc-900" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-zinc-100">{u?.name}</p>
                  <p className="truncate text-xs text-zinc-400">{u?.specialty} · {s.requestedAt ? ago(s.requestedAt, now) : ''}</p>
                </div>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-2">
                <Button size="sm" variant="ghost" className="text-red-300 hover:bg-red-500/10" icon={<X size={15} />}
                  onClick={() => { reject(s.workerId); toast(`Odrzucono prośbę: ${u?.name}`, 'warning'); }}>
                  Odrzuć
                </Button>
                <Button size="sm" variant="success" icon={<Check size={15} />}
                  onClick={() => { approve(s.workerId); toast(`${u?.name} jest na zmianie`); }}>
                  Zatwierdź zmianę
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
