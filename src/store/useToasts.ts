import { create } from 'zustand';
import { uid } from '../lib/format';

export type ToastTone = 'success' | 'info' | 'warning' | 'money';
export interface Toast { id: string; text: string; tone: ToastTone }

interface Toasts {
  toasts: Toast[];
  push: (text: string, tone?: ToastTone) => void;
  dismiss: (id: string) => void;
}

export const useToasts = create<Toasts>()((set, get) => ({
  toasts: [],
  push: (text, tone = 'success') => {
    const id = uid();
    set((s) => ({ toasts: [...s.toasts, { id, text, tone }].slice(-4) }));
    setTimeout(() => get().dismiss(id), 3500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string, tone?: ToastTone) => useToasts.getState().push(text, tone);
