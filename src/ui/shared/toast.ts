// Tiny toast store (behaviour modelled on Sonner from 21st.dev/shadcn; hand-built to avoid a dependency).
import { useSyncExternalStore } from 'react';

export interface Toast { id: number; text: string; tone: 'info' | 'error' }
let toasts: Toast[] = [];
let nextId = 1;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function toast(text: string, tone: Toast['tone'] = 'info', ms = 4000): void {
  const id = nextId++;
  toasts = [...toasts.filter((t) => t.text !== text), { id, text, tone }].slice(-3);
  emit();
  setTimeout(() => dismissToast(id), ms);
}
export function dismissToast(id: number): void {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}
export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => { subs.delete(f); }; },
    () => toasts,
    () => toasts,
  );
}
