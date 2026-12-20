import { CalendarClock, Flame, PauseCircle, RotateCcw, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { HOLD_LABEL, dayLabel, daysLabel, daysSince, isOverdue, money, taskDone, taskTotal } from '../../lib/format';
import { useStore } from '../../store/useStore';
import type { Task } from '../../types';
import { Avatar, Plate, Progress, STAGE_META, cx } from '../ui';

export function TaskCard({ task, onClick, footer, highlight, position }: {
  task: Task; onClick?: () => void; footer?: ReactNode; highlight?: boolean; position?: number;
}) {
  const users = useStore((s) => s.users);
  const worker = users.find((u) => u.id === task.assignedTo);
  const done = taskDone(task);
  const total = task.checkpoints.length;
  const overdue = task.stage !== 'completed' && isOverdue(task.deadline);

  return (
    <div
      onClick={onClick}
      className={cx(
        'group animate-fade-up rounded-xl border bg-zinc-900 p-3 shadow-md transition-all duration-200',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-zinc-600 hover:shadow-xl',
        highlight ? 'border-amber-400/70 ring-1 ring-amber-400/40' : 'border-zinc-800',
        task.stage === 'review' && 'animate-glow',
        task.hold && task.stage !== 'completed' && 'border-orange-500/60',
      )}
    >
      <p className="truncate font-bold text-zinc-50" title={task.carModel}>{task.carModel}</p>
      <div className="mt-1 flex min-w-0 items-center gap-2">
        <Plate>{task.plate}</Plate>
        <p className="truncate text-xs text-zinc-400" title={task.clientName}>{task.clientName}</p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
        {position != null && <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-bold text-zinc-300">#{position} w kolejce</span>}
        {task.urgent && task.stage !== 'completed' && <span className="flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 font-bold text-red-300"><Flame size={11} /> PILNE</span>}
        {task.stage !== 'completed' && (
          <span className={cx('flex items-center gap-1 rounded px-1.5 py-0.5', overdue ? 'bg-red-500/15 text-red-300' : 'bg-zinc-800 text-zinc-400')}>
            <CalendarClock size={11} /> {dayLabel(task.deadline)}
          </span>
        )}
        {task.returnCount > 0 && task.stage !== 'completed' && <span className="flex items-center gap-1 rounded bg-amber-400/15 px-1.5 py-0.5 text-amber-300"><RotateCcw size={11} /> poprawka</span>}
        {task.source === 'insurance' && task.insurer && <span className="flex items-center gap-1 rounded bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300"><ShieldCheck size={11} /> {task.insurer}</span>}
        {highlight && <span className="rounded bg-amber-400 px-1.5 py-0.5 font-bold text-zinc-950">TWOJE</span>}
      </div>

      {task.hold && task.stage !== 'completed' && (
        <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-orange-500/15 px-2 py-1 text-[11px] font-semibold text-orange-300">
          <PauseCircle size={13} className="shrink-0" /> <span className="truncate">{HOLD_LABEL[task.hold.reason]} · {daysLabel(daysSince(task.hold.since))}</span>
        </p>
      )}

      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>Etapy {done}/{total}</span>
          <span className="font-semibold text-zinc-200">{money(task.payout ?? taskTotal(task))}</span>
        </div>
        <Progress value={done} total={total} color={STAGE_META[task.stage].bar} />
      </div>

      {worker && (
        <div className="mt-3 flex items-center gap-2 text-xs text-zinc-300">
          <Avatar user={worker} size={22} /> <span className="truncate">{worker.name}</span>
        </div>
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}
