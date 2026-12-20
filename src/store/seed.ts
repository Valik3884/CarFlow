import type { Payment, Shift, Task, User } from '../types';
import { TEMPLATES } from '../lib/templates';

export const ADMIN_ID = 'a1';
export const DEMO_WORKER_ID = 'w1';

export const USERS: User[] = [
  { id: ADMIN_ID, name: 'Andrzej Kowalski', role: 'admin', avatar: 'AK', color: '#f59e0b', specialty: 'Szef warsztatu' },
  { id: 'w1', name: 'Iwan Mistrz', role: 'worker', avatar: 'IM', color: '#3b82f6', specialty: 'Blacharz' },
  { id: 'w2', name: 'Piotr Nowak', role: 'worker', avatar: 'PN', color: '#10b981', specialty: 'Blacharz' },
  { id: 'w3', name: 'Tomasz Wiśniewski', role: 'worker', avatar: 'TW', color: '#8b5cf6', specialty: 'Lakiernik' },
  { id: 'w4', name: 'Kamil Lewandowski', role: 'worker', avatar: 'KL', color: '#ef4444', specialty: 'Mechanik-blacharz' },
  { id: 'w5', name: 'Marek Zieliński', role: 'worker', avatar: 'MZ', color: '#06b6d4', specialty: 'Lakiernik' },
];

