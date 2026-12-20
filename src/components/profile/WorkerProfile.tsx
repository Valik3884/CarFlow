import { BadgeCheck, CalendarDays, Clock, History, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { dateTime, money } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { Avatar, Card, CardHeader, EmptyState, Plate, ShiftBadge } from '../ui';

/** Moduł 5 — profil pracownika: saldo, statystyki i historia wypłat */
export function WorkerProfile({ workerId }: { workerId: string }) {
  const user = useStore((s) => s.users.find((u) => u.id === workerId));
  const shift = useStore((s) => s.shifts[workerId]);
  const payments = useStore((s) => s.payments);

  if (!user) return null;
  const mine = payments.filter((p) => p.workerId === workerId).sort((a, b) => b.at - a.at);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const balance = mine.filter((p) => !p.settled).reduce((s, p) => s + p.amount, 0);
  const paid = mine.filter((p) => p.settled).reduce((s, p) => s + p.amount, 0);
  const jobs = new Set(mine.map((p) => p.taskId)).size;
  const month = mine.filter((p) => p.at >= monthStart).reduce((s, p) => s + p.amount, 0);
  const shiftSum = shift?.status === 'active' && shift.startTime ? mine.filter((p) => p.at >= shift.startTime!).reduce((s, p) => s + p.amount, 0) : 0;
  const monthName = now.toLocaleDateString('pl-PL', { month: 'long' });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Avatar user={user} size={60} ring="ring-2 ring-zinc-700 ring-offset-2 ring-offset-zinc-950" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-black">{user.name}</p>
          <p className="text-sm text-zinc-400">{user.specialty}</p>
        </div>
        {shift && <ShiftBadge status={shift.status} />}
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-600/30 via-emerald-900/30 to-zinc-900 p-5">
        <Wallet className="absolute -right-4 -top-4 text-emerald-400/10" size={130} />
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300"><Wallet size={15} /> Do wypłaty</p>
        <p key={balance} className="mt-2 animate-pop text-5xl font-black tabular-nums tracking-tight text-white">{money(balance)}</p>
        <p className="mt-1 text-sm text-emerald-100/60">Zatwierdzone etapy, jeszcze nie wypłacone · wypłacono łącznie: <b className="text-emerald-100">{money(paid)}</b></p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat icon={<Clock size={16} />} label="Ta zmiana" value={money(shiftSum)} />
        <Stat icon={<CalendarDays size={16} />} label={monthName} value={money(month)} />
        <Stat icon={<BadgeCheck size={16} />} label="Zlecenia" value={String(jobs)} />
      </div>

      <Card>
        <CardHeader icon={<History size={18} />} title="Historia wykonanych prac" />
        {mine.length === 0 ? (
          <EmptyState icon={<History size={28} />} title="Brak zatwierdzonych prac" text="Po zatwierdzeniu przez szefa każda praca pojawi się tutaj z kwotą." />
        ) : (
          <ul className="divide-y divide-zinc-800">
            {mine.map((p) => (
              <li key={p.id} className="animate-fade-up px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-zinc-100">{p.carModel} <Plate>{p.plate}</Plate></p>
                    <p className="mt-0.5 text-xs text-zinc-500">Zatwierdzono: {dateTime(p.at)}</p>
                  </div>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="rounded-lg bg-emerald-500/15 px-2 py-1 font-mono text-sm font-bold text-emerald-300">+{money(p.amount)}</span>
                    {p.settled
                      ? <span className="text-[10px] uppercase tracking-wider text-zinc-500">wypłacone {p.settledAt ? new Date(p.settledAt).toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' }) : ''}</span>
                      : <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">do wypłaty</span>}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.checkpoints.map((c) => <span key={c} className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[11px] text-zinc-400">✓ {c}</span>)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3">
      <p className="flex items-center gap-1.5 truncate text-[11px] uppercase tracking-wider text-zinc-500"><span className="text-amber-400">{icon}</span>{label}</p>
      <p className="mt-1 truncate text-lg font-black tabular-nums text-zinc-50">{value}</p>
    </div>
  );
}
