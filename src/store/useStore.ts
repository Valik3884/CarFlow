import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { HoldReason, NewTaskInput, Payment, Shift, Task, User } from '../types';
import { HOLD_LABEL, uid } from '../lib/format';
import { ADMIN_ID, USERS, makeSeed } from './seed';

export const STORE_KEY = 'carflow-store';

interface State {
  users: User[];
  shifts: Record<string, Shift>;
  tasks: Task[];
  payments: Payment[];

  // Zmiany
  requestShift: (workerId: string) => void;
  cancelShiftRequest: (workerId: string) => void;
  approveShift: (workerId: string) => void;
  rejectShift: (workerId: string) => void;
  endShift: (workerId: string) => void;

  // Konwejer
  createTask: (input: NewTaskInput) => void;
  /** Przydzielenie z kolejki lub przekazanie auta innemu mistrzowi */
  assignTask: (taskId: string, workerId: string) => void;
  startTask: (taskId: string, workerId: string) => void;
  toggleCheckpoint: (taskId: string, checkpointId: string, workerId: string) => void;
  submitTask: (taskId: string, workerId: string) => void;
  approveTask: (taskId: string) => void;
  returnTask: (taskId: string, note: string) => void;
  setHold: (taskId: string, reason: HoldReason, note: string) => void;
  clearHold: (taskId: string) => void;

  // Rozliczenia
  settleWorker: (workerId: string) => number;

  resetDemo: () => void;
}

const nameOf = (users: User[], id: string | null) => users.find((u) => u.id === id)?.name ?? '—';

