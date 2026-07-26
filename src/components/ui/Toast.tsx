import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export function Toast() {
  const toast = useAppStore((state) => state.toast);
  const clearToast = useAppStore((state) => state.clearToast);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(clearToast, 3200); return () => window.clearTimeout(timer); }, [toast, clearToast]);
  return <AnimatePresence>{toast && <motion.div role="status" initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} className="fixed bottom-5 right-5 z-[120] flex max-w-sm items-start gap-3 rounded-2xl border border-[#ececec] bg-white p-4 shadow-2xl"><CheckCircle2 className="mt-0.5 text-green-500" size={20} /><div className="min-w-0 flex-1"><p className="font-bold">{toast.title}</p>{toast.message && <p className="mt-1 text-sm text-[#666]">{toast.message}</p>}</div><button onClick={clearToast} aria-label="Dismiss notification"><X size={17} /></button></motion.div>}</AnimatePresence>;
}
