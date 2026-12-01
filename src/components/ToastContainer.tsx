import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 ml-auto flex max-w-sm flex-col gap-2 pointer-events-none md:inset-x-auto md:right-5 md:bottom-5 md:w-full">
      {(['polite', 'assertive'] as const).map(priority => (
        <div key={priority} className="sr-only" aria-live={priority} aria-relevant="additions">
          {toasts.filter(toast => (toast.type === 'error') === (priority === 'assertive')).map(toast => (
            <p key={toast.id}>{toast.title} {toast.message}</p>
          ))}
        </div>
      ))}
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl transition-all duration-300 animate-in slide-in-from-bottom-3 ${
              isSuccess
                ? 'bg-white/95 border-emerald-500/30 text-slate-100 dark:bg-[#282828]/95'
                : isError
                ? 'bg-white/95 border-rose-500/30 text-slate-100 dark:bg-[#1f1315]/95'
                : 'bg-white/95 border-violet-500/30 text-slate-100 dark:bg-[#242424]/95'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
              {!isSuccess && !isError && <Info className="w-5 h-5 text-violet-400" />}
            </div>

            <div className="flex-1 min-w-0 break-words">
              <h4 className="text-sm font-semibold tracking-tight">{toast.title}</h4>
              {toast.message && <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{toast.message}</p>}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-neutral-900 dark:hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 rounded-lg"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