export const useStore = create<State>()(
  persist(
    (set, get) => {
      /** Zmiana jednego zlecenia + wpis do dziennika */
      const patch = (id: string, fn: (t: Task) => Task | null, text?: string | ((t: Task) => string), who: string | null = ADMIN_ID) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            const n = fn(t);
            if (!n) return t;
            const msg = typeof text === 'function' ? text(t) : text;
            return msg ? { ...n, log: [...n.log, { at: Date.now(), who, text: msg }] } : n;
          }),
        }));
      const setShift = (workerId: string, p: Partial<Shift>) =>
        set((s) => ({ shifts: { ...s.shifts, [workerId]: { ...s.shifts[workerId], ...p } } }));

      return {
        users: USERS,
        ...makeSeed(),

        requestShift: (w) => setShift(w, { status: 'pending', requestedAt: Date.now(), rejected: false }),
        cancelShiftRequest: (w) => setShift(w, { status: 'offline', requestedAt: null }),
        approveShift: (w) => setShift(w, { status: 'active', startTime: Date.now(), endTime: null, rejected: false }),
        rejectShift: (w) => setShift(w, { status: 'offline', requestedAt: null, rejected: true }),
        endShift: (w) => setShift(w, { status: 'offline', endTime: Date.now() }),

        createTask: (input) =>
          set((s) => ({
            tasks: [
              {
                id: uid(),
                carModel: input.carModel.trim(),
                plate: input.plate.trim().toUpperCase(),
                clientName: input.clientName.trim(),
                clientPhone: input.clientPhone.trim(),
                stage: 'queue',
                assignedTo: null,
                checkpoints: input.checkpoints.map((c) => ({ id: uid(), title: c.title.trim(), price: c.price, completed: false, doneBy: null, doneAt: null })),
                urgent: input.urgent,
                deadline: input.deadline,
                createdAt: Date.now(),
                submittedAt: null,
                completedAt: null,
                payout: null,
                returnNote: null,
                returnCount: 0,
                source: input.source,
                insurer: input.source === 'insurance' ? input.insurer : '',
                claimNo: input.source === 'insurance' ? input.claimNo.trim() : '',
                orderValue: input.orderValue,
                partsCost: input.partsCost,
                hold: null,
                log: [{ at: Date.now(), who: ADMIN_ID, text: 'Przyjęcie auta do warsztatu' }],
              },
              ...s.tasks,
            ],
          })),

        assignTask: (taskId, workerId) => {
          const users = get().users;
          patch(taskId, (t) => ({ ...t, assignedTo: workerId, stage: t.stage === 'queue' ? 'assigned' : t.stage }),
            (t) => (t.assignedTo ? `Przekazano: ${nameOf(users, t.assignedTo)} → ${nameOf(users, workerId)}` : `Przydzielono: ${nameOf(users, workerId)}`));
        },

        startTask: (taskId, workerId) =>
          patch(taskId, (t) => (t.stage === 'assigned' ? { ...t, stage: 'in_progress' } : null), 'Rozpoczęcie pracy', workerId),

        toggleCheckpoint: (taskId, cpId, workerId) =>
          patch(taskId, (t) => {
            if (t.stage !== 'assigned' && t.stage !== 'in_progress') return null;
            const c = t.checkpoints.find((x) => x.id === cpId);
            // cudzego etapu nie można odznaczyć — to jego pieniądze
            if (!c || (c.completed && c.doneBy && c.doneBy !== workerId)) return null;
            return {
              ...t,
              stage: 'in_progress',
              checkpoints: t.checkpoints.map((x) => (x.id === cpId
                ? { ...x, completed: !x.completed, doneBy: x.completed ? null : workerId, doneAt: x.completed ? null : Date.now() }
                : x)),
            };
          }, (t) => {
            const c = t.checkpoints.find((x) => x.id === cpId)!;
            return c.completed ? `Cofnięto etap: ${c.title}` : `Etap wykonany: ${c.title}`;
          }, workerId),

        submitTask: (taskId, workerId) =>
          patch(taskId, (t) => (t.checkpoints.every((c) => c.completed) ? { ...t, stage: 'review', submittedAt: Date.now() } : null), 'Oddano do sprawdzenia', workerId),

        approveTask: (taskId) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || t.stage !== 'review') return;
          const at = Date.now();
          // akord dzielony między wykonawców poszczególnych etapów
          const by = new Map<string, { amount: number; titles: string[] }>();
          for (const c of t.checkpoints) {
            const w = c.doneBy ?? t.assignedTo;
            if (!w) continue;
            const e = by.get(w) ?? { amount: 0, titles: [] };
            e.amount += c.price; e.titles.push(c.title); by.set(w, e);
          }
          const newPayments: Payment[] = [...by].map(([workerId, e]) => ({
            id: uid(), workerId, taskId, amount: e.amount, at, carModel: t.carModel, plate: t.plate, checkpoints: e.titles, settled: false, settledAt: null,
          }));
          const total = newPayments.reduce((s, p) => s + p.amount, 0);
          const users = get().users;
          patch(taskId, (x) => ({ ...x, stage: 'completed', completedAt: at, payout: total, returnNote: null, hold: null }),
            `Zatwierdzono. Akord: ${newPayments.map((p) => `${nameOf(users, p.workerId)} ${p.amount} zł`).join(', ')}`);
          set((s) => ({ payments: [...newPayments, ...s.payments] }));
        },

        returnTask: (taskId, note) => {
          const text = note.trim() || 'Szef zwrócił zadanie do poprawki.';
          patch(taskId, (t) => ({ ...t, stage: 'in_progress', submittedAt: null, returnNote: text, returnCount: t.returnCount + 1 }), `Zwrot do poprawki: ${text}`);
        },

        setHold: (taskId, reason, note) =>
          patch(taskId, (t) => ({ ...t, hold: { reason, note: note.trim(), since: Date.now() } }), `Wstrzymano: ${HOLD_LABEL[reason].toLowerCase()}${note.trim() ? ` (${note.trim()})` : ''}`),

        clearHold: (taskId) => patch(taskId, (t) => (t.hold ? { ...t, hold: null } : null), 'Wznowiono pracę'),

        settleWorker: (workerId) => {
          const at = Date.now();
          const due = get().payments.filter((p) => p.workerId === workerId && !p.settled);
          set((s) => ({ payments: s.payments.map((p) => (p.workerId === workerId && !p.settled ? { ...p, settled: true, settledAt: at } : p)) }));
          return due.reduce((s, p) => s + p.amount, 0);
        },

        resetDemo: () => set({ users: USERS, ...makeSeed() }),
      };
    },
    {
      name: STORE_KEY,
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ users: s.users, shifts: s.shifts, tasks: s.tasks, payments: s.payments }),
      // zmiana modelu danych — wracamy do świeżych danych demo
      migrate: () => ({ users: USERS, ...makeSeed() }) as never,
    },
  ),
);

// Synchronizacja „na żywo” między kartami (np. Szef i Blacharz otwarci obok siebie)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORE_KEY) void useStore.persist.rehydrate();
  });
}
