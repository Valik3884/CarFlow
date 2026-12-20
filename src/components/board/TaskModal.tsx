import { BadgeCheck, CheckCircle2, Circle, Copy, History, MessageSquareText, PauseCircle, Phone, PlayCircle, RotateCcw, ShieldCheck, TrendingUp, Wallet } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { HOLD_LABEL, SOURCE_LABEL, clientMessage, dateTime, dayLabel, daysLabel, daysSince, laborCost, margin, marginPct, money, taskDone, taskTotal } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import type { HoldReason } from '../../types';
import { AssignControl } from './AssignControl';
import { Avatar, Button, ConfirmDialog, Modal, Plate, Progress, STAGE_META, StageBadge, cx } from '../ui';

const REASONS: HoldReason[] = ['parts', 'insurer', 'client', 'other'];

/** Karta zlecenia. Dla szefa: przydzielanie/przekazanie, wstrzymanie, finanse, SMS do klienta, sprawdzenie i zatwierdzenie */
export function TaskModal({ taskId, onClose, admin }: { taskId: string | null; onClose: () => void; admin: boolean }) {
  const task = useStore((s) => s.tasks.find((t) => t.id === taskId));
  const users = useStore((s) => s.users);
  const approve = useStore((s) => s.approveTask);
  const returnTask = useStore((s) => s.returnTask);
  const setHold = useStore((s) => s.setHold);
  const clearHold = useStore((s) => s.clearHold);
  const [returning, setReturning] = useState(false);
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [holdForm, setHoldForm] = useState(false);
  const [holdReason, setHoldReason] = useState<HoldReason>('parts');
  const [holdNote, setHoldNote] = useState('');

  if (!task) return null;
  const name = (id: string | null) => users.find((u) => u.id === id);
  const worker = name(task.assignedTo);
  const total = taskTotal(task);
  const done = taskDone(task);
  const canReview = admin && task.stage === 'review';
  const open = task.stage !== 'completed';
  const close = () => { setReturning(false); setNote(''); setHoldForm(false); setHoldNote(''); onClose(); };

  // podział akordu między wykonawców
  const split = new Map<string, number>();
  task.checkpoints.forEach((c) => { const w = c.doneBy ?? (task.stage === 'review' ? task.assignedTo : null); if (w) split.set(w, (split.get(w) ?? 0) + c.price); });

  const sms = clientMessage(task);
  const m = margin(task);

  const footer = canReview ? (
    returning ? (
      <>
        <Button variant="ghost" onClick={() => setReturning(false)}>Wróć</Button>
        <Button variant="danger" icon={<RotateCcw size={16} />} onClick={() => { returnTask(task.id, note); toast(`Zwrócono do poprawki: ${task.carModel}`, 'warning'); close(); }}>
          Wyślij do poprawki
        </Button>
      </>
    ) : (
      <>
        <Button variant="outline" size="lg" className="border-red-500/40 text-red-300 hover:bg-red-500/10" icon={<RotateCcw size={18} />} onClick={() => setReturning(true)}>
          Zwróć do poprawki
        </Button>
        <Button variant="success" size="lg" icon={<BadgeCheck size={18} />} onClick={() => setConfirm(true)}>
          Zatwierdź wykonanie
        </Button>
      </>
    )
  ) : undefined;

  return (
    <>
      <Modal open={!!taskId} onClose={close} title={canReview ? 'Sprawdzenie pracy' : 'Zlecenie naprawy'} footer={footer} wide>
        <div className="space-y-5">
          {/* nagłówek */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xl font-black text-zinc-50">{task.carModel}</p>
              <p className="text-sm text-zinc-400">{task.clientName}</p>
              {task.clientPhone && <a href={`tel:${task.clientPhone.replace(/\s/g, '')}`} className="mt-0.5 inline-flex items-center gap-1 text-sm text-sky-300 hover:underline"><Phone size={13} /> {task.clientPhone}</a>}
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <Plate>{task.plate}</Plate>
              <StageBadge stage={task.stage} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            <Info label="Mistrz" value={worker ? <span className="flex items-center gap-1.5"><Avatar user={worker} size={20} />{worker.name}</span> : '—'} />
            <Info label="Termin odbioru" value={dayLabel(task.deadline)} />
            <Info label="W warsztacie" value={daysLabel(daysSince(task.createdAt))} />
            <Info label="Zlecenie" value={task.source === 'insurance'
              ? <span className="flex items-center gap-1 text-cyan-300"><ShieldCheck size={14} />{task.insurer}</span>
              : SOURCE_LABEL[task.source]} />
          </div>
          {task.source === 'insurance' && task.claimNo && <p className="-mt-3 text-xs text-zinc-500">Nr szkody: <span className="font-mono text-zinc-300">{task.claimNo}</span></p>}

          {/* wstrzymanie */}
          {task.hold && open && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-orange-500/50 bg-orange-500/10 p-3">
              <PauseCircle size={22} className="shrink-0 text-orange-400" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-orange-200">{HOLD_LABEL[task.hold.reason]} · {daysLabel(daysSince(task.hold.since))}</p>
                {task.hold.note && <p className="text-sm text-orange-100/70">{task.hold.note}</p>}
              </div>
              {admin && <Button size="sm" variant="success" icon={<PlayCircle size={15} />} onClick={() => { clearHold(task.id); toast('Praca wznowiona'); }}>Wznów</Button>}
            </div>
          )}
          {admin && open && !task.hold && !holdForm && task.stage !== 'review' && (
            <button onClick={() => setHoldForm(true)} className="-mt-2 inline-flex items-center gap-1.5 text-sm text-orange-300 hover:underline"><PauseCircle size={15} /> Wstrzymaj (części, ubezpieczyciel, klient)</button>
          )}
          {holdForm && (
            <div className="animate-fade-up space-y-2 rounded-xl border border-orange-500/40 bg-orange-500/5 p-3">
              <div className="flex flex-wrap gap-1.5">
                {REASONS.map((r) => (
                  <button key={r} onClick={() => setHoldReason(r)} className={cx('rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1', holdReason === r ? 'bg-orange-500 text-white ring-orange-500' : 'text-zinc-300 ring-zinc-700 hover:bg-zinc-800')}>{HOLD_LABEL[r]}</button>
                ))}
              </div>
              <input value={holdNote} onChange={(e) => setHoldNote(e.target.value)} placeholder="np. Reflektor — dostawa w czwartek" className="h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm outline-none focus:border-orange-400" />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setHoldForm(false)}>Anuluj</Button>
                <Button size="sm" className="bg-orange-500 text-white hover:bg-orange-400" icon={<PauseCircle size={14} />} onClick={() => { setHold(task.id, holdReason, holdNote); setHoldForm(false); setHoldNote(''); toast(`Wstrzymano: ${HOLD_LABEL[holdReason]}`, 'warning'); }}>Wstrzymaj</Button>
              </div>
            </div>
          )}

          {task.returnNote && open && (
            <p className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-200"><b>Uwaga szefa:</b> {task.returnNote}</p>
          )}

          {/* etapy */}
          <div className="rounded-xl border border-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2 text-xs uppercase tracking-wider text-zinc-500">
              <span>Etapy pracy · {done}/{task.checkpoints.length}</span><span>Wykonał · stawka</span>
            </div>
            {task.checkpoints.map((c) => (
              <div key={c.id} className="flex items-center gap-3 border-b border-zinc-800/60 px-3 py-2.5 last:border-0">
                {c.completed ? <CheckCircle2 size={20} className="shrink-0 text-emerald-400" /> : <Circle size={20} className="shrink-0 text-zinc-600" />}
                <span className={cx('flex-1 text-sm', c.completed ? 'text-zinc-100' : 'text-zinc-500')}>{c.title}</span>
                {c.doneBy && <span title={name(c.doneBy)?.name} className="flex items-center gap-1.5 text-xs text-zinc-400"><Avatar user={name(c.doneBy)} size={20} /><span className="hidden sm:inline">{name(c.doneBy)?.name.split(' ')[0]}</span></span>}
                <span className="w-20 text-right font-mono text-sm text-zinc-300">{money(c.price)}</span>
              </div>
            ))}
            <div className="space-y-2 px-3 py-3">
              <Progress value={done} total={task.checkpoints.length} color={STAGE_META[task.stage].bar} />
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-400">{task.stage === 'completed' ? 'Wypłacony akord' : 'Akord za zlecenie'}</span>
                <span className="text-lg font-black text-emerald-300">{money(task.payout ?? total)}</span>
              </div>
              {split.size > 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {[...split].map(([w, amt]) => (
                    <span key={w} className="flex items-center gap-1.5 rounded-lg bg-zinc-800 px-2 py-1 text-xs text-zinc-300"><Avatar user={name(w)} size={18} />{name(w)?.name} · <b className="text-emerald-300">{money(amt)}</b></span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* finanse — tylko szef */}
          {admin && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Info label="Wartość netto" value={money(task.orderValue)} />
              <Info label="Części i materiały" value={<span className="text-zinc-300">− {money(task.partsCost)}</span>} />
              <Info label="Akord" value={<span className="text-zinc-300">− {money(laborCost(task))}</span>} />
              <Info label="Marża warsztatu" value={<span className={cx('flex items-center gap-1', m >= 0 ? 'text-emerald-300' : 'text-red-300')}><TrendingUp size={14} />{money(m)} <span className="text-xs text-zinc-500">{marginPct(task)}%</span></span>} />
            </div>
          )}

          {admin && task.stage === 'queue' && (
            <Section title="Przydziel zlecenie"><AssignControl taskId={task.id} /></Section>
          )}
          {admin && (task.stage === 'assigned' || task.stage === 'in_progress') && (
            <Section title="Przekaż auto innemu mistrzowi (np. do lakiernika)">
              <AssignControl taskId={task.id} exclude={task.assignedTo} label="Przekaż" />
              <p className="mt-1.5 text-xs text-zinc-500">Wykonane etapy zostają przypisane do tego, kto je zrobił — każdy dostanie swoje pieniądze.</p>
            </Section>
          )}

          {admin && (
            <Section title="Wiadomość dla klienta">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-sm leading-relaxed text-zinc-300">{sms}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" icon={<Copy size={14} />} onClick={() => { void navigator.clipboard?.writeText(sms); toast('Skopiowano treść wiadomości', 'info'); }}>Kopiuj</Button>
                {task.clientPhone && <a href={`sms:${task.clientPhone.replace(/\s/g, '')}?body=${encodeURIComponent(sms)}`} className="inline-flex h-8 items-center gap-2 rounded-xl bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-500"><MessageSquareText size={14} /> Wyślij SMS</a>}
              </div>
            </Section>
          )}

          {returning && (
            <div className="animate-fade-up space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Co trzeba poprawić?</label>
              <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="np. Zacieki na lakierze przy lewym nadkolu"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 outline-none focus:border-amber-400" />
            </div>
          )}

          {admin && task.log.length > 0 && (
            <Section title={<span className="flex items-center gap-1.5"><History size={13} /> Historia zlecenia</span>}>
              <ol className="space-y-1.5 border-l border-zinc-800 pl-3">
                {[...task.log].reverse().map((l, i) => (
                  <li key={i} className="text-xs text-zinc-400">
                    <span className="font-mono text-zinc-500">{dateTime(l.at)}</span> · <span className="text-zinc-300">{name(l.who)?.name ?? 'System'}</span> — {l.text}
                  </li>
                ))}
              </ol>
            </Section>
          )}
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm}
        title="Zatwierdzić wykonanie?"
        icon={<Wallet size={18} />}
        confirmLabel={`Zatwierdź · ${money(total)}`}
        message={<>
          Zlecenie <b className="text-zinc-100">{task.carModel}</b> zostanie zamknięte. Akord trafi na konta:
          <span className="mt-2 block space-y-1">
            {[...split].map(([w, amt]) => <span key={w} className="flex justify-between"><span>{name(w)?.name}</span><b className="text-emerald-300">{money(amt)}</b></span>)}
          </span>
        </>}
        onConfirm={() => { approve(task.id); toast(`Zatwierdzono · akord ${money(total)}`, 'money'); close(); }}
        onCancel={() => setConfirm(false)}
      />
    </>
  );
}

function Info({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl bg-zinc-950/60 px-3 py-2 ring-1 ring-zinc-800">
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">{label}</p>
      <div className="mt-0.5 truncate font-semibold text-zinc-200">{value}</div>
    </div>
  );
}

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">{title}</p>
      {children}
    </div>
  );
}
