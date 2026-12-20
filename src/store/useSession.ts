import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Role } from '../types';
import { DEMO_WORKER_ID } from './seed';

/** Rola w danej karcie przeglądarki (sessionStorage), żeby w jednej karcie był Szef, a w drugiej Blacharz */
interface Session {
  role: Role;
  workerId: string;
  setRole: (r: Role) => void;
  setWorker: (id: string) => void;
}

export const useSession = create<Session>()(
  persist(
    (set) => ({
      role: 'admin',
      workerId: DEMO_WORKER_ID,
      setRole: (role) => set({ role }),
      setWorker: (workerId) => set({ workerId }),
    }),
    { name: 'carflow-session', storage: createJSONStorage(() => sessionStorage) },
  ),
);
