import { Plus, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { SOURCE_LABEL, money } from '../../lib/format';
import { INSURERS, TEMPLATES } from '../../lib/templates';
import { useStore } from '../../store/useStore';
import { toast } from '../../store/useToasts';
import type { OrderSource } from '../../types';
import { Button, Modal, cx } from '../ui';

const inDays = (n: number) => {
  const d = new Date(Date.now() + n * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const input = 'h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-amber-400';

/** Przyjęcie auta: nowe zlecenie trafia do kolejki konwejera */
export function NewOrderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createTask = useStore((s) => s.createTask);
  const [carModel, setCar] = useState('');
  const [plate, setPlate] = useState('');
  const [client, setClient] = useState('');
  const [phone, setPhone] = useState('');
  const [deadline, setDeadline] = useState(inDays(2));
  const [urgent, setUrgent] = useState(false);
  const [source, setSource] = useState<OrderSource>('private');
  const [insurer, setInsurer] = useState(INSURERS[0]);
  const [claimNo, setClaimNo] = useState('');
  const [orderValue, setOrderValue] = useState(TEMPLATES[0].orderValue);
  const [partsCost, setPartsCost] = useState(TEMPLATES[0].partsCost);
  const [cps, setCps] = useState(TEMPLATES[0].checkpoints.map((c) => ({ ...c })));

  const labor = cps.reduce((s, c) => s + (Number(c.price) || 0), 0);
  const profit = orderValue - partsCost - labor;
  const valid = carModel.trim() && plate.trim() && client.trim() && cps.length > 0 && cps.every((c) => c.title.trim() && c.price > 0) && orderValue > 0;

  const loadTemplate = (i: number) => {
    const t = TEMPLATES[i]; if (!t) return;
    setCps(t.checkpoints.map((c) => ({ ...c }))); setOrderValue(t.orderValue); setPartsCost(t.partsCost);
  };
  const reset = () => {
    setCar(''); setPlate(''); setClient(''); setPhone(''); setUrgent(false); setDeadline(inDays(2)); setSource('private'); setClaimNo('');
    loadTemplate(0);
  };
  const submit = () => {
    if (!valid) return;
    createTask({ carModel, plate, clientName: client, clientPhone: phone, deadline, urgent, source, insurer, claimNo, orderValue, partsCost, checkpoints: cps });
    toast(`Nowe zlecenie w kolejce: ${carModel}`);
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Przyjęcie auta — nowe zlecenie" wide
      footer={<>
        <Button variant="ghost" onClick={onClose}>Anuluj</Button>
        <Button variant="primary" disabled={!valid} icon={<Plus size={16} />} onClick={submit}>Dodaj do kolejki</Button>
      </>}>
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Samochód"><input className={input} value={carModel} onChange={(e) => setCar(e.target.value)} placeholder="np. Skoda Fabia III" /></Field>
          <Field label="Nr rejestracyjny"><input className={input + ' font-mono uppercase'} value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="WA 12345" /></Field>
          <Field label="Klient"><input className={input} value={client} onChange={(e) => setClient(e.target.value)} placeholder="Imię i nazwisko / firma" /></Field>
          <Field label="Telefon klienta"><input type="tel" className={input} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="600 000 000" /></Field>
          <Field label="Termin odbioru"><input type="date" className={input} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
          <label className="flex cursor-pointer items-end gap-2 pb-3 text-sm text-zinc-300">
            <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="h-4 w-4 accent-red-500" /> Pilne zlecenie
          </label>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Kto płaci</p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(SOURCE_LABEL) as OrderSource[]).map((s) => (
              <button key={s} onClick={() => setSource(s)} className={cx('rounded-lg px-3 py-2 text-sm font-semibold ring-1', source === s ? 'bg-amber-400 text-zinc-950 ring-amber-400' : 'text-zinc-300 ring-zinc-700 hover:bg-zinc-800')}>{SOURCE_LABEL[s]}</button>
            ))}
          </div>
          {source === 'insurance' && (
            <div className="grid animate-fade-up gap-3 sm:grid-cols-2">
              <Field label="Ubezpieczyciel">
                <select className={input} value={insurer} onChange={(e) => setInsurer(e.target.value)}>{INSURERS.map((i) => <option key={i}>{i}</option>)}</select>
              </Field>
              <Field label="Nr szkody"><input className={input + ' font-mono'} value={claimNo} onChange={(e) => setClaimNo(e.target.value)} placeholder="np. PZU/2026/123456" /></Field>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Etapy i stawki akordowe</p>
            <select className="h-9 rounded-lg border border-zinc-700 bg-zinc-950 px-2 text-sm text-zinc-200" defaultValue=""
              onChange={(e) => { loadTemplate(Number(e.target.value)); e.target.value = ''; }}>
              <option value="" disabled>Wczytaj szablon naprawy…</option>
              {TEMPLATES.map((t, i) => <option key={t.name} value={i}>{t.name}</option>)}
            </select>
          </div>
          {cps.map((c, i) => (
            <div key={i} className="flex animate-fade-up gap-2">
              <input className={input} value={c.title} onChange={(e) => setCps(cps.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Nazwa etapu" />
              <Money value={c.price} onChange={(v) => setCps(cps.map((x, j) => (j === i ? { ...x, price: v } : x)))} />
              <button onClick={() => setCps(cps.filter((_, j) => j !== i))} className="rounded-xl px-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-300" aria-label="Usuń etap"><Trash2 size={16} /></button>
            </div>
          ))}
          <Button size="sm" variant="ghost" icon={<Plus size={14} />} onClick={() => setCps([...cps, { title: '', price: 100 }])}>Dodaj etap</Button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Kalkulacja (netto)</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Wartość zlecenia"><Money value={orderValue} onChange={setOrderValue} wide /></Field>
            <Field label="Części i materiały"><Money value={partsCost} onChange={setPartsCost} wide /></Field>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-zinc-950/60 p-3 text-center ring-1 ring-zinc-800">
            <div><p className="text-[10px] uppercase tracking-wider text-zinc-500">Akord</p><p className="font-bold text-zinc-200">{money(labor)}</p></div>
            <div><p className="text-[10px] uppercase tracking-wider text-zinc-500">Marża</p><p className={cx('font-bold', profit >= 0 ? 'text-emerald-300' : 'text-red-300')}>{money(profit)}</p></div>
            <div><p className="text-[10px] uppercase tracking-wider text-zinc-500">Marża %</p><p className={cx('font-bold', profit >= 0 ? 'text-emerald-300' : 'text-red-300')}>{orderValue ? Math.round((profit / orderValue) * 100) : 0}%</p></div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function Money({ value, onChange, wide }: { value: number; onChange: (v: number) => void; wide?: boolean }) {
  return (
    <div className={cx('relative shrink-0', wide ? 'w-full' : 'w-32')}>
      <input type="number" min={0} step={10} className={input + ' pr-8 text-right font-mono'} value={value || ''} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">zł</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">{label}</span>
      {children}
    </label>
  );
}
