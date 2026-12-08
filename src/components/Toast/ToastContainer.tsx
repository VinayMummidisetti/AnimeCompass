import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useAnime } from '../../context/AnimeContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useAnime();

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.tone === 'success'
              ? CheckCircle2
              : toast.tone === 'error' || toast.tone === 'warning'
                ? AlertCircle
                : Info;

          const accent =
            toast.tone === 'success'
              ? 'border-emerald-500/40 text-emerald-400'
              : toast.tone === 'error'
                ? 'border-rose-500/40 text-rose-400'
                : toast.tone === 'warning'
                  ? 'border-amber-500/40 text-amber-400'
                  : 'border-violet-500/40 text-violet-400';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto glass-panel rounded-xl p-3.5 shadow-2xl border ${accent} flex items-start gap-3`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