const H = 3600_000;
const D = 24 * H;
const iso = (offsetDays: number) => {
  const d = new Date(Date.now() + offsetDays * D);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Etapy z szablonu; `by` — kto wykonał kolejne etapy (null = jeszcze nie) */
const cps = (tpl: number, by: (string | null)[] = [], at = Date.now()) =>
  TEMPLATES[tpl].checkpoints.map((c, i) => ({
    id: `c${tpl}-${i}-${Math.random().toString(36).slice(2, 6)}`,
    ...c,
    completed: !!by[i],
    doneBy: by[i] ?? null,
    doneAt: by[i] ? at - (by.length - i) * 2 * H : null,
  }));

const base = {
  submittedAt: null, completedAt: null, payout: null, returnNote: null, returnCount: 0, urgent: false,
  source: 'private' as const, insurer: '', claimNo: '', hold: null, clientPhone: '',
};

export function makeSeed(): { shifts: Record<string, Shift>; tasks: Task[]; payments: Payment[] } {
  const now = Date.now();
  const shifts: Record<string, Shift> = {
    w1: { workerId: 'w1', status: 'offline', startTime: null, endTime: now - 15 * H, requestedAt: null },
    w2: { workerId: 'w2', status: 'active', startTime: now - 2.6 * H, endTime: null, requestedAt: now - 2.7 * H },
    w3: { workerId: 'w3', status: 'pending', startTime: null, endTime: null, requestedAt: now - 6 * 60_000 },
    w4: { workerId: 'w4', status: 'offline', startTime: null, endTime: now - 20 * H, requestedAt: null },
    w5: { workerId: 'w5', status: 'active', startTime: now - 3.1 * H, endTime: null, requestedAt: now - 3.2 * H },
  };
  const log = (text: string, ago: number, who: string | null = ADMIN_ID) => ({ at: now - ago, who, text });

  const tasks: Task[] = [
    { ...base, id: 't1', carModel: 'Skoda Octavia III', plate: 'WA 4721K', clientName: 'Jan Kaczmarek', clientPhone: '601 234 567', stage: 'queue', assignedTo: null, checkpoints: cps(0), urgent: true, deadline: iso(1), createdAt: now - 5 * H,
      source: 'insurance', insurer: 'PZU', claimNo: 'PZU/2026/118842', orderValue: 3400, partsCost: 700, log: [log('Przyjęcie auta do warsztatu', 5 * H)] },
    { ...base, id: 't2', carModel: 'Toyota Corolla E21', plate: 'KR 7J204', clientName: 'Anna Wójcik', clientPhone: '512 908 331', stage: 'queue', assignedTo: null, checkpoints: cps(2), deadline: iso(2), createdAt: now - 4 * H,
      orderValue: 2100, partsCost: 420, log: [log('Przyjęcie auta do warsztatu', 4 * H)] },
    { ...base, id: 't3', carModel: 'BMW 320d F30', plate: 'PO 5H771', clientName: 'Flota Trans-Pol Sp. z o.o.', clientPhone: '61 842 10 20', stage: 'queue', assignedTo: null, checkpoints: cps(3), deadline: iso(4), createdAt: now - 2 * D,
      source: 'insurance', insurer: 'Warta', claimNo: 'WAR-55120931', orderValue: 4600, partsCost: 1250,
      hold: { reason: 'insurer', note: 'Kosztorys wysłany, czekamy na akceptację', since: now - 2 * D }, log: [log('Przyjęcie auta do warsztatu', 2 * D), log('Wstrzymano: czeka na ubezpieczyciela', 2 * D - H)] },
    { ...base, id: 't4', carModel: 'Volkswagen Golf VII', plate: 'WX 9182K', clientName: 'Katarzyna Mazur', clientPhone: '698 441 205', stage: 'assigned', assignedTo: 'w1', checkpoints: cps(1), deadline: iso(2), createdAt: now - 26 * H,
      orderValue: 3900, partsCost: 780, log: [log('Przyjęcie auta do warsztatu', 26 * H), log('Przydzielono: Iwan Mistrz', 20 * H)] },
    { ...base, id: 't5', carModel: 'Opel Astra K', plate: 'GD 3381F', clientName: 'Paweł Krawczyk', clientPhone: '505 777 120', stage: 'in_progress', assignedTo: 'w2', checkpoints: cps(0, ['w2', 'w2']), deadline: iso(1), createdAt: now - 30 * H,
      source: 'insurance', insurer: 'Ergo Hestia', claimNo: 'EH-2026-77014', orderValue: 3200, partsCost: 610, log: [log('Przyjęcie auta do warsztatu', 30 * H), log('Przydzielono: Piotr Nowak', 28 * H)] },
    { ...base, id: 't6', carModel: 'Kia Ceed', plate: 'WR 6620N', clientName: 'Magdalena Dąbrowska', clientPhone: '609 320 118', stage: 'review', assignedTo: 'w5', checkpoints: cps(4, ['w5', 'w5', 'w5']), deadline: iso(0), createdAt: now - 28 * H, submittedAt: now - 25 * 60_000,
      orderValue: 1400, partsCost: 180, log: [log('Przyjęcie auta do warsztatu', 28 * H), log('Przydzielono: Marek Zieliński', 26 * H), log('Oddano do sprawdzenia', 25 * 60_000, 'w5')] },
    { ...base, id: 't10', carModel: 'Peugeot 308 II', plate: 'EL 4410T', clientName: 'Grzegorz Pawlak', clientPhone: '724 118 902', stage: 'in_progress', assignedTo: 'w4', checkpoints: cps(1, ['w4', 'w4']), deadline: iso(-1), createdAt: now - 5 * D,
      source: 'insurance', insurer: 'Allianz', claimNo: 'ALZ/88231/26', orderValue: 3900, partsCost: 1320,
      hold: { reason: 'parts', note: 'Listwa drzwi i klamka — dostawa z hurtowni', since: now - 3 * D }, log: [log('Przyjęcie auta do warsztatu', 5 * D), log('Wstrzymano: czeka na części', 3 * D)] },
    // ukończone — część robili różni mistrzowie
    { ...base, id: 't7', carModel: 'Audi A4 B9', plate: 'SK 1290M', clientName: 'Robert Piotrowski', stage: 'completed', assignedTo: 'w1', checkpoints: cps(2, ['w1', 'w1', 'w1', 'w3', 'w1'], now - 1.1 * D), deadline: iso(-1), createdAt: now - 3 * D, submittedAt: now - 1.2 * D, completedAt: now - 1.1 * D, payout: 940,
      orderValue: 2300, partsCost: 470, log: [log('Zatwierdzono i rozliczono akord', 1.1 * D)] },
    { ...base, id: 't8', carModel: 'Ford Focus Mk4', plate: 'LU 8803C', clientName: 'Ewa Grabowska', stage: 'completed', assignedTo: 'w1', checkpoints: cps(0, ['w1', 'w1', 'w1', 'w5', 'w1'], now - 4 * D), deadline: iso(-3), createdAt: now - 6 * D, submittedAt: now - 4.2 * D, completedAt: now - 4 * D, payout: 1270,
      source: 'insurance', insurer: 'PZU', claimNo: 'PZU/2026/101377', orderValue: 2900, partsCost: 720, log: [log('Zatwierdzono i rozliczono akord', 4 * D)] },
    { ...base, id: 't9', carModel: 'Renault Mégane IV', plate: 'ZS 2271P', clientName: 'Tomasz Zając', stage: 'completed', assignedTo: 'w2', checkpoints: cps(1, ['w2', 'w2', 'w2', 'w3', 'w2'], now - 2.2 * D), deadline: iso(-2), createdAt: now - 5 * D, submittedAt: now - 2.3 * D, completedAt: now - 2.2 * D, payout: 1510,
      orderValue: 3900, partsCost: 860, log: [log('Zatwierdzono i rozliczono akord', 2.2 * D)] },
  ];

  const payments: Payment[] = [];
  for (const t of tasks.filter((x) => x.stage === 'completed')) {
    const by = new Map<string, { amount: number; titles: string[] }>();
    for (const c of t.checkpoints) {
      const e = by.get(c.doneBy!) ?? { amount: 0, titles: [] };
      e.amount += c.price; e.titles.push(c.title); by.set(c.doneBy!, e);
    }
    const settled = t.id === 't8';
    for (const [workerId, e] of by) {
      payments.push({ id: `p-${t.id}-${workerId}`, workerId, taskId: t.id, amount: e.amount, at: t.completedAt!, carModel: t.carModel, plate: t.plate, checkpoints: e.titles, settled, settledAt: settled ? now - 3 * D : null });
    }
  }
  return { shifts, tasks, payments };
}
