import { Check, Hourglass, Lock, PauseCircle, Play, RotateCcw, Send } from 'lucide-react';
import { useState } from 'react';
import { HOLD_LABEL, dayLabel, daysLabel, daysSince, money, taskDone, taskTotal } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import type { Task } from '../../types';
import { Avatar, Button, Card, ConfirmDialog, Plate, Progress, StageBadge, cx } from '../ui';

/** Moduł 3 — karta zadania u blacharza: checklista etapów i oddanie do sprawdzenia */
export function TaskExecution({ task, workerId }: { task: Task; workerId: string }) {
  const users = useStore((s) => s.users);
  const toggle = useStore((s) => s.toggleCheckpoint);
  const start = useStore((s) => s.startTask);
  const submit = useStore((s) => s.submitTask);
  const [confirm, setConfirm] = useState(false);

  const done = taskDone(task);
  const total = task.checkpoints.length;
  const all = done === total;
  const locked = task.stage === 'review';
  const mine = task.checkpoints.filter((c) => c.doneBy === workerId).reduce((s, c) => s + c.price, 0);
  const others = task.checkpoints.some((c) => c.doneBy && c.doneBy !== workerId);
  /** ile dostanę, jeśli dokończę resztę */
  const myPotential = task.checkpoints.filter((c) => !c.doneBy || c.doneBy === workerId).reduce((s, c) => s + c.price, 0);

  return (
    <Card className={cx('animate-fade-up overflow-hidden', task.stage === 'review' && 'border-violet-500/50', task.stage === 'in_progress' && 'border-blue-600/50')}>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-lg font-black text-zinc-50">{task.carModel}</p>
          <p className="truncate text-sm text-zinc-400">{task.clientName} · termin: {dayLabel(task.deadline)}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Plate>{task.plate}</Plate>
          <StageBadge stage={task.stage} />
        </div>
      </div>

      {task.hold && (
        <div className="mx-4 mb-3 flex items-start gap-2 rounded-xl border border-orange-500/50 bg-orange-500/10 p-3 text-sm text-orange-100">
          <PauseCircle size={18} className="mt-0.5 shrink-0 text-orange-400" />
          <div><b className="text-orange-300">{HOLD_LABEL[task.hold.reason]}</b> · {daysLabel(daysSince(task.hold.since))}{task.hold.note && <> — {task.hold.note}</>}</div>
        </div>
      )}

      {task.returnNote && task.stage === 'in_progress' && (
        <div className="mx-4 mb-3 flex items-start gap-2 rounded-xl border border-amber-400/50 bg-amber-400/10 p-3 text-sm text-amber-100">
          <RotateCcw size={18} className="mt-0.5 shrink-0 text-amber-400" />
          <div><b className="text-amber-300">Zwrócone do poprawki:</b> {task.returnNote}</div>
        </div>
      )}

      {task.stage === 'assigned' && (
        <div className="px-4 pb-3">
          <Button variant="info" size="lg" className="w-full" icon={<Play size={20} />} onClick={() => { start(task.id, workerId); toast('Praca rozpoczęta'); }}>
            Rozpocznij pracę
          </Button>
        </div>
      )}

      <ul className="space-y-2 px-4">
        {task.checkpoints.map((c) => {
          const foreign = c.completed && !!c.doneBy && c.doneBy !== workerId;
          const by = users.find((u) => u.id === c.doneBy);
          return (
          <li key={c.id}>
            <button
              disabled={locked || foreign}
              onClick={() => toggle(task.id, c.id, workerId)}
              className={cx(
                'flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all duration-200 active:scale-[.98]',
                c.completed ? 'border-emerald-600/50 bg-emerald-500/10' : 'border-zinc-700 bg-zinc-950/50 hover:border-zinc-500',
                (locked || foreign) && 'cursor-default active:scale-100',
                foreign && 'border-zinc-700 bg-zinc-800/60',
              )}
            >
              <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-200', c.completed ? 'border-emerald-500 bg-emerald-500' : 'border-zinc-600')}>
                {c.completed && <Check key="c" size={20} strokeWidth={3.5} className="animate-check text-white" />}
              </span>
              <span className={cx('flex-1 text-base font-medium', c.completed ? 'text-zinc-300 line-through decoration-emerald-500/60' : 'text-zinc-100')}>{c.title}</span>
              {foreign && <span className="flex items-center gap-1 text-xs text-zinc-400" title={`Wykonał: ${by?.name}`}><Lock size={12} /><Avatar user={by} size={22} /></span>}
              <span className={cx('font-mono text-sm', foreign ? 'text-zinc-500' : c.completed ? 'text-emerald-300' : 'text-zinc-500')}>{money(c.price)}</span>
            </button>
          </li>
          );
        })}
      </ul>

      <div className="space-y-3 p-4">
        <Progress value={done} total={total} color={all ? 'bg-emerald-500' : 'bg-blue-500'} />
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-zinc-400">Gotowe {done}/{total}</span>
          <span className="text-zinc-400">{others ? 'Twoja część' : 'Do zarobienia'}: <b className="text-lg text-emerald-300">{money(others ? myPotential : taskTotal(task))}</b></span>
        </div>

        {locked ? (
          <div className="flex animate-fade-up items-center gap-3 rounded-xl border border-violet-500/40 bg-violet-500/10 p-4">
            <Hourglass size={22} className="shrink-0 text-violet-300" />
            <div>
              <p className="font-semibold text-violet-200">Praca wysłana do szefa do sprawdzenia</p>
              <p className="text-sm text-violet-200/60">Po zatwierdzeniu {money(mine)} trafi na Twoje konto.</p>
            </div>
          </div>
        ) : (
          <Button variant="success" size="xl" className="w-full" disabled={!all} icon={<Send size={20} />} onClick={() => setConfirm(true)}>
            {all ? 'Oddaj etap do sprawdzenia' : `Zaznacz wszystkie etapy (${done}/${total})`}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        title="Oddać pracę do sprawdzenia?"
        message={<>Szef sprawdzi <b className="text-zinc-100">{task.carModel}</b> ({task.plate}). Do czasu sprawdzenia nie można zmieniać etapów.</>}
        confirmLabel="Oddaję etap"
        variant="info"
        icon={<Send size={18} />}
        onConfirm={() => { submit(task.id, workerId); toast('Praca wysłana do sprawdzenia', 'info'); }}
        onCancel={() => setConfirm(false)}
      />
    </Card>
  );
}
