import type { HoldReason, OrderSource, Payment, Task, User } from '../types';

const moneyFmt = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 });
export const money = (n: number) => moneyFmt.format(n);

export const time = (ts: number) =>
  new Date(ts).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });

export const dateTime = (ts: number) =>
  new Date(ts).toLocaleString('pl-PL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

export const dayLabel = (iso: string) => {
  const d = new Date(iso + 'T12:00:00');
  const today = new Date();
  const diff = Math.round((d.setHours(0, 0, 0, 0) - new Date(today).setHours(0, 0, 0, 0)) / 86400000);
  if (diff === 0) return 'dziś';
  if (diff === 1) return 'jutro';
  if (diff === -1) return 'wczoraj';
  return new Date(iso + 'T12:00:00').toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' });
};

export const isOverdue = (iso: string) => new Date(iso + 'T23:59:59').getTime() < Date.now();

/** hh:mm:ss */
export const duration = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, '0')).join(':');
};

export const ago = (ts: number, now = Date.now()) => {
  const m = Math.floor((now - ts) / 60000);
  if (m < 1) return 'przed chwilą';
  if (m < 60) return `${m} min temu`;
  const h = Math.floor(m / 60);
  return `${h} h ${m % 60} min temu`;
};

export const taskTotal = (t: Task) => t.checkpoints.reduce((s, c) => s + c.price, 0);
export const taskDone = (t: Task) => t.checkpoints.filter((c) => c.completed).length;

export const plural = (n: number, one: string, few: string, many: string) => {
  if (n === 1) return one;
  const d = n % 10, dd = n % 100;
  return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many;
};

export const uid = () => Math.random().toString(36).slice(2, 10);

export const HOLD_LABEL: Record<HoldReason, string> = {
  parts: 'Czeka na części',
  insurer: 'Czeka na ubezpieczyciela',
  client: 'Czeka na klienta',
  other: 'Wstrzymane',
};
export const SOURCE_LABEL: Record<OrderSource, string> = { private: 'Klient prywatny', insurance: 'Ubezpieczenie', fleet: 'Flota' };

export const daysSince = (ts: number, now = Date.now()) => Math.max(0, Math.floor((now - ts) / 86400000));
export const daysLabel = (n: number) => (n === 0 ? 'od dziś' : `${n} ${plural(n, 'dzień', 'dni', 'dni')}`);

/** Robocizna akordowa (dla ukończonych — faktycznie wypłacona) */
export const laborCost = (t: Task) => t.payout ?? taskTotal(t);
export const margin = (t: Task) => t.orderValue - t.partsCost - laborCost(t);
export const marginPct = (t: Task) => (t.orderValue ? Math.round((margin(t) / t.orderValue) * 100) : 0);

/** Na co szef musi dziś zwrócić uwagę */
export type Attention = { task: Task; kind: 'overdue' | 'due' | 'hold' | 'return'; text: string };
export function attentionList(tasks: Task[], now = Date.now()): Attention[] {
  const out: Attention[] = [];
  for (const t of tasks) {
    if (t.stage === 'completed') continue;
    const left = t.checkpoints.length - taskDone(t);
    const end = new Date(t.deadline + 'T23:59:59').getTime();
    if (end < now) out.push({ task: t, kind: 'overdue', text: `Termin minął ${dayLabel(t.deadline)} · zostało ${left} etapów` });
    else if (end - now < 2 * 86400000 && left > 0 && t.stage !== 'review') out.push({ task: t, kind: 'due', text: `Odbiór ${dayLabel(t.deadline)} · zostało ${left} z ${t.checkpoints.length} etapów` });
    if (t.hold) out.push({ task: t, kind: 'hold', text: `${HOLD_LABEL[t.hold.reason]} · ${daysLabel(daysSince(t.hold.since, now))}${t.hold.note ? ` · ${t.hold.note}` : ''}` });
    if (t.returnCount > 0 && t.stage === 'in_progress') out.push({ task: t, kind: 'return', text: `Poprawka (${t.returnCount}×): ${t.returnNote ?? ''}` });
  }
  const rank = { overdue: 0, hold: 1, due: 2, return: 3 };
  // jedno auto = jeden wiersz: najważniejszy powód, reszta dopisana
  const byTask = new Map<string, Attention>();
  for (const a of out.sort((x, y) => rank[x.kind] - rank[y.kind])) {
    const e = byTask.get(a.task.id);
    if (e) e.text += ` · ${a.text}`; else byTask.set(a.task.id, { ...a });
  }
  return [...byTask.values()];
}

/** Gotowa wiadomość SMS do klienta o stanie naprawy */
export function clientMessage(t: Task) {
  const next = t.checkpoints.find((c) => !c.completed);
  const date = new Date(t.deadline + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
  const hello = `Dzień dobry, tu warsztat CarFlow. Samochód ${t.carModel} (${t.plate}):`;
  if (t.stage === 'completed') return `${hello} naprawa zakończona, auto jest gotowe do odbioru. Zapraszamy!`;
  if (t.hold?.reason === 'parts') return `${hello} czekamy na dostawę części. Poinformujemy, gdy tylko dotrą. Planowany odbiór: ${date}.`;
  if (t.hold?.reason === 'insurer') return `${hello} czekamy na akceptację kosztorysu przez ${t.insurer || 'ubezpieczyciela'}. Planowany odbiór: ${date}.`;
  if (t.hold?.reason === 'client') return `${hello} prosimy o kontakt w sprawie dalszej naprawy.`;
  if (t.stage === 'queue') return `${hello} auto jest w kolejce, zaczynamy wkrótce. Planowany odbiór: ${date}.`;
  if (t.stage === 'review') return `${hello} trwa końcowa kontrola jakości. Planowany odbiór: ${date}.`;
  return `${hello} naprawa w toku — ${taskDone(t)} z ${t.checkpoints.length} etapów gotowe${next ? `, teraz: ${next.title.toLowerCase()}` : ''}. Planowany odbiór: ${date}.`;
}

/** CSV dla księgowej (średnik, UTF-8 z BOM — otwiera się poprawnie w Excelu) */
export function paymentsCsv(payments: Payment[], users: User[]) {
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;
  const rows = [['Data', 'Pracownik', 'Samochód', 'Nr rej.', 'Etapy', 'Kwota (zł)', 'Status', 'Data wypłaty']];
  for (const p of [...payments].sort((a, b) => a.at - b.at)) {
    rows.push([new Date(p.at).toLocaleString('pl-PL'), name(p.workerId), p.carModel, p.plate, p.checkpoints.join(', '), String(p.amount), p.settled ? 'Wypłacone' : 'Do wypłaty', p.settledAt ? new Date(p.settledAt).toLocaleDateString('pl-PL') : '']);
  }
  return '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n');
}

export function download(name: string, content: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
