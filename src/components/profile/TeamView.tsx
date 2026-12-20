import { BadgeCheck, ChevronRight, Download, HandCoins, RotateCcw, Users } from 'lucide-react';
import { useState } from 'react';
import { download, money, paymentsCsv } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import { Avatar, Button, Card, CardHeader, ConfirmDialog, Modal, ShiftBadge } from '../ui';
import { WorkerProfile } from './WorkerProfile';

const COLS = 'lg:grid-cols-[1fr_180px_70px_90px_70px_110px_120px_130px]';

/** Zespół — salda, rozliczenie wypłat i eksport dla księgowej */
export function TeamView() {
  const users = useStore((s) => s.users);
  const shifts = useStore((s) => s.shifts);
  const tasks = useStore((s) => s.tasks);
  const payments = useStore((s) => s.payments);
  const settle = useStore((s) => s.settleWorker);
  const [open, setOpen] = useState<string | null>(null);
  const [settling, setSettling] = useState<string | null>(null);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const monthName = now.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  const workers = users.filter((u) => u.role === 'worker');
  const totalMonth = payments.filter((p) => p.at >= monthStart).reduce((s, p) => s + p.amount, 0);
  const totalDue = payments.filter((p) => !p.settled).reduce((s, p) => s + p.amount, 0);
  const settlingUser = users.find((u) => u.id === settling);
  const settlingDue = payments.filter((p) => p.workerId === settling && !p.settled).reduce((s, p) => s + p.amount, 0);

  const exportCsv = () => {
    const month = payments.filter((p) => p.at >= monthStart);
    download(`akord-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}.csv`, paymentsCsv(month, users));
    toast('Pobrano zestawienie CSV dla księgowej', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Zespół i wypłaty</h2>
          <p className="text-sm text-zinc-400">
            Akord za {monthName}: <b className="text-zinc-100">{money(totalMonth)}</b> · do wypłaty teraz: <b className="text-sky-300">{money(totalDue)}</b>
          </p>
        </div>
        <Button icon={<Download size={16} />} onClick={exportCsv}>Eksport CSV dla księgowej</Button>
      </div>

      <Card>
        <CardHeader icon={<Users size={18} />} title="Mistrzowie" sub="Kliknij, aby zobaczyć historię prac" />
        <div className={`hidden gap-3 border-b border-zinc-800 px-4 py-2 text-[11px] uppercase tracking-wider text-zinc-500 lg:grid ${COLS}`}>
          <span>Pracownik</span><span>Status</span><span>W pracy</span><span>Zaliczone</span><span>Poprawki</span><span>Ten miesiąc</span><span>Do wypłaty</span><span />
        </div>
        <div className="divide-y divide-zinc-800">
          {workers.map((u) => {
            const mine = payments.filter((p) => p.workerId === u.id);
            const inWork = tasks.filter((t) => t.assignedTo === u.id && ['assigned', 'in_progress', 'review'].includes(t.stage)).length;
            const returns = tasks.filter((t) => t.assignedTo === u.id).reduce((s, t) => s + t.returnCount, 0);
            const month = mine.filter((p) => p.at >= monthStart).reduce((s, p) => s + p.amount, 0);
            const due = mine.filter((p) => !p.settled).reduce((s, p) => s + p.amount, 0);
            const jobs = new Set(mine.map((p) => p.taskId)).size;
            return (
              <div key={u.id} onClick={() => setOpen(u.id)} className={`grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-800/50 ${COLS}`}>
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar user={u} size={38} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-zinc-100">{u.name}</span>
                    <span className="block text-xs text-zinc-500">{u.specialty}</span>
                  </span>
                </span>
                <span className="justify-self-end lg:justify-self-start"><ShiftBadge status={shifts[u.id]?.status ?? 'offline'} /></span>
                <span className="hidden text-sm text-zinc-300 lg:block">{inWork}</span>
                <span className="hidden text-sm text-zinc-300 lg:block">{jobs}</span>
                <span className={`hidden text-sm lg:flex lg:items-center lg:gap-1 ${returns ? 'text-amber-300' : 'text-zinc-500'}`}>{returns > 0 && <RotateCcw size={12} />}{returns}</span>
                <span className="hidden font-mono text-sm text-zinc-200 lg:block">{money(month)}</span>
                <span className="col-span-2 flex items-center justify-between gap-2 lg:col-span-1 lg:block">
                  <span className="text-xs text-zinc-400 lg:hidden">W pracy: {inWork} · zlecenia: {jobs} · miesiąc: {money(month)}</span>
                  <span className={`font-mono text-sm font-bold ${due ? 'text-sky-300' : 'text-zinc-600'}`}>{money(due)}</span>
                </span>
                <span className="col-span-2 flex justify-end gap-1 lg:col-span-1" onClick={(e) => e.stopPropagation()}>
                  {due > 0 ? (
                    <Button size="sm" variant="info" icon={<HandCoins size={14} />} onClick={() => setSettling(u.id)}>Rozlicz</Button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-emerald-400"><BadgeCheck size={14} /> rozliczony</span>
                  )}
                  <ChevronRight size={18} className="hidden self-center text-zinc-600 lg:block" />
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal open={!!open} onClose={() => setOpen(null)} title="Profil pracownika" wide>
        {open && <WorkerProfile workerId={open} />}
      </Modal>
      <ConfirmDialog
        open={!!settling}
        title="Rozliczyć wypłatę?"
        icon={<HandCoins size={18} />}
        variant="info"
        confirmLabel={`Wypłacono ${money(settlingDue)}`}
        message={<>Potwierdzasz, że <b className="text-zinc-100">{settlingUser?.name}</b> otrzymał <b className="text-sky-300">{money(settlingDue)}</b> za zatwierdzone prace. Kwoty zostaną oznaczone jako wypłacone u Ciebie i w profilu pracownika.</>}
        onConfirm={() => { if (settling) { const sum = settle(settling); toast(`Rozliczono ${settlingUser?.name}: ${money(sum)}`, 'money'); } }}
        onCancel={() => setSettling(null)}
      />
    </div>
  );
}
