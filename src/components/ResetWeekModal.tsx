import { RotateCcw, X } from 'lucide-react';

interface ResetWeekModalProps {
  isOpen: boolean;
  weekLabel: string;
  completedCount: number;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetWeekModal({
  isOpen,
  weekLabel,
  completedCount,
  onClose,
  onConfirm,
}: ResetWeekModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-week-title"
    >
      <div className="glass-modal w-full max-w-md rounded-t-3xl p-6 sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="reset-week-title" className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Is hafte ki ticks refresh karein?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <span className="font-medium text-slate-900 dark:text-white">{weekLabel}</span> ki sabhi{' '}
          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{completedCount}</span> blue ticks clear ho jayengi. Aapki exercises safe rahengi.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="glass-surface glass-surface-hover min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="glass-blue inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white hover:brightness-110 transition-all cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Refresh Week
          </button>
        </div>
      </div>
    </div>
  );
}
