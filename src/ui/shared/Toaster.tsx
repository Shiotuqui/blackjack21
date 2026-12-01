// Toast stack — inspired by Sonner (21st.dev / shadcn). Glass skin per Iris; aria-live via role=status/alert.
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { dismissToast, useToasts } from './toast';
import { DUR, EASE_OUT } from '../../styles/motion';

export function Toaster() {
  const items = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <motion.div
            key={t.id}
            data-mi="MI-11"
            role={t.tone === 'error' ? 'alert' : 'status'}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DUR.base, ease: EASE_OUT }}
            className="glass-thick pointer-events-auto flex max-w-md items-center gap-3 !rounded-[20px] px-4 py-3 text-sm"
          >
            <span>{t.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => dismissToast(t.id)} className="grid size-8 place-items-center rounded-full hover:bg-white/10">
              <X className="size-4" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
