import { Clock, Hourglass, LogIn, LogOut, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useNow } from '../../hooks/useNow';
import { duration, time } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { Button, Card, ConfirmDialog, ShiftBadge, cx } from '../ui';

/** Moduł 1 — zmiana widziana przez blacharza */
export function WorkerShiftPanel({ workerId }: { workerId: string }) {
  const shift = useStore((s) => s.shifts[workerId]);
  const requestShift = useStore((s) => s.requestShift);
  const cancel = useStore((s) => s.cancelShiftRequest);
  const endShift = useStore((s) => s.endShift);
  const tasks = useStore((s) => s.tasks);
  const now = useNow();
  const [confirmEnd, setConfirmEnd] = useState(false);

  if (!shift) return null;
  const openTasks = tasks.filter((t) => t.assignedTo === workerId && (t.stage === 'assigned' || t.stage === 'in_progress')).length;

  return (
    <Card className={cx('overflow-hidden transition-colors duration-500', shift.status === 'active' && 'border-emerald-600/50', shift.status === 'pending' && 'border-amber-500/50')}>
      <div className={cx('h-1.5 transition-colors duration-500', shift.status === 'active' ? 'bg-emerald-500' : shift.status === 'pending' ? 'bg-amber-400' : 'bg-zinc-700')} />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Moja zmiana</p>
          <ShiftBadge status={shift.status} />
        </div>

        {shift.status === 'offline' && (
          <div key="off" className="mt-4 animate-fade-up space-y-4">
            {shift.rejected && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-200">
                <TriangleAlert size={18} className="mt-0.5 shrink-0 text-red-400" />
                Szef odrzucił ostatnią prośbę o zmianę. Skontaktuj się z nim lub wyślij prośbę ponownie.
              </div>
            )}
            <p className="text-sm text-zinc-400">
              {shift.endTime ? `Ostatnia zmiana zakończona: ${time(shift.endTime)}.` : 'Nie jesteś jeszcze na zmianie.'} Zgłoś się, aby otrzymać zadania.
            </p>
            <Button variant="success" size="xl" className="w-full" icon={<LogIn size={22} />}
              onClick={() => { requestShift(workerId); toast('Prośba o zmianę wysłana do szefa', 'info'); }}>
              Rozpocznij zmianę
            </Button>
          </div>
        )}

        {shift.status === 'pending' && (
          <div key="pend" className="mt-4 animate-fade-up space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-400/10 p-4">
              <Hourglass size={22} className="mt-0.5 shrink-0 animate-spin text-amber-400 [animation-duration:3s]" />
              <div>
                <p className="font-semibold text-amber-200">Prośba wysłana do szefa.</p>
                <p className="text-sm text-amber-100/70">Czekaj na zatwierdzenie…</p>
              </div>
            </div>
            <Button variant="outline" size="xl" className="w-full" disabled icon={<LogIn size={22} />}>
              Oczekiwanie na zatwierdzenie
            </Button>
            <button onClick={() => cancel(workerId)} className="w-full text-center text-sm text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline">
              Anuluj prośbę
            </button>
          </div>
        )}

        {shift.status === 'active' && shift.startTime && (
          <div key="act" className="mt-4 animate-fade-up space-y-4">
            <div className="rounded-2xl bg-zinc-950/60 p-4 text-center ring-1 ring-emerald-600/30">
              <p className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-widest text-emerald-400">
                <Clock size={14} /> Czas zmiany
              </p>
              <p className="mt-1 font-mono text-5xl font-black tabular-nums tracking-tight text-zinc-50">{duration(now - shift.startTime)}</p>
              <p className="mt-1 text-sm text-zinc-500">od {time(shift.startTime)}</p>
            </div>
            <Button variant="outline" size="lg" className="w-full border-red-500/40 text-red-300 hover:border-red-400 hover:bg-red-500/10" icon={<LogOut size={20} />} onClick={() => setConfirmEnd(true)}>
              Zakończ zmianę
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Zakończyć zmianę?"
        message={openTasks > 0
          ? <>Masz <b className="text-zinc-100">{openTasks}</b> niedokończone zadanie(a). Zostaną przypisane do Ciebie do następnej zmiany.</>
          : 'Czas pracy zostanie zapisany, a Ty zejdziesz ze zmiany.'}
        confirmLabel="Zakończ zmianę"
        variant="danger"
        icon={<LogOut size={18} />}
        onConfirm={() => { endShift(workerId); toast('Zmiana zakończona. Dobra robota!', 'info'); }}
        onCancel={() => setConfirmEnd(false)}
      />
    </Card>
  );
}
