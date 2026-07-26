import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

interface DialogProps { open: boolean; onClose: () => void; title: string; children: ReactNode; }

export function Dialog({ open, onClose, title, children }: DialogProps) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-black/45 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="w-full max-w-lg rounded-[28px] bg-white p-6 shadow-2xl" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: .98 }}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 id="dialog-title" className="font-display text-2xl font-bold">{title}</h2>
              <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body,
  );
}
